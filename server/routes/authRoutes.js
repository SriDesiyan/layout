const express = require('express');
const { googleAuth, googleCallback, demoLogin, getMe, getSession, logout } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/google', googleAuth);
router.get('/google/callback', googleCallback);
router.get('/demo', demoLogin);
router.get('/session', getSession);
router.get('/me', protect, getMe);
router.post('/logout', logout);

module.exports = router;