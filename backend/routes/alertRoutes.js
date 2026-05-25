const express = require('express');
const controller = require('../controllers/alertController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireFields, requireInternalToken } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', authMiddleware, controller.list);
router.post('/ingest', requireInternalToken, requireFields(['deviceImei', 'alertType', 'message']), controller.ingest);

module.exports = router;
