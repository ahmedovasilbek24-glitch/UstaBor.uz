const express = require('express');
const router = express.Router();
const { register, login, getMe, updateProfile, createAdmin } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.patch('/profile', protect, updateProfile);
router.post('/create-admin', createAdmin);

module.exports = router;
