const User = require('../models/User');

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ displayName: 1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getEngineers = async (req, res) => {
  try {
    const engineers = await User.find({ role: 'Engineer' }).sort({ displayName: 1 });
    res.json(engineers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getManagers = async (req, res) => {
  try {
    const managers = await User.find({ role: 'Manager' }).sort({ displayName: 1 });
    res.json(managers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};