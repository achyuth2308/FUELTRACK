const express = require('express');
const controller = require('../controllers/vehicleController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireFields } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authMiddleware);
router.get('/', controller.list);
router.get('/:id', controller.getById);
router.post('/', requireFields(['registrationNumber', 'deviceImei', 'name']), controller.create);

module.exports = router;
