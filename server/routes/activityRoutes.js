const express = require('express');
const { protect } = require('../middleware/auth');
const { getTimeline } = require('../controllers/activityController');

const router = express.Router();

router.get('/timeline', protect, getTimeline);

module.exports = router;