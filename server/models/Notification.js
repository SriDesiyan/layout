const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  relatedBlock: { type: mongoose.Schema.Types.ObjectId, ref: 'Block' }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
