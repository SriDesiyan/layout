const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  googleId: { type: String, required: true, unique: true },
  displayName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  avatar: { type: String },
  role: { type: String, enum: ['Manager', 'Engineer'], required: true },
  weeklyCapacity: { type: Number, default: 40 },
  currentLoad: { type: Number, default: 0 },
  assignedBlocks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Block' }]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
