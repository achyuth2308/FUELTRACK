const express = require('express');
const controller = require('../controllers/commandController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireFields, requireInternalToken } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/internal/pending/:deviceImei', requireInternalToken, controller.internalPending);
router.post('/internal/:id/sent', requireInternalToken, controller.markSent);
router.post('/internal/:id/ack', requireInternalToken, controller.markAcknowledged);
router.post('/internal/:id/failed', requireInternalToken, controller.markFailed);

router.use(authMiddleware);
router.get('/presets', controller.presets);
router.get('/vehicle/:vehicleId', controller.listByVehicle);
router.post('/vehicle/:vehicleId', requireFields(['commandType']), controller.queue);

module.exports = router;