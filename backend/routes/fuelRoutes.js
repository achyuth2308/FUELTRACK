const express = require('express');
const controller = require('../controllers/fuelController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireFields, requireInternalToken } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/:vehicleId', authMiddleware, controller.listByVehicle);
router.post('/ingest', requireInternalToken, requireFields(['deviceImei', 'fuelLevel']), controller.ingest);

module.exports = router;
