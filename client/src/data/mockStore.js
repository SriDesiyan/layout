import api from '../services/http';

export const STATUS_ORDER = ['Not Started', 'In Progress', 'DRC', 'LVS', 'Review', 'Completed'];

const state = {
  users: [],
  blocks: [],
  notifications: [],
  activities: [],
  lastLoaded: null,
  currentRole: null,
};

const listeners = new Set();

const notify = () => {
  listeners.forEach((listener) => listener());
};

export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const normalizeUser = (user) => ({
  ...user,
  capacity: user.weeklyCapacity ?? user.capacity ?? 40,
  weeklyCapacity: user.weeklyCapacity ?? user.capacity ?? 40,
});

const normalizeUsers = (users = []) => users.map(normalizeUser);

const getUserMap = () => new Map(state.users.map((user) => [user._id, user]));

const normalizeBlock = (block) => {
  const users = getUserMap();
  const assignedEngineerId = typeof block.assignedEngineer === 'object' ? block.assignedEngineer?._id : block.assignedEngineer;
  const assignedEngineer = assignedEngineerId ? users.get(assignedEngineerId) || (typeof block.assignedEngineer === 'object' ? normalizeUser(block.assignedEngineer) : null) : null;
  const createdById = typeof block.createdBy === 'object' ? block.createdBy?._id : block.createdBy;
  const createdBy = createdById ? users.get(createdById) || (typeof block.createdBy === 'object' ? normalizeUser(block.createdBy) : null) : null;
  const timestamps = block.workflowTimestamps || block.timestamps || {};

  return {
    ...block,
    name: block.blockName || block.name,
    blockName: block.blockName || block.name,
    technologyNode: block.techNode || block.technologyNode,
    techNode: block.techNode || block.technologyNode,
    assignedTo: assignedEngineer,
    assignedEngineer,
    createdBy,
    timestamps,
    actualHours: block.actualHours ?? 0,
    rejectionComment: block.rejectionComment || block.reviewComments || '',
  };
};

const normalizeBlocks = (blocks = []) => blocks.map(normalizeBlock);

const normalizeNotification = (notification) => ({
  ...notification,
  userId: String(notification.recipient?._id || notification.recipient || notification.userId || ''),
  read: notification.isRead ?? notification.read ?? false,
  message: notification.message || notification.title,
});

const normalizeNotifications = (notifications = []) => notifications.map(normalizeNotification);

const normalizeActivity = (activity) => ({
  ...activity,
  type: String(activity.action || activity.type || 'info').toLowerCase().replace(/\s+/g, '_'),
  message: activity.message || buildActivityMessage(activity),
  date: activity.timestamp || activity.date || activity.createdAt || new Date(),
});

const normalizeActivities = (activities = []) => activities.map(normalizeActivity);

function buildActivityMessage(activity) {
  const actor = activity.actor?.displayName || 'Someone';
  const action = activity.action || 'updated';
  const blockName = activity.block?.blockName || activity.block?.name || 'a block';

  if (action.toLowerCase().includes('assign')) {
    return `${actor} assigned "${blockName}"`;
  }
  if (action.toLowerCase().includes('approve')) {
    return `${actor} approved "${blockName}"`;
  }
  if (action.toLowerCase().includes('reject')) {
    return `${actor} rejected "${blockName}"`;
  }
  if (action.toLowerCase().includes('status')) {
    return `${actor} moved "${blockName}" to ${activity.newState || 'a new stage'}`;
  }
  return `${actor} ${action.toLowerCase()} "${blockName}"`;
}

const refreshFromServer = async (role = state.currentRole) => {
  const requests = [
    role === 'Manager' ? api.get('/users') : Promise.resolve({ data: [] }),
    api.get('/blocks'),
    api.get('/notifications'),
    api.get('/activities/timeline'),
  ];

  const [usersRes, blocksRes, notificationsRes, activitiesRes] = await Promise.all(requests);

  state.currentRole = role || state.currentRole;
  state.users = normalizeUsers(usersRes.data || []);
  state.blocks = normalizeBlocks(blocksRes.data || []);
  state.notifications = normalizeNotifications(notificationsRes.data || []);
  state.activities = normalizeActivities(activitiesRes.data || []);
  state.lastLoaded = new Date();
  notify();
  return state;
};

