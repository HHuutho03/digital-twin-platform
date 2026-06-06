const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const db = require('./config/db');
const redisClient = require('./config/redis');
const mqttClient = require('./config/mqtt');
const apiRoutes = require('./routes/api');
const { startSimulator } = require('./workers/iot_simulator');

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

  console.log(`💾 Bulk inserting ${records.length} telemetry records to PostgreSQL...`);

  const values = [];
  const valuePlaceholders = [];
  
  records.forEach((r, idx) => {
    const offset = idx * 6;
    // Generate a unique bigint id based on time and random counter
    const id = BigInt(Date.now()) * 1000n + BigInt(Math.floor(Math.random() * 1000));
    values.push(
      id,
      r.deviceId,
      r.attribute,
      r.value,
      r.unit,
      r.timestamp
    );
    valuePlaceholders.push(`($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6})`);
  });

  const query = `
    INSERT INTO telemetry_data (id, device_id, attribute, value, unit, timestamp) 
    VALUES ${valuePlaceholders.join(', ')}
  `;

  try {
    await db.query(query, values);
  } catch (err) {
    console.error('❌ Failed to bulk insert telemetry data:', err.message);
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
      const { rows } = await db.query(
        `SELECT d.id as device_id, d.asset_id, a.workshop_id 
         FROM iot_devices d 
         JOIN assets a ON d.asset_id = a.id 
         WHERE d.device_token = $1`,
        [device_token]
      );
      
      if (rows.length > 0) {
        deviceCache[device_token] = rows[0];
        deviceDetails = rows[0];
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

    // Update last seen timestamp for the device in PostgreSQL
    await db.query("UPDATE iot_devices SET last_seen = NOW(), status = 'ONLINE' WHERE id = $1", [device_id]);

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
          const { rows: activeAlerts } = await db.query(
            "SELECT id FROM alerts WHERE asset_id = $1 AND attribute = $2 AND status = 'ACTIVE'",
            [asset_id, attr]
          );

          if (activeAlerts.length === 0) {
            const actualVal = data[attr];
            const thresholdVal = thresholds[attr];
            const unitVal = thresholds.unit[attr];

            console.warn(`🚨 ALERT! Asset ${asset_id} exceeded ${attr}: ${actualVal}${unitVal} (Threshold: ${thresholdVal}${unitVal})`);

            // 1. Insert alert in DB
            const { rows: alertRows } = await db.query(
              `INSERT INTO alerts (asset_id, device_id, attribute, threshold_value, actual_value, severity, status, triggered_at)
               VALUES ($1, $2, $3, $4, $5, 'CRITICAL', 'ACTIVE', NOW()) RETURNING id`,
              [asset_id, device_id, attr, thresholdVal, actualVal]
            );
            const alertId = alertRows[0].id;

            // 2. Auto-create maintenance ticket (status OPEN, type BREAKDOWN)
            const { rows: ticketRows } = await db.query(
              `INSERT INTO maintenance_tickets (asset_id, created_by, ticket_type, priority, status, description)
               VALUES ($1, 1, 'BREAKDOWN', 'CRITICAL', 'OPEN', $2) RETURNING id`,
              [asset_id, `Hệ thống tự động phát hiện cảnh báo: Chỉ số ${attr} đạt ${actualVal}${unitVal}, vượt ngưỡng an toàn ${thresholdVal}${unitVal}.`]
            );
            const ticketId = ticketRows[0].id;

            // 3. Update asset status to ERROR
            await db.query("UPDATE assets SET status = 'ERROR' WHERE id = $1", [asset_id]);

            // 4. Broadcast alert via Socket.io
            io.emit('new_alert', {
              alert_id: alertId,
              ticket_id: ticketId,
              asset_id,
              attribute: attr,
              actual_value: actualVal,
              threshold_value: thresholdVal,
              severity: 'CRITICAL',
              timestamp: new Date().toISOString()
            });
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
  
  // Start the IoT device simulator
  startSimulator();
});
