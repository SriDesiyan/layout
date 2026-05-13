const Block = require('../models/Block');
const User = require('../models/User');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');
const { calculateEstimate } = require('../utils/effortEngine');

const validTransitions = {
  'Not Started': ['In Progress'],
  'In Progress': ['DRC'],
  'DRC': ['LVS'],
  'LVS': ['Review'],
  'Review': ['Completed']
};

const workflowTimestampKey = {
  'In Progress': 'startedAt',
  'DRC': 'drcAt',
  'LVS': 'lvsAt',
  'Review': 'reviewAt',
  'Completed': 'completedAt'
};

const emit = (req, event, payload) => {
  const io = req.app.get('io');
  if (io) io.emit(event, payload);
};

const createActivity = async ({ actor, role, action, block, previousState, newState }) => {
  const activity = await Activity.create({ actor, role, action, block, previousState, newState });
  await Block.findByIdAndUpdate(block, { $addToSet: { activityHistory: activity._id } });
  return activity;
};

exports.getBlocks = async (req, res) => {
  try {
    const query = req.user.role === 'Engineer' ? { assignedEngineer: req.user._id } : {};
    const blocks = await Block.find(query)
      .populate('assignedEngineer', 'displayName avatar role weeklyCapacity currentLoad')
      .populate('createdBy', 'displayName avatar role')
      .populate({ path: 'activityHistory', populate: { path: 'actor', select: 'displayName avatar role' } });
    res.json(blocks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createBlock = async (req, res) => {
  try {
    const baseHours = Number(req.body.baseHours) || 0;
    const estimatedHours = Number(req.body.estimatedHours) || calculateEstimate(req.body.complexity, baseHours || undefined);

    const block = await Block.create({
      blockName: req.body.blockName || req.body.name,
      type: req.body.type,
      description: req.body.description,
      techNode: req.body.techNode || req.body.technologyNode,
      estimatedArea: Number(req.body.estimatedArea) || 0,
      complexity: req.body.complexity,
      baseHours,
      estimatedHours,
      actualHours: Number(req.body.actualHours) || 0,
      createdBy: req.user._id,
      workflowTimestamps: {},
      status: req.body.status || 'Not Started'
    });

    const activity = await createActivity({
      actor: req.user._id,
      role: req.user.role,
      action: 'Created Block',
      block: block._id,
      previousState: null,
      newState: block.status
    });

    block.activityHistory.push(activity._id);
    await block.save();

    emit(req, 'block_created', block);
    emit(req, 'activity_logged', activity);
    res.status(201).json(block);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const block = await Block.findById(id);

    if (!block) return res.status(404).json({ error: 'Block not found' });
    if (req.user.role === 'Engineer') {
      if (!block.assignedEngineer || block.assignedEngineer.toString() !== req.user._id.toString()) {
        return res.status(403).json({ error: 'You can only update your own assigned blocks' });
      }
    }

    if (!validTransitions[block.status]?.includes(status)) {
      return res.status(400).json({ error: `Invalid transition from ${block.status} to ${status}` });
    }

    const previousState = block.status;
    block.status = status;
    if (workflowTimestampKey[status]) {
      block.workflowTimestamps = block.workflowTimestamps || {};
      block.workflowTimestamps[workflowTimestampKey[status]] = new Date();
    }
    await block.save();

    const activity = await createActivity({
      actor: req.user._id,
      role: req.user.role,
      action: 'Status Update',
      block: block._id,
      previousState,
      newState: status
    });

    emit(req, 'status_changed', { blockId: block._id, status, previousState });
    emit(req, 'activity_logged', activity);

    if (status === 'Review') {
      emit(req, 'review_submitted', block);
      const managers = await User.find({ role: 'Manager' });
      await Promise.all(managers.map(manager => Notification.create({
        recipient: manager._id,
        type: 'review',
        title: 'Block Ready for Review',
        message: `${req.user.displayName} has submitted ${block.blockName} for review.`,
        relatedBlock: block._id
      })));
      managers.forEach(manager => emit(req, 'notification_created', { recipient: manager._id }));
    }

    res.json(block);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.assignBlock = async (req, res) => {
  try {
    const { id } = req.params;
    const { engineerId } = req.body;
    
    const block = await Block.findById(id);
    if (!block) return res.status(404).json({ error: 'Block not found' });

    const engineer = await User.findById(engineerId);
    if (!engineer || engineer.role !== 'Engineer') {
      return res.status(400).json({ error: 'Invalid engineer' });
    }

    const projectedLoad = engineer.currentLoad + block.estimatedHours;
    let risk = 'LOW';
    if (projectedLoad > engineer.weeklyCapacity) risk = 'HIGH';
    else if (projectedLoad >= engineer.weeklyCapacity * 0.8) risk = 'MEDIUM';

    const previousEngineer = block.assignedEngineer ? block.assignedEngineer.toString() : null;
    const previousState = previousEngineer ? 'Assigned' : 'Unassigned';
    block.assignedEngineer = engineerId;
    await block.save();

    engineer.currentLoad += block.estimatedHours;
    if (!engineer.assignedBlocks.some(assignedId => assignedId.toString() === block._id.toString())) {
      engineer.assignedBlocks.push(block._id);
    }
    await engineer.save();

    if (previousEngineer) {
      const prevEngineer = await User.findById(previousEngineer);
      if (prevEngineer) {
        prevEngineer.currentLoad = Math.max(0, prevEngineer.currentLoad - block.estimatedHours);
        prevEngineer.assignedBlocks = prevEngineer.assignedBlocks.filter(assignedId => assignedId.toString() !== block._id.toString());
        await prevEngineer.save();
      }
    }

    const activity = await createActivity({
      actor: req.user._id,
      role: req.user.role,
      action: 'Assignment',
      block: block._id,
      newState: `Assigned to ${engineer.displayName}`,
      previousState
    });

    await Notification.create({
      recipient: engineerId,
      type: 'assignment',
      title: 'New Block Assigned',
      message: `You have been assigned ${block.blockName}.`,
      relatedBlock: block._id
    });

    emit(req, 'assignment_changed', { blockId: block._id, engineerId });
    emit(req, 'activity_logged', activity);
    emit(req, 'notification_created', { recipient: engineerId });

    if (risk !== 'LOW') {
       emit(req, 'notification_created', { recipient: req.user._id });
       await Notification.create({
         recipient: req.user._id,
         type: 'overload',
         title: `Workload Warning for ${engineer.displayName}`,
         message: `${engineer.displayName} is at ${risk} risk of overload (${projectedLoad}h projected).`
       });
    }

    res.json({ block, risk, projectedLoad });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.rejectBlock = async (req, res) => {
   try {
    const { id } = req.params;
    const { comment } = req.body;
    
    const block = await Block.findById(id);
    if (!block) return res.status(404).json({ error: 'Block not found' });
    if (block.status !== 'Review') return res.status(400).json({ error: 'Block must be under review' });

    block.status = 'In Progress';
    block.reviewComments = comment;
    block.rejectionComment = comment;
    block.workflowTimestamps = block.workflowTimestamps || {};
    block.workflowTimestamps.startedAt = new Date();
    block.approvalHistory.push({
      manager: req.user._id,
      action: 'Rejected',
      comment
    });
    await block.save();

    const activity = await createActivity({
      actor: req.user._id,
      role: req.user.role,
      action: 'Rejected Block',
      block: block._id,
      previousState: 'Review',
      newState: 'In Progress'
    });

    emit(req, 'block_rejected', block);
    emit(req, 'status_changed', { blockId: block._id, status: 'In Progress', previousState: 'Review' });
    emit(req, 'activity_logged', activity);
    
    await Notification.create({
      recipient: block.assignedEngineer,
      type: 'rejection',
      title: 'Block Rejected',
      message: `Your block ${block.blockName} was rejected: ${comment}`,
      relatedBlock: block._id
    });
    emit(req, 'notification_created', { recipient: block.assignedEngineer });

    res.json(block);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.approveBlock = async (req, res) => {
  try {
    const { id } = req.params;
    
    const block = await Block.findById(id).populate('assignedEngineer');
    if (!block) return res.status(404).json({ error: 'Block not found' });
    if (block.status !== 'Review') return res.status(400).json({ error: 'Block must be under review' });

    block.status = 'Completed';
    block.workflowTimestamps = block.workflowTimestamps || {};
    block.workflowTimestamps.completedAt = new Date();
    block.approvalHistory.push({
      manager: req.user._id,
      action: 'Approved'
    });
    await block.save();

    // Release workload from engineer
    if(block.assignedEngineer) {
      const engineer = await User.findById(block.assignedEngineer._id);
      engineer.currentLoad = Math.max(0, engineer.currentLoad - block.estimatedHours);
      engineer.assignedBlocks = engineer.assignedBlocks.filter(assignedId => assignedId.toString() !== block._id.toString());
      await engineer.save();
    }

    const activity = await createActivity({
      actor: req.user._id,
      role: req.user.role,
      action: 'Approved Block',
      block: block._id,
      previousState: 'Review',
      newState: 'Completed'
    });

    emit(req, 'block_approved', block);
    emit(req, 'status_changed', { blockId: block._id, status: 'Completed', previousState: 'Review' });
    emit(req, 'activity_logged', activity);

    res.json(block);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};