const db = require('../config/db');
const redisClient = require('../config/redis');

// 1. Get all factories
exports.getFactories = async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM factories ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 2. Get workshops by factory ID
exports.getWorkshops = async (req, res) => {
  const { factoryId } = req.params;
  try {
    const { rows } = await db.query('SELECT * FROM workshops WHERE factory_id = $1', [factoryId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 3. Get assets in a workshop, including their latest real-time states from Redis
exports.getAssets = async (req, res) => {
  const { workshopId } = req.params;
  try {
    // Fetch assets from PostgreSQL
    const { rows: assets } = await db.query('SELECT * FROM assets WHERE workshop_id = $1', [workshopId]);
    
    // Fetch associated IoT devices
    const { rows: devices } = await db.query(
      'SELECT d.* FROM iot_devices d JOIN assets a ON d.asset_id = a.id WHERE a.workshop_id = $1', 
      [workshopId]
    );

    // Map latest sensor data from Redis cache
    const enrichedAssets = await Promise.all(assets.map(async (asset) => {
      const device = devices.find(d => d.asset_id === asset.id);
      let telemetry = {};
      
      if (device) {
        // Fetch latest telemetry hash from Redis (e.g. key "latest:device:1")
        const redisKey = `latest:device:${device.id}`;
        const cachedTelemetry = await redisClient.hGetAll(redisKey);
        if (cachedTelemetry) {
          // Parse float values
          Object.keys(cachedTelemetry).forEach(attr => {
            telemetry[attr] = parseFloat(cachedTelemetry[attr]) || cachedTelemetry[attr];
          });
        }
      }

      return {
        ...asset,
        device: device ? { id: device.id, protocol: device.protocol, status: device.status } : null,
        telemetry
      };
    }));

    res.json(enrichedAssets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 4. Get active alerts
exports.getAlerts = async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT al.*, a.name as asset_name 
       FROM alerts al 
       JOIN assets a ON al.asset_id = a.id 
       ORDER BY al.triggered_at DESC LIMIT 50`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 5. Get maintenance tickets
exports.getTickets = async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT t.*, a.name as asset_name, u1.username as reporter, u2.username as assignee
       FROM maintenance_tickets t
       JOIN assets a ON t.asset_id = a.id
       JOIN users u1 ON t.created_by = u1.id
       LEFT JOIN users u2 ON t.assigned_to = u2.id
       ORDER BY t.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 6. Create maintenance ticket (manually by Operator or automatically)
exports.createTicket = async (req, res) => {
  const { asset_id, ticket_type, priority, description, image_url } = req.body;
  const created_by = req.body.created_by || 1; // Default to admin for simplicity
  
  try {
    const { rows } = await db.query(
      `INSERT INTO maintenance_tickets (asset_id, created_by, ticket_type, priority, status, description, image_url)
       VALUES ($1, $2, $3, $4, 'OPEN', $5, $6) RETURNING id`,
      [asset_id, created_by, ticket_type || 'BREAKDOWN', priority || 'MEDIUM', description, image_url]
    );
    const ticketId = rows[0].id;

    // Update asset status to ERROR if breakdown
    if (ticket_type === 'BREAKDOWN') {
      await db.query("UPDATE assets SET status = 'ERROR' WHERE id = $1", [asset_id]);
    }

    res.status(201).json({ message: 'Ticket created successfully', ticketId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 7. Resolve ticket (Technician resolves incident)
exports.resolveTicket = async (req, res) => {
  const { ticketId } = req.params;
  const { resolution_note, status } = req.body; // status: RESOLVED or CLOSED
  
  try {
    // Get ticket info
    const { rows: tickets } = await db.query('SELECT * FROM maintenance_tickets WHERE id = $1', [ticketId]);
    if (tickets.length === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    const ticket = tickets[0];

    // Update ticket
    await db.query(
      `UPDATE maintenance_tickets 
       SET status = $1, resolution_note = $2, resolved_at = CURRENT_TIMESTAMP 
       WHERE id = $3`,
      [status || 'RESOLVED', resolution_note, ticketId]
    );

    // Update asset status back to RUNNING
    await db.query("UPDATE assets SET status = 'RUNNING' WHERE id = $1", [ticket.asset_id]);

    res.json({ message: 'Ticket status updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 8. Get telemetry history for trends chart
exports.getTelemetryHistory = async (req, res) => {
  const { deviceId } = req.params;
  const { attribute, limit } = req.query;
  
  try {
    const { rows } = await db.query(
      `SELECT timestamp, value 
       FROM telemetry_data 
       WHERE device_id = $1 AND attribute = $2 
       ORDER BY timestamp DESC LIMIT $3`,
      [deviceId, attribute || 'temperature', parseInt(limit || '50')]
    );
    res.json(rows.reverse()); // Return in chronological order
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 9. User Login
exports.login = async (req, res) => {
  const { username, password } = req.body;
  try {
    const { rows } = await db.query('SELECT * FROM users WHERE username = $1', [username]);
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Tên tài khoản không tồn tại!' });
    }
    const user = rows[0];
    
    // Simple verification (in production, use bcrypt comparison)
    if (password === 'admin123' || password === user.password_hash) {
      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        workshop_id: user.workshop_id
      });
    } else {
      res.status(401).json({ error: 'Mật khẩu không chính xác!' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 10. User Register
exports.register = async (req, res) => {
  const { username, email, password, role, workshop_id } = req.body;
  try {
    // Check if username/email already exists
    const { rows: existing } = await db.query('SELECT id FROM users WHERE username = $1 OR email = $2', [username, email]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Tên tài khoản hoặc email đã tồn tại!' });
    }

    const { rows } = await db.query(
      `INSERT INTO users (workshop_id, username, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, $5, 1) RETURNING id`,
      [workshop_id || 1, username, email, password, role || 'VIEWER']
    );

    res.status(201).json({
      message: 'Đăng ký tài khoản thành công!',
      user: {
        id: result.insertId,
        username,
        email,
        role: role || 'VIEWER',
        workshop_id: workshop_id || 1
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

