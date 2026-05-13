const User = require('../models/User');

const COMPLEXITY_FACTORS = {
  Simple: 1.0,
  Medium: 1.5,
  Complex: 2.5,
  Critical: 4.0,
};

const BASE_HOURS = {
  Simple: 8,
  Medium: 24,
  Complex: 60,
  Critical: 120,
};

function calculateEstimate(complexity, baseHoursOverride) {
  const base = baseHoursOverride || BASE_HOURS[complexity] || 8;
  const factor = COMPLEXITY_FACTORS[complexity] || 1.0;
  return Math.round(base * factor * 10) / 10;
}

async function checkCapacity(engineerId, newHours) {
  const engineer = await User.findById(engineerId);
  if (!engineer) throw new Error('Engineer not found');
  const capacity = engineer.weeklyCapacity ?? engineer.capacity ?? 40;
  const available = capacity - engineer.currentLoad;
  return {
    canTake: available >= newHours,
    available,
    currentLoad: engineer.currentLoad,
    capacity,
    overflow: Math.max(0, newHours - available),
  };
}

function whatIfSimulation(engineer, block) {
  const capacity = engineer.weeklyCapacity ?? engineer.capacity ?? 40;
  const remainingCapacity = capacity - engineer.currentLoad;
  const hoursAfter = engineer.currentLoad + block.estimatedHours;
  const daysShift = Math.max(0, (block.estimatedHours - remainingCapacity) / 8);
  return {
    engineerName: engineer.displayName,
    blockName: block.blockName || block.name,
    currentLoad: engineer.currentLoad,
    afterLoad: hoursAfter,
    capacity,
    completionShiftDays: Math.round(daysShift * 10) / 10,
    overloaded: hoursAfter > capacity,
  };
}

module.exports = { calculateEstimate, checkCapacity, whatIfSimulation, COMPLEXITY_FACTORS, BASE_HOURS };
