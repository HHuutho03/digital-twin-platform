const express = require('express');
const router = express.Router();
const assetController = require('../controllers/assetController');

// Factory routes
router.get('/factories', assetController.getFactories);
router.get('/factories/:factoryId/workshops', assetController.getWorkshops);

// Workshop assets
router.get('/workshops/:workshopId/assets', assetController.getAssets);

// Alerts routes
router.get('/alerts', assetController.getAlerts);

// Maintenance Ticket routes
router.get('/tickets', assetController.getTickets);
router.post('/tickets', assetController.createTicket);
router.patch('/tickets/:ticketId', assetController.resolveTicket);

// Telemetry history
router.get('/devices/:deviceId/telemetry', assetController.getTelemetryHistory);

// Auth routes
router.post('/auth/login', assetController.login);
router.post('/auth/register', assetController.register);

module.exports = router;

