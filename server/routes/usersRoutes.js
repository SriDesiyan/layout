const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getUsers, getEngineers, getManagers } = require('../controllers/usersController');

const router = express.Router();

router.get('/', protect, authorize('Manager'), getUsers);
router.get('/engineers', protect, authorize('Manager'), getEngineers);
router.get('/managers', protect, authorize('Manager'), getManagers);

module.exports = router;