export const bootstrapStore = async (role) => refreshFromServer(role);
export const refreshStore = async (role) => refreshFromServer(role);
export const clearStore = () => {
  state.users = [];
  state.blocks = [];
  state.notifications = [];
  state.activities = [];
  state.lastLoaded = null;
  notify();
};

export const getUsers = () => state.users;
export const getManagers = () => state.users.filter((user) => user.role === 'Manager');
export const getEngineers = () => state.users.filter((user) => user.role === 'Engineer');
export const getUserById = (id) => state.users.find((user) => user._id === id);

export const getBlocks = () => state.blocks;
export const getBlocksForUser = (userId) => state.blocks.filter((block) => String(block.assignedTo?._id || block.assignedEngineer?._id || '') === String(userId));
export const getBlockById = (id) => state.blocks.find((block) => block._id === id) || null;
export const getHistoryForBlock = (blockId) => state.activities.filter((activity) => String(activity.block?._id || activity.block || '') === String(blockId));
export const getActivities = () => state.activities;

export const getNotifications = (userId) => state.notifications.filter((notification) => String(notification.userId) === String(userId)).sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date));

export const markNotificationRead = async (id) => {
  const response = await api.put(`/notifications/${id}/read`);
  state.notifications = state.notifications.map((notification) => notification._id === id ? { ...notification, read: true, isRead: true } : notification);
  notify();
  return response.data;
};

export const markAllRead = async () => {
  const response = await api.put('/notifications/read-all');
  state.notifications = state.notifications.map((notification) => ({ ...notification, read: true, isRead: true }));
  notify();
  return response.data;
};

export const createBlock = async (form) => {
  const payload = {
    blockName: form.blockName || form.name,
    type: form.type,
    description: form.description,
    techNode: form.techNode || form.technologyNode,
    estimatedArea: Number(form.estimatedArea) || 0,
    complexity: form.complexity,
    baseHours: Number(form.baseHours) || 0,
    estimatedHours: Number(form.estimatedHours) || 0,
  };
  const response = await api.post('/blocks', payload);
  await refreshFromServer();
  return response.data;
};

export const assignBlock = async (blockId, engineerId) => {
  const response = await api.post(`/blocks/${blockId}/assign`, { engineerId });
  await refreshFromServer();
  return response.data;
};

export const approveBlock = async (blockId) => {
  const response = await api.post(`/blocks/${blockId}/approve`);
  await refreshFromServer();
  return response.data;
};

export const rejectBlock = async (blockId, comment) => {
  const response = await api.post(`/blocks/${blockId}/reject`, { comment });
  await refreshFromServer();
  return response.data;
};

export const updateStatus = async (blockId, newStatus, payload = {}) => {
  const response = await api.put(`/blocks/${blockId}/status`, { status: newStatus, ...payload });
  await refreshFromServer();
  return response.data;
};

export const whatIfSimulation = (engineerId, blockId) => {
  const engineer = getUserById(engineerId);
  const block = getBlockById(blockId);
  if (!engineer || !block) return null;

  const capacity = engineer.capacity ?? engineer.weeklyCapacity ?? 40;
  const afterLoad = (engineer.currentLoad || 0) + (block.estimatedHours || 0);
  const overload = afterLoad > capacity;
  const utilization = capacity > 0 ? Math.round((afterLoad / capacity) * 100) : 0;
  const risk = overload ? 'HIGH' : utilization >= 80 ? 'MEDIUM' : 'LOW';
  const delayHours = Math.max(0, afterLoad - capacity);

  return {
    engineerName: engineer.displayName,
    blockName: block.blockName,
    currentLoad: engineer.currentLoad || 0,
    projectedLoad: afterLoad,
    utilization,
    overloadRisk: risk,
    estimatedDelayHours: Math.round(delayHours * 10) / 10,
    overloaded: overload,
  };
};

