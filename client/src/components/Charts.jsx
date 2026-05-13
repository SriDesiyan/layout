import React, { memo } from 'react';
import {
  PieChart, Pie, BarChart, Bar, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';

// Donut chart for workflow distribution
export const WorkflowDonut = memo(({ data }) => (
  <ResponsiveContainer width="100%" height={280}>
    <PieChart>
      <Pie
        data={data}
        cx="50%"
        cy="50%"
        innerRadius={60}
        outerRadius={100}
        paddingAngle={2}
        dataKey="value"
        label={({ name, value }) => `${name}: ${value}`}
      >
        {data.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={entry.fill} />
        ))}
      </Pie>
      <Tooltip formatter={(value) => `${value} blocks`} />
    </PieChart>
  </ResponsiveContainer>
));

WorkflowDonut.displayName = 'WorkflowDonut';

// Horizontal bar chart for engineer utilization
export const UtilizationBar = memo(({ data }) => (
  <ResponsiveContainer width="100%" height={Math.max(200, data.length * 40)}>
    <BarChart
      data={data}
      layout="vertical"
      margin={{ top: 5, right: 30, left: 120, bottom: 5 }}
    >
      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
      <XAxis type="number" domain={[0, 100]} stroke="#64748b" />
      <YAxis dataKey="name" type="category" width={115} stroke="#64748b" tick={{ fontSize: 12 }} />
      <Tooltip
        formatter={(value) => `${value}%`}
        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
        labelStyle={{ color: '#cbd5e1' }}
      />
      <Bar dataKey="utilization" fill="#06b6d4" radius={[0, 8, 8, 0]}>
        {data.map((entry, index) => (
          <Cell
            key={`cell-${index}`}
            fill={entry.utilization >= 90 ? '#ef4444' : entry.utilization >= 75 ? '#f59e0b' : '#10b981'}
          />
        ))}
      </Bar>
    </BarChart>
  </ResponsiveContainer>
));

UtilizationBar.displayName = 'UtilizationBar';

// Estimated vs Actual hours bar chart
export const HoursComparison = memo(({ data }) => (
  <ResponsiveContainer width="100%" height={280}>
    <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
      <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} angle={-45} textAnchor="end" height={60} />
      <YAxis stroke="#64748b" label={{ value: 'Hours', angle: -90, position: 'insideLeft' }} />
      <Tooltip
        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
        labelStyle={{ color: '#cbd5e1' }}
      />
      <Legend />
      <Bar dataKey="estimated" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
      <Bar dataKey="actual" fill="#06b6d4" radius={[8, 8, 0, 0]} />
    </BarChart>
  </ResponsiveContainer>
));

HoursComparison.displayName = 'HoursComparison';

// Complexity pie chart
export const ComplexityPie = memo(({ data }) => (
  <ResponsiveContainer width="100%" height={280}>
    <PieChart>
      <Pie
        data={data}
        cx="50%"
        cy="50%"
        outerRadius={90}
        paddingAngle={2}
        dataKey="value"
        label={({ name, value }) => `${name}: ${value}`}
      >
        {data.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={entry.fill} />
        ))}
      </Pie>
      <Tooltip formatter={(value) => `${value} blocks`} />
    </PieChart>
  </ResponsiveContainer>
));

ComplexityPie.displayName = 'ComplexityPie';

// Priority stacked area chart
export const PriorityStack = memo(({ data }) => (
  <ResponsiveContainer width="100%" height={200}>
    <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 10 }}>
      <defs>
        <linearGradient id="colorCritical" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
          <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="colorHigh" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8} />
          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
      <XAxis dataKey="name" stroke="#64748b" />
      <YAxis stroke="#64748b" />
      <Tooltip
        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
        labelStyle={{ color: '#cbd5e1' }}
      />
      <Area type="monotone" dataKey="value" stroke="#ef4444" fillOpacity={1} fill="url(#colorCritical)" />
    </AreaChart>
  </ResponsiveContainer>
));

PriorityStack.displayName = 'PriorityStack';

// Progress ring / circular progress
export const ProgressRing = memo(({ percentage, size = 100, label = '', color = '#06b6d4' }) => {
  const radius = size / 2 - 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#e2e8f0"
          strokeWidth="8"
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth="8"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold text-slate-800">{percentage}%</span>
        {label && <span className="text-xs text-slate-500">{label}</span>}
      </div>
    </div>
  );
});

ProgressRing.displayName = 'ProgressRing';

// Workflow timeline visualization
export const WorkflowTimeline = memo(({ stages, currentStage }) => {
  const stageOrder = ['Not Started', 'In Progress', 'DRC', 'LVS', 'Review', 'Completed'];
  const currentIndex = stageOrder.indexOf(currentStage);

  return (
    <div className="flex items-center justify-between w-full px-2">
      {stageOrder.map((stage, index) => (
        <div key={stage} className="flex flex-col items-center flex-1">
          <div className="flex items-center w-full">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                index <= currentIndex
                  ? 'bg-emerald-500 text-white shadow-lg'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              {index <= currentIndex ? '✓' : index + 1}
            </div>
            {index < stageOrder.length - 1 && (
              <div
                className={`flex-1 h-1 mx-1 ${
                  index < currentIndex ? 'bg-emerald-500' : 'bg-slate-200'
                }`}
              />
            )}
          </div>
          <p className="text-[10px] font-semibold text-slate-600 mt-2 text-center leading-tight">
            {stage.split('_')[0]}
          </p>
        </div>
      ))}
    </div>
  );
});

WorkflowTimeline.displayName = 'WorkflowTimeline';
