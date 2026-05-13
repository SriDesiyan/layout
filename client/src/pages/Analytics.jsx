import { useState, useEffect } from 'react';
import { subscribe, getAnalytics, getStats } from '../data/mockStore';

const STATUS_COLORS = {
  'Not Started': '#9CA3AF',
  'In Progress': '#F59E0B',
  'DRC': '#D97706',
  'LVS': '#3B82F6',
  'Review': '#10B981',
  'Completed': '#047857',
};

export default function Analytics() {
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchData = () => {
      setData(getAnalytics());
      setStats(getStats());
    };
    fetchData();
    return subscribe(fetchData);
  }, []);

  if (!data || !stats) return <div className="p-6 text-gray-500">No analytics data available.</div>;

  return (
    <div className="max-w-[1400px] mx-auto p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-dark">Analytics & Insights</h1>
          <p className="text-gray-400 mt-0.5">Performance metrics and pipeline health</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-soft" />
          Live data
        </div>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Completion Rate</p>
          <div className="flex items-end gap-2 mt-2">
            <span className="text-3xl font-bold text-emerald-600">{data.completionRate}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2 mt-3">
            <div className="bg-emerald-500 h-2 rounded-full transition-all duration-1000" style={{ width: `${data.completionRate}%` }} />
          </div>
        </div>
        <div className="card p-5">
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Total Estimated</p>
          <p className="text-3xl font-bold text-slate-dark mt-2">{data.totalEstimated}h</p>
          <p className="text-xs text-gray-400 mt-1">across all blocks</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Total Actual</p>
          <p className="text-3xl font-bold text-amber-600 mt-2">{data.totalActual}h</p>
          <p className="text-xs text-gray-400 mt-1">hours logged</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Avg Variance</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">{stats.avgVariance}%</p>
          <p className="text-xs text-gray-400 mt-1">estimate accuracy</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-slate-dark mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Pipeline Status Distribution
          </h3>
          <div className="space-y-3">
            {stats.statusCounts && Object.entries(stats.statusCounts).map(([status, count]) => {
              const pct = stats.totalBlocks > 0 ? (count / stats.totalBlocks) * 100 : 0;
              return (
                <div key={status} className="group">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-600">{status}</span>
                    <span className="text-sm font-bold text-slate-dark">{count} <span className="text-gray-400 font-normal">({Math.round(pct)}%)</span></span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${pct}%`, backgroundColor: STATUS_COLORS[status] }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Complexity Distribution */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-slate-dark mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            Complexity Distribution
          </h3>
          {stats.complexityCounts && (() => {
            const total = Object.values(stats.complexityCounts).reduce((a, b) => a + b, 0);
            const colors = { Simple: '#9CA3AF', Medium: '#3B82F6', Complex: '#F59E0B', Critical: '#EF4444' };
            const bgColors = { Simple: 'bg-gray-50', Medium: 'bg-blue-50', Complex: 'bg-amber-50', Critical: 'bg-red-50' };
            return (
              <div className="space-y-4">
                {/* Visual pie-like display */}
                <div className="flex gap-1 h-8 rounded-lg overflow-hidden">
                  {Object.entries(stats.complexityCounts).map(([c, count]) => (
                    count > 0 && <div key={c} className="transition-all duration-700"
                      style={{ width: `${(count / total) * 100}%`, backgroundColor: colors[c] }}
                      title={`${c}: ${count}`} />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(stats.complexityCounts).map(([c, count]) => (
                    <div key={c} className={`${bgColors[c]} rounded-xl p-3`}>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: colors[c] }} />
                        <span className="text-sm font-medium text-gray-700">{c}</span>
                      </div>
                      <p className="text-2xl font-bold text-slate-dark mt-1">{count}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Avg Stage Time */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-slate-dark mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            Average Time Per Stage (hours)
          </h3>
          {data.avgStageTime && Object.keys(data.avgStageTime).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(data.avgStageTime).map(([stage, hours]) => {
                const maxHours = Math.max(...Object.values(data.avgStageTime));
                const pct = maxHours > 0 ? (hours / maxHours) * 100 : 0;
                return (
                  <div key={stage}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-600">{stage}</span>
                      <span className="text-sm font-bold text-slate-dark">{hours}h</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                      <div className="h-full rounded-full bg-blue-500 transition-all duration-700" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-400">Not enough data to calculate stage timings.</p>
          )}
        </div>

        {/* Tech Node Distribution */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-slate-dark mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-gray-400" />
            Technology Nodes
          </h3>
          {data.techNodes && Object.keys(data.techNodes).length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {Object.entries(data.techNodes).sort((a, b) => b[1] - a[1]).map(([node, count]) => (
                <div key={node} className="bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-center min-w-[100px]">
                  <p className="text-2xl font-bold text-slate-dark">{node}</p>
                  <p className="text-xs text-gray-400 mt-1">{count} block{count !== 1 ? 's' : ''}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">No technology node data.</p>
          )}
        </div>
      </div>

      {/* Engineer Productivity */}
      <div className="card p-6">
        <h3 className="text-base font-bold text-slate-dark mb-5 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          Engineer Productivity
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="table-header">
                <th className="text-left p-3 pl-4">Engineer</th>
                <th className="text-center p-3">Total Blocks</th>
                <th className="text-center p-3">Completed</th>
                <th className="text-center p-3">Est. Hours</th>
                <th className="text-center p-3">Actual Hours</th>
                <th className="text-center p-3">Efficiency</th>
                <th className="text-left p-3 pr-4">Capacity Usage</th>
              </tr>
            </thead>
            <tbody>
              {data.engineerStats?.map((eng, i) => {
                const capPct = eng.capacity > 0 ? Math.min((eng.currentLoad / eng.capacity) * 100, 100) : 0;
                return (
                  <tr key={i} className="border-t border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="p-3 pl-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-dark text-white flex items-center justify-center text-xs font-bold">{eng.name[0]}</div>
                        <span className="font-medium text-slate-dark">{eng.name}</span>
                      </div>
                    </td>
                    <td className="p-3 text-center font-semibold">{eng.totalBlocks}</td>
                    <td className="p-3 text-center">
                      <span className="text-emerald-600 font-semibold">{eng.completed}</span>
                    </td>
                    <td className="p-3 text-center text-gray-600">{eng.estimatedHours}h</td>
                    <td className="p-3 text-center text-gray-600">{eng.actualHours}h</td>
                    <td className="p-3 text-center">
                      <span className={`font-bold ${eng.efficiency <= 100 ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {eng.efficiency}%
                      </span>
                    </td>
                    <td className="p-3 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              capPct >= 90 ? 'bg-red-500' : capPct >= 70 ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${capPct}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-500 w-16 text-right">{eng.currentLoad}/{eng.capacity}h</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
