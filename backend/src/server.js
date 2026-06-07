const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const { sequelize, IotDevice, Asset, Alert, MaintenanceTicket, TelemetryData } = require('./models');
const redisClient = require('./config/redis');
const mqttClient = require('./config/mqtt');
const apiRoutes = require('./routes/api');
const { startSimulator } = require('./workers/iot_simulator');
const { swaggerUi, swaggerSpec } = require('./config/swagger');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH']
  }
});

app.use(cors());
app.use(express.json());

// API docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// API routes
app.use('/api', apiRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'UP', timestamp: new Date() });
});

// Socket.io connection logic
io.on('connection', (socket) => {
  console.log(`🔌 Client connected to Socket.io: ${socket.id}`);

  // Clients join a specific workshop room (e.g. workshop_1)
  socket.on('join_workshop', (workshopId) => {
    socket.join(`workshop_${workshopId}`);
    console.log(`👁️ Client ${socket.id} joined room: workshop_${workshopId}`);
  });

  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// Cache for mapping tokens to database device IDs and asset details
const deviceCache = {};

// Buffer for batch inserts to telemetry_data (Cold Path)
let telemetryBuffer = [];
const BATCH_INTERVAL_MS = 5000;

// Batch insert function
async function flushTelemetryBuffer() {
  if (telemetryBuffer.length === 0) return;

  const records = [...telemetryBuffer];
  telemetryBuffer = [];

  console.log(`💾 Bulk inserting ${records.length} telemetry records to MySQL/MariaDB...`);

  const telemetryRecords = records.map(r => {
    // Generate a unique bigint id based on time and random counter
    const id = BigInt(Date.now()) * 1000n + BigInt(Math.floor(Math.random() * 1000));
    return {
      id: id.toString(), // Store as string to avoid JavaScript BigInt precision issues
      device_id: r.deviceId,
      attribute: r.attribute,
      value: r.value,
      unit: r.unit,
      timestamp: r.timestamp
    };
  });

  try {
    await TelemetryData.bulkCreate(telemetryRecords);
  } catch (err) {
    console.error('❌ Failed to bulk insert telemetry data:', err.message);
    if (err.errors) {
      console.error('Validation details:', err.errors.map(e => ({ message: e.message, path: e.path, value: e.value })));
    } else {
      console.error(err);
    }
    // Restore records to buffer on failure
    telemetryBuffer = [...records, ...telemetryBuffer];
  }
}

// Flush telemetry buffer every 5 seconds
setInterval(flushTelemetryBuffer, BATCH_INTERVAL_MS);

// Handle incoming MQTT messages (Hot Path & Alerting)
mqttClient.on('message', async (topic, message) => {
  try {
    const payload = JSON.parse(message.toString());
    const { device_token, timestamp, data } = payload;

    if (!device_token) return;

    // 1. Resolve device details from cache or database
    let deviceDetails = deviceCache[device_token];
    
    if (!deviceDetails) {
      const device = await IotDevice.findOne({
        where: { device_token },
        include: [{
          model: Asset,
          as: 'asset',
          attributes: ['workshop_id']
        }]
      });
      
      if (device) {
        const details = {
          device_id: device.id,
          asset_id: device.asset_id,
          workshop_id: device.asset ? device.asset.workshop_id : 1
        };
        deviceCache[device_token] = details;
        deviceDetails = details;
      } else {
        console.warn(`⚠️ Warning: Unrecognized device token received: ${device_token}`);
        return;
      }
    }

    const { device_id, asset_id, workshop_id } = deviceDetails;

    // 2. Write latest state to Redis Cache (RAM)
    const redisKey = `latest:device:${device_id}`;
    
    // Convert data object to key-value pairs for HSET
    const redisFields = {};
    Object.keys(data).forEach(attr => {
      redisFields[attr] = data[attr].toString();
    });
    
    await redisClient.hSet(redisKey, redisFields);
    await redisClient.expire(redisKey, 300); // 5 minutes TTL for active status

    // Update last seen timestamp for the device in MariaDB
    await IotDevice.update(
      { last_seen: new Date(), status: 'ONLINE' },
      { where: { id: device_id } }
    );

    // 3. Check threshold limits and trigger alerts (Alert Engine)
    const alertThresholds = {
      token_cnc_haas: { temperature: 90.0, vibration: 5.0, unit: { temperature: '°C', vibration: 'mm/s' } },
      token_robot_fanuc: { temperature: 80.0, vibration: 4.0, unit: { temperature: '°C', vibration: 'mm/s' } }
    };

    const thresholds = alertThresholds[device_token];
    if (thresholds) {
      for (const attr of ['temperature', 'vibration']) {
        if (data[attr] && data[attr] > thresholds[attr]) {
          // Trigger alert if not already active
          const activeAlert = await Alert.findOne({
            where: {
              asset_id,
              attribute: attr,
              status: 'ACTIVE'
            }
          });

          if (!activeAlert) {
            const actualVal = data[attr];
            const thresholdVal = thresholds[attr];
            const unitVal = thresholds.unit[attr];

            console.warn(`🚨 ALERT! Asset ${asset_id} exceeded ${attr}: ${actualVal}${unitVal} (Threshold: ${thresholdVal}${unitVal})`);

            // Start transaction to insert Alert, Maintenance Ticket, and Update Asset status atomically
            const tx = await sequelize.transaction();
            try {
              // 1. Insert alert in DB
              const alert = await Alert.create({
                asset_id,
                device_id,
                attribute: attr,
                threshold_value: thresholdVal,
                actual_value: actualVal,
                severity: 'CRITICAL',
                status: 'ACTIVE',
                triggered_at: new Date()
              }, { transaction: tx });

              // 2. Auto-create maintenance ticket (status OPEN, type BREAKDOWN)
              const ticket = await MaintenanceTicket.create({
                asset_id,
                created_by: 1, // Default admin user ID
                ticket_type: 'BREAKDOWN',
                priority: 'CRITICAL',
                status: 'OPEN',
                description: `Hệ thống tự động phát hiện cảnh báo: Chỉ số ${attr} đạt ${actualVal}${unitVal}, vượt ngưỡng an toàn ${thresholdVal}${unitVal}.`
              }, { transaction: tx });

              // 3. Update asset status to ERROR
              await Asset.update(
                { status: 'ERROR' },
                { where: { id: asset_id }, transaction: tx }
              );

              await tx.commit();

              // 4. Broadcast alert via Socket.io
              io.emit('new_alert', {
                alert_id: alert.id,
                ticket_id: ticket.id,
                asset_id,
                attribute: attr,
                actual_value: actualVal,
                threshold_value: thresholdVal,
                severity: 'CRITICAL',
                timestamp: new Date().toISOString()
              });
            } catch (err) {
              await tx.rollback();
              console.error('❌ Failed to process database transaction for Alert trigger:', err.message);
            }
          }
        }
      }
    }

    // 4. Broadcast telemetry to frontend via Socket.io workshop room (Real-time sync)
    io.to(`workshop_${workshop_id}`).emit('telemetry_update', {
      asset_id,
      device_id,
      timestamp,
      data
    });

    // 5. Append to buffer for bulk writing to DB (Cold Path)
    Object.keys(data).forEach(attr => {
      let unit = '';
      if (attr === 'temperature') unit = '°C';
      else if (attr === 'vibration') unit = 'mm/s';
      else if (attr === 'speed') unit = device_token === 'token_conveyor_x1' ? 'm/s' : (device_token === 'token_robot_fanuc' ? '%' : 'RPM');
      else if (attr === 'energy') unit = 'kW';

      telemetryBuffer.push({
        deviceId: device_id,
        attribute: attr,
        value: data[attr],
        unit,
        timestamp: new Date(timestamp)
      });
    });

  } catch (err) {
    console.error('❌ Error processing MQTT message:', err.message);
  }
});

// Start express server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 NodeJS server running on port ${PORT}`);
  console.log(`📑 Swagger API documentation available at http://localhost:${PORT}/api-docs`);
  
  // Start the IoT device simulator
  startSimulator();
});
