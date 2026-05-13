const express = require('express');
const { protect } = require('../middleware/auth');
const { getAll, getUnread, markRead, markAllRead, createNotification } = require('../controllers/notificationController');

const router = express.Router();

router.get('/', protect, getAll);
router.get('/unread', protect, getUnread);
router.post('/', protect, createNotification);
router.put('/read-all', protect, markAllRead);
router.put('/:id/read', protect, markRead);

module.exports = router;