const Activity = require('../models/Activity');

exports.getTimeline = async (req, res) => {
  try {
    const activities = await Activity.find()
      .populate('actor', 'displayName avatar role')
      .populate('block', 'blockName type')
      .sort({ timestamp: -1 })
      .limit(50);
    res.json(activities);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};