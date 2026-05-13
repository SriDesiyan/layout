import { useState, useEffect, memo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import { useSocket } from '../contexts/useSocket';
import api from '../services/http';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import { ProgressRing, WorkflowTimeline } from '../components/Charts';
import { CheckCircle2, AlertTriangle, Clock, ArrowRight, Activity, Zap, TrendingUp, Award } from 'lucide-react';

const STATUS_ORDER = ['Not Started', 'In Progress', 'DRC', 'LVS', 'Review', 'Completed'];

export default function EngineerPortal() {
  const { user } = useAuth();
  const socket = useSocket();
  const [blocks, setBlocks] = useState([]);
  const [userStats, setUserStats] = useState({ currentLoad: 0, capacity: 40 });

  const fetchBlocks = async () => {
    try {
      const res = await api.get('/blocks');
      // Set to backend data filtering for user
      const assigned = res.data.filter(b => b.assignedEngineer?._id === user?._id || b.assignedEngineer === user?._id);
      setBlocks(assigned);
      
      const meRes = await api.get(`/users/${user._id}`);
      setUserStats({ currentLoad: meRes.data.currentLoad || 0, capacity: meRes.data.weeklyCapacity || 40 });
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) fetchBlocks();
    if (socket && user) {
      socket.on('status_changed', fetchBlocks);
      socket.on('assignment_changed', fetchBlocks);
      return () => {
        socket.off('status_changed', fetchBlocks);
        socket.off('assignment_changed', fetchBlocks);
      };
    }
  }, [user, socket]);

  const advanceStatus = async (block) => {
    const idx = STATUS_ORDER.indexOf(block.status);
    if (idx < 0 || idx >= STATUS_ORDER.length - 1) return;
    const nextStatus = STATUS_ORDER[idx + 1];
    if (nextStatus === 'Completed') return; 

    try {
      await api.patch(`/blocks/${block._id}/status`, { status: nextStatus });
    } catch (error) {
      alert(error?.response?.data?.message || 'Error updating status');
    }
  };

  const getNextStatus = (status) => {
    const idx = STATUS_ORDER.indexOf(status);
    if (idx < 0 || idx >= STATUS_ORDER.length - 2) return null; 
    return STATUS_ORDER[idx + 1];
  };

  // Calculate metrics
  const totalEstimated = blocks.reduce((sum, b) => sum + (b.estimatedHours || 0), 0);
  const completedBlocks = blocks.filter(b => b.status === 'Completed');
  const activeBlocks = blocks.filter(b => b.status !== 'Completed' && b.status !== 'Not Started');
  const criticalBlocks = blocks.filter(b => (b.complexity === 'Critical' || b.complexity === 'Complex') && b.status !== 'Completed');
  const rejectedBlocks = blocks.filter(b => b.rejectionComment);
  
  // Utilization percentage
  const utilPercent = userStats.capacity > 0 ? Math.min(Math.round((userStats.currentLoad / userStats.capacity) * 100), 100) : 0;
  const completionPercent = blocks.length > 0 ? Math.round((completedBlocks.length / blocks.length) * 100) : 0;

  return (
    <div className="max-w-[1200px] mx-auto p-6 space-y-6 animate-fade-in">
      {/* Header with personal summary */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-2xl p-8 text-white shadow-lg border border-indigo-500">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">
              Welcome back, <span className="text-cyan-300">{user?.displayName?.split(' ')[0]}</span> 👋
            </h1>
            <p className="text-indigo-100 mt-2 font-medium">Here's your engineering task summary</p>
          </div>
          <div className="flex gap-4">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-5 py-4 text-center min-w-[120px]">
              <p className="text-3xl font-bold text-cyan-300">{blocks.length}</p>
              <p className="text-xs text-indigo-100 font-bold uppercase mt-1">Assigned</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-5 py-4 text-center min-w-[120px]">
              <p className="text-3xl font-bold text-cyan-300">{activeBlocks.length}</p>
              <p className="text-xs text-indigo-100 font-bold uppercase mt-1">Active</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-5 py-4 text-center min-w-[120px]">
              <p className="text-3xl font-bold text-cyan-300">{totalEstimated}h</p>
              <p className="text-xs text-indigo-100 font-bold uppercase mt-1">Workload</p>
            </div>
          </div>
        </div>
      </div>

      {/* Rejection alerts */}
      {rejectedBlocks.map(block => (
        <div key={block._id} className="bg-red-50 border border-red-200 rounded-2xl p-6 shadow-sm flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <p className="text-lg font-bold text-red-800">Block "{block.blockName}" needs attention</p>
            <p className="text-red-700 mt-1 font-medium">Review Feedback: {block.rejectionComment}</p>
            <p className="text-sm text-red-500 mt-2 font-bold uppercase tracking-wide">Please address issues and re-submit.</p>
          </div>
        </div>
      ))}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Progress Ring - Completion */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col items-center justify-center hover:shadow-md transition-shadow">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-500" />
            Task Completion
          </h3>
          <div className="relative h-32 w-32 mb-4">
            <ProgressRing percentage={completionPercent} size={120} label="Complete" color="#10b981" />
          </div>
          <p className="text-sm text-slate-600 text-center">{completedBlocks.length} of {blocks.length} tasks finished</p>
        </div>

        {/* Progress Ring - Utilization */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col items-center justify-center hover:shadow-md transition-shadow">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            Capacity
          </h3>
          <div className="relative h-32 w-32 mb-4">
            <ProgressRing 
              percentage={utilPercent} 
              size={120} 
              label="Used"
              color={utilPercent >= 90 ? '#ef4444' : utilPercent >= 75 ? '#f59e0b' : '#06b6d4'} 
            />
          </div>
          <p className="text-sm text-slate-600 text-center">{userStats.currentLoad} of {userStats.capacity} hrs</p>
        </div>

        {/* Critical Priority Widget */}
        <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-2xl border border-red-200 shadow-sm p-6 hover:shadow-md transition-shadow">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-red-500" />
            Critical Tasks
          </h3>
          {criticalBlocks.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500">✓ No critical tasks</p>
              <p className="text-xs text-slate-400 mt-1">You're all caught up!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {criticalBlocks.slice(0, 3).map(block => (
                <div key={block._id} className="bg-white/60 backdrop-blur-sm rounded-lg p-3 border border-red-100 hover:bg-white transition-colors">
                  <p className="font-bold text-slate-800 text-sm">{block.blockName}</p>
                  <div className="flex items-center justify-between mt-2">
                    <StatusBadge status={block.status} />
                    <span className="text-xs font-bold text-slate-500">{block.estimatedHours}h</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Workflow Timeline */}
      {blocks.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-500" />
            Your Workflow Timeline
          </h3>
          <WorkflowTimeline stages={STATUS_ORDER} currentStage={blocks[0]?.status || 'Not Started'} />
        </div>
      )}

      {/* My Executable Tasks */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
        <div className="p-6 border-b border-slate-100 bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-500" />
            My Executable Tasks
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left p-4 pl-6 font-bold text-slate-500 uppercase text-xs tracking-wider">Block Spec</th>
                <th className="text-left p-4 font-bold text-slate-500 uppercase text-xs tracking-wider">Complexity</th>
                <th className="text-left p-4 font-bold text-slate-500 uppercase text-xs tracking-wider">Status</th>
                <th className="text-left p-4 font-bold text-slate-500 uppercase text-xs tracking-wider">Compute</th>
                <th className="text-left p-4 pr-6 font-bold text-slate-500 uppercase text-xs tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {blocks.length === 0 && (
                <tr><td colSpan={5} className="p-8"><EmptyState type="tasks" /></td></tr>
              )}
              {blocks.map(block => {
                const next = getNextStatus(block.status);
                return (
                  <tr key={block._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 pl-6">
                      <Link to={`/blocks/${block._id}`} className="font-bold text-slate-800 hover:text-indigo-600 transition-colors">{block.blockName}</Link>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{block.techNode || 'Unknown Node'}</p>
                    </td>
                    <td className="p-4">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${
                        block.complexity === 'Critical' ? 'bg-red-100 text-red-700' :
                        block.complexity === 'Complex' ? 'bg-amber-100 text-amber-700' :
                        block.complexity === 'Medium' ? 'bg-blue-100 text-blue-700' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {block.complexity || 'Normal'}
                      </span>
                    </td>
                    <td className="p-4"><StatusBadge status={block.status} /></td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 text-slate-600 font-bold">
                        <Clock className="w-4 h-4 text-slate-400" />
                        {block.estimatedHours || 0}h
                      </div>
                    </td>
                    <td className="p-4 pr-6">
                      {block.status === 'Completed' ? (
                        <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-bold bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 w-max">
                          <CheckCircle2 className="w-4 h-4" /> Delivered
                        </span>
                      ) : block.status === 'Review' ? (
                        <span className="text-xs text-amber-600 font-bold bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-100 w-max inline-block">
                          Pending Approval
                        </span>
                      ) : next ? (
                        <button
                          onClick={() => advanceStatus(block)}
                          className="flex items-center gap-1.5 text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition-colors font-bold shadow-sm hover:shadow-md border border-indigo-700 w-max"
                        >
                          Step: {next} <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Workload visualization */}
      {blocks.length > 0 && (
        <div className="bg-white p-6 border border-slate-200 shadow-sm rounded-2xl hover:shadow-md transition-shadow">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-2">
            <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Compute Threshold Utilization</span>
            <span className="text-sm font-bold text-slate-800">{userStats.currentLoad} / {userStats.capacity} Hours</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden shadow-inner">
            <div
              className={`h-full transition-all duration-1000 rounded-full ${
                (userStats.currentLoad / userStats.capacity) >= 0.9 ? 'bg-gradient-to-r from-red-500 to-red-600' :
                (userStats.currentLoad / userStats.capacity) >= 0.7 ? 'bg-gradient-to-r from-amber-500 to-amber-600' :
                'bg-gradient-to-r from-emerald-500 to-emerald-600'
              }`}
              style={{ width: `${Math.min((userStats.currentLoad / userStats.capacity) * 100, 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
