const express = require('express');
const router = express.Router();
const factoryController = require('../controllers/factoryController');
const assetController = require('../controllers/assetController');
const alertController = require('../controllers/alertController');
const ticketController = require('../controllers/ticketController');
const authController = require('../controllers/authController');
const { authenticateToken, requireRoles } = require('../middlewares/authMiddleware');

/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, email, password]
 *             properties:
 *               username:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [ADMIN, MANAGER, TECHNICIAN, OPERATOR, VIEWER]
 *               workshop_id:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Created
 *       400:
 *         description: Bad Request
 */
router.post('/auth/register', authController.register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: User login
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password]
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: Unauthorized
 */
router.post('/auth/login', authController.login);

/**
 * @openapi
 * /factories:
 *   get:
 *     summary: Get all factories (paginated)
 *     tags: [Factories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: Unauthorized
 */
router.get('/factories', authenticateToken, factoryController.getFactories);

/**
 * @openapi
 * /factories/{factoryId}/workshops:
 *   get:
 *     summary: Get workshops by factory ID
 *     tags: [Factories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: factoryId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: Unauthorized
 */
router.get('/factories/:factoryId/workshops', authenticateToken, factoryController.getWorkshops);

/**
 * @openapi
 * /workshops/{workshopId}/assets:
 *   get:
 *     summary: Get assets in a workshop with latest sensor telemetry
 *     tags: [Assets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workshopId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: Unauthorized
 */
router.get('/workshops/:workshopId/assets', authenticateToken, assetController.getAssets);

/**
 * @openapi
 * /devices/{deviceId}/telemetry:
 *   get:
 *     summary: Get telemetry historical trends
 *     tags: [Telemetry]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: deviceId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: attribute
 *         schema:
 *           type: string
 *           default: temperature
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: Unauthorized
 */
router.get('/devices/:deviceId/telemetry', authenticateToken, assetController.getTelemetryHistory);

/**
 * @openapi
 * /alerts:
 *   get:
 *     summary: Get active and past IoT sensor alerts (paginated)
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: Unauthorized
 */
router.get('/alerts', authenticateToken, alertController.getAlerts);

/**
 * @openapi
 * /tickets:
 *   get:
 *     summary: Get all O&M maintenance tickets (paginated)
 *     tags: [Maintenance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: Unauthorized
 *   post:
 *     summary: Create a new maintenance ticket (ADMIN or OPERATOR)
 *     tags: [Maintenance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [asset_id, description]
 *             properties:
 *               asset_id:
 *                 type: integer
 *               ticket_type:
 *                 type: string
 *                 enum: [PREVENTIVE, BREAKDOWN]
 *               priority:
 *                 type: string
 *                 enum: [LOW, MEDIUM, HIGH, CRITICAL]
 *               description:
 *                 type: string
 *               image_url:
 *                 type: string
 *               created_by:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Created
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Insufficient permissions)
 */
router.get('/tickets', authenticateToken, ticketController.getTickets);
router.post('/tickets', authenticateToken, requireRoles('ADMIN', 'OPERATOR'), ticketController.createTicket);

/**
 * @openapi
 * /tickets/{ticketId}:
 *   patch:
 *     summary: Update ticket status or resolve ticket (ADMIN or TECHNICIAN)
 *     tags: [Maintenance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ticketId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [OPEN, IN_PROGRESS, RESOLVED, CLOSED]
 *               resolution_note:
 *                 type: string
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Insufficient permissions)
 */
router.patch('/tickets/:ticketId', authenticateToken, requireRoles('ADMIN', 'TECHNICIAN'), ticketController.resolveTicket);

module.exports = router;
