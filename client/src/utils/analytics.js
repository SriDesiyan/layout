// Analytics and dashboard calculations

export const getWorkflowDistribution = (blocks) => {
  const stages = ['Not Started', 'In Progress', 'DRC', 'LVS', 'Review', 'Completed'];
  return stages.map(stage => ({
    name: stage,
    value: blocks.filter(b => b.status === stage).length,
    fill: getStageColor(stage)
  }));
};

export const getComplexityBreakdown = (blocks) => {
  const complexities = ['Simple', 'Medium', 'Complex', 'Critical'];
  return complexities.map(complexity => ({
    name: complexity,
    value: blocks.filter(b => b.complexity === complexity).length,
    fill: getComplexityColor(complexity)
  })).filter(item => item.value > 0);
};

export const getEngineerUtilization = (engineers, blocks) => {
  return engineers.map(eng => {
    const capacity = eng.weeklyCapacity || 40;
    const assignedBlocks = blocks.filter(b => b.assignedEngineer?._id === eng._id);
    const activeBlocks = assignedBlocks.filter(b => b.status !== 'Completed');
    const utilization = capacity > 0 ? Math.round((eng.currentLoad / capacity) * 100) : 0;
    
    return {
      name: eng.displayName,
      utilization,
      active: activeBlocks.length,
      capacity,
      load: eng.currentLoad
    };
  }).sort((a, b) => b.utilization - a.utilization);
};

export const getHoursAnalysis = (blocks) => {
  const completedBlocks = blocks.filter(b => b.status === 'Completed');
  const data = completedBlocks.map(b => ({
    name: b.blockName.substring(0, 12),
    estimated: b.estimatedHours,
    actual: b.actualHours
  }));
  return data;
};

export const getPriorityDistribution = (blocks) => {
  const priorities = {
    Critical: 0,
    High: 0,
    Medium: 0,
    Low: 0
  };

  blocks.forEach(b => {
    if (b.complexity === 'Critical' || b.complexity === 'Complex') {
      priorities.Critical++;
    } else if (b.complexity === 'Medium') {
      priorities.High++;
    } else {
      priorities.Medium++;
    }
  });

  return [
    { name: 'Critical', value: priorities.Critical, fill: '#ef4444' },
    { name: 'High', value: priorities.High, fill: '#f59e0b' },
    { name: 'Medium', value: priorities.Medium, fill: '#06b6d4' },
    { name: 'Low', value: priorities.Low, fill: '#10b981' }
  ].filter(item => item.value > 0);
};

export const getStageColor = (stage) => {
  const colors = {
    'Not Started': '#94a3b8',
    'In Progress': '#3b82f6',
    'DRC': '#f59e0b',
    'LVS': '#8b5cf6',
    'Review': '#ec4899',
    'Completed': '#10b981'
  };
  return colors[stage] || '#94a3b8';
};

export const getComplexityColor = (complexity) => {
  const colors = {
    'Simple': '#10b981',
    'Medium': '#06b6d4',
    'Complex': '#f59e0b',
    'Critical': '#ef4444'
  };
  return colors[complexity] || '#94a3b8';
};

