const mongoose = require('mongoose');

const blockSchema = new mongoose.Schema({
  blockName: { type: String, required: true },
  type: { type: String, required: true },
  description: { type: String },
  techNode: { type: String, required: true },
  estimatedArea: { type: Number },
  complexity: { type: String, enum: ['Simple', 'Medium', 'Complex', 'Critical'], required: true },
  baseHours: { type: Number },
  estimatedHours: { type: Number, required: true },
  actualHours: { type: Number, default: 0 },
  status: { 
    type: String, 
    enum: ['Not Started', 'In Progress', 'DRC', 'LVS', 'Review', 'Completed'], 
    default: 'Not Started' 
  },
  assignedEngineer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewComments: { type: String },
  rejectionComment: { type: String, default: '' },
  workflowTimestamps: {
    startedAt: { type: Date },
    drcAt: { type: Date },
    lvsAt: { type: Date },
    reviewAt: { type: Date },
    completedAt: { type: Date }
  },
  approvalHistory: [{
    manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    action: { type: String, enum: ['Approved', 'Rejected'] },
    comment: String,
    date: { type: Date, default: Date.now }
  }],
  activityHistory: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Activity' }]
}, { timestamps: true });

module.exports = mongoose.model('Block', blockSchema);
