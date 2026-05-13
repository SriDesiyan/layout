const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getBlocks, createBlock, updateStatus, assignBlock, rejectBlock, approveBlock } = require('../controllers/blockController');

const router = express.Router();

router.get('/', protect, getBlocks);
router.post('/', protect, authorize('Manager'), createBlock);
router.put('/:id/status', protect, updateStatus);
router.post('/:id/assign', protect, authorize('Manager'), assignBlock);
router.post('/:id/approve', protect, authorize('Manager'), approveBlock);
router.post('/:id/reject', protect, authorize('Manager'), rejectBlock);

module.exports = router;