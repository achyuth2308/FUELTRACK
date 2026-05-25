const express = require('express');
const controller = require('../controllers/telemetryController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireFields, requireInternalToken } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/latest/:vehicleId', authMiddleware, controller.latest);
router.get('/history/:vehicleId', authMiddleware, controller.history);
router.get('/state/:vehicleId', authMiddleware, controller.state);
router.post('/ingest', requireInternalToken, requireFields(['deviceImei', 'latitude', 'longitude']), controller.ingest);

module.exports = router;