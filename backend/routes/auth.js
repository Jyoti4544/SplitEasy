const express    = require('express');
const router     = express.Router();
const verifyToken = require('../middleware/auth');
const { register, login, updateProfile, changePassword } = require('../controllers/authController');

// Public routes (no token needed)
router.post('/register', register);
router.post('/login',    login);

// Protected routes (token required)
router.put('/profile',         verifyToken, updateProfile);
router.put('/change-password', verifyToken, changePassword);

module.exports = router;