export const getStats = () => {
  const totalBlocks = state.blocks.length;
  const activeEngineers = state.users.filter((user) => user.role === 'Engineer' && (user.currentLoad || 0) > 0).length;
  const pendingApprovals = state.blocks.filter((block) => block.status === 'Review').length;
  const completedBlocks = state.blocks.filter((block) => block.status === 'Completed');
  const totalEstimated = state.blocks.reduce((sum, block) => sum + (block.estimatedHours || 0), 0);
  const totalActual = state.blocks.reduce((sum, block) => sum + (block.actualHours || 0), 0);
  const completionRate = totalBlocks > 0 ? Math.round((completedBlocks.length / totalBlocks) * 100) : 0;
  const avgVariance = completedBlocks.length > 0
    ? Math.round(completedBlocks.reduce((sum, block) => sum + (((block.actualHours || 0) - (block.estimatedHours || 0)) / (block.estimatedHours || 1)) * 100, 0) / completedBlocks.length)
    : 0;

  const statusCounts = Object.fromEntries(STATUS_ORDER.map((status) => [status, state.blocks.filter((block) => block.status === status).length]));
  const complexityCounts = ['Simple', 'Medium', 'Complex', 'Critical'].reduce((acc, complexity) => {
    acc[complexity] = state.blocks.filter((block) => block.complexity === complexity).length;
    return acc;
  }, {});

  return {
    totalBlocks,
    activeEngineers,
    pendingApprovals,
    avgVariance,
    completionRate,
    totalEstimated,
    totalActual,
    statusCounts,
    complexityCounts,
  };
};

export const getAnalytics = () => {
  const blocks = state.blocks;
  const engineers = getEngineers();
  const completed = blocks.filter((block) => block.status === 'Completed');
  const totalBlocks = blocks.length;
  const totalEstimated = blocks.reduce((sum, block) => sum + (block.estimatedHours || 0), 0);
  const totalActual = blocks.reduce((sum, block) => sum + (block.actualHours || 0), 0);
  const completionRate = totalBlocks > 0 ? Math.round((completed.length / totalBlocks) * 100) : 0;

  const stageDurations = { 'In Progress': [], DRC: [], LVS: [], Review: [] };
  blocks.forEach((block) => {
    const timestamps = block.timestamps || {};
    if (timestamps.startedAt && timestamps.drcAt) stageDurations['In Progress'].push((new Date(timestamps.drcAt) - new Date(timestamps.startedAt)) / 3600000);
    if (timestamps.drcAt && timestamps.lvsAt) stageDurations.DRC.push((new Date(timestamps.lvsAt) - new Date(timestamps.drcAt)) / 3600000);
    if (timestamps.lvsAt && timestamps.reviewAt) stageDurations.LVS.push((new Date(timestamps.reviewAt) - new Date(timestamps.lvsAt)) / 3600000);
    if (timestamps.reviewAt && timestamps.completedAt) stageDurations.Review.push((new Date(timestamps.completedAt) - new Date(timestamps.reviewAt)) / 3600000);
  });

  const avgStageTime = Object.fromEntries(Object.entries(stageDurations).map(([stage, values]) => [stage, values.length ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10 : 0]));

  const engineerStats = engineers.map((engineer) => {
    const engineerBlocks = blocks.filter((block) => block.assignedTo?._id === engineer._id);
    return {
      _id: engineer._id,
      name: engineer.displayName,
      role: engineer.role,
      totalBlocks: engineerBlocks.length,
      completed: engineerBlocks.filter((block) => block.status === 'Completed').length,
      estimatedHours: engineerBlocks.reduce((sum, block) => sum + (block.estimatedHours || 0), 0),
      actualHours: engineerBlocks.reduce((sum, block) => sum + (block.actualHours || 0), 0),
      efficiency: engineerBlocks.reduce((sum, block) => sum + (block.estimatedHours || 0), 0) > 0
        ? Math.round((engineerBlocks.reduce((sum, block) => sum + (block.actualHours || 0), 0) / engineerBlocks.reduce((sum, block) => sum + (block.estimatedHours || 0), 0)) * 100)
        : 0,
      currentLoad: engineer.currentLoad || 0,
      capacity: engineer.capacity || engineer.weeklyCapacity || 40,
    };
  });

  const stageCounts = Object.fromEntries(STATUS_ORDER.map((status) => [status, blocks.filter((block) => block.status === status).length]));
  const complexityCounts = ['Simple', 'Medium', 'Complex', 'Critical'].reduce((acc, complexity) => {
    acc[complexity] = blocks.filter((block) => block.complexity === complexity).length;
    return acc;
  }, {});
  const techNodeCounts = blocks.reduce((acc, block) => {
    const key = block.techNode || block.technologyNode || 'Unknown';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return {
    completionRate,
    totalEstimated,
    totalActual,
    avgStageTime,
    engineerStats,
    stageCounts,
    complexityCounts,
    techNodeCounts,
  };
};
