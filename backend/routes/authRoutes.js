const express = require('express');
const controller = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireFields } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/register', requireFields(['name', 'email', 'password']), controller.register);
router.post('/login', requireFields(['email', 'password']), controller.login);
router.get('/me', authMiddleware, controller.me);

module.exports = router;