export const calculateDashboardMetrics = (blocks, engineers) => {
  const totalBlocks = blocks.length;
  const activeEngineers = engineers.length;
  const completedBlocks = blocks.filter(b => b.status === 'Completed').length;
  const completionRate = totalBlocks ? Math.round((completedBlocks / totalBlocks) * 100) : 0;
  
  // Count by stage
  const notStarted = blocks.filter(b => b.status === 'Not Started').length;
  const inProgress = blocks.filter(b => b.status === 'In Progress').length;
  const drcQueue = blocks.filter(b => b.status === 'DRC').length;
  const lvsQueue = blocks.filter(b => b.status === 'LVS').length;
  const reviewQueue = blocks.filter(b => b.status === 'Review').length;
  
  // Delayed blocks
  const delayedBlocks = blocks.filter(b => b.actualHours > b.estimatedHours && b.status !== 'Completed').length;
  
  // Workload analysis
  const avgUtilization = engineers.length > 0 
    ? Math.round(engineers.reduce((sum, e) => sum + Math.min((e.currentLoad / (e.weeklyCapacity || 40)) * 100, 100), 0) / engineers.length)
    : 0;
  
  // Bottleneck detection
  const bottleneck = Math.max(drcQueue, lvsQueue, reviewQueue) > 3 ? 'high' : 'normal';
  
  return {
    totalBlocks,
    activeEngineers,
    completedBlocks,
    completionRate,
    notStarted,
    inProgress,
    drcQueue,
    lvsQueue,
    reviewQueue,
    delayedBlocks,
    avgUtilization,
    bottleneck
  };
};

export const generateHealthInsights = (blocks, engineers) => {
  const insights = [];
  const metrics = calculateDashboardMetrics(blocks, engineers);
  
  // Overload detection
  const overloadedEngineers = engineers.filter(e => {
    const capacity = e.weeklyCapacity || 40;
    return (e.currentLoad / capacity) * 100 >= 90;
  });
  
  if (overloadedEngineers.length > 0) {
    insights.push({
      type: 'warning',
      title: 'Engineer Overload',
      message: `${overloadedEngineers.length} engineer(s) are critically overloaded (>90%)`
    });
  }
  
  // Review queue
  if (metrics.reviewQueue > 3) {
    insights.push({
      type: 'alert',
      title: 'Review Queue Growing',
      message: `${metrics.reviewQueue} blocks pending manager review`
    });
  }
  
  // Bottleneck detection
  if (metrics.drcQueue > 3) {
    insights.push({
      type: 'warning',
      title: 'DRC Bottleneck',
      message: `${metrics.drcQueue} blocks queued for DRC verification`
    });
  }
  
  if (metrics.lvsQueue > 3) {
    insights.push({
      type: 'warning',
      title: 'LVS Backlog',
      message: `${metrics.lvsQueue} blocks pending LVS checks`
    });
  }
  
  // Completion rate
  if (metrics.completionRate < 20) {
    insights.push({
      type: 'info',
      title: 'Progress Starting',
      message: `${metrics.completionRate}% completion - project in early stages`
    });
  } else if (metrics.completionRate > 70) {
    insights.push({
      type: 'success',
      title: 'Strong Progress',
      message: `${metrics.completionRate}% completion rate achieved`
    });
  }
  
  // Delayed blocks
  if (metrics.delayedBlocks > 2) {
    insights.push({
      type: 'warning',
      title: 'Schedule Variance',
      message: `${metrics.delayedBlocks} blocks exceeded estimated hours`
    });
  }
  
  // Estimated completion
  const remainingHours = blocks
    .filter(b => b.status !== 'Completed')
    .reduce((sum, b) => sum + Math.max(0, b.estimatedHours - (b.actualHours || 0)), 0);
  
  const avgCapacity = engineers.length > 0
    ? engineers.reduce((sum, e) => sum + (e.weeklyCapacity || 40), 0) / engineers.length
    : 40;
  
  const estWeeks = Math.ceil(remainingHours / (avgCapacity * engineers.length || 1));
  
  if (estWeeks <= 1) {
    insights.push({
      type: 'success',
      title: 'Near Completion',
      message: `Est. completion: < 1 week`
    });
  } else {
    insights.push({
      type: 'info',
      title: 'Timeline Estimate',
      message: `Est. completion: ~${estWeeks} weeks`
    });
  }
  
  return insights;
};

export const formatHours = (hours) => {
  if (hours < 1) return '< 1h';
  if (hours === 1) return '1h';
  if (hours < 24) return `${Math.round(hours)}h`;
  const days = Math.round(hours / 8);
  return `${days}d`;
};
