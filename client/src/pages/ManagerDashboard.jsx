import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/http';
import { useAuth } from '../contexts/useAuth';
import { useSocket } from '../contexts/useSocket';
import { 
  Users, Layers, Clock, Activity, AlertTriangle, 
  CheckCircle, Plus, ChevronRight, X, TrendingUp, Zap, BarChart3
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import WhatIfModal from '../components/WhatIfModal';
import EmptyState from '../components/EmptyState';
import {
  WorkflowDonut, UtilizationBar, HoursComparison, 
  ComplexityPie, WorkflowTimeline
} from '../components/Charts';
import {
  getWorkflowDistribution, getComplexityBreakdown, getEngineerUtilization,
  getHoursAnalysis, calculateDashboardMetrics, generateHealthInsights
} from '../utils/analytics';

export default function ManagerDashboard() {
  const { user } = useAuth();
  const socket = useSocket();
  const [blocks, setBlocks] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [whatIfBlock, setWhatIfBlock] = useState(null);
  const [rejectingBlock, setRejectingBlock] = useState(null);
  const [rejectComment, setRejectComment] = useState('');

  // Form state
  const [form, setForm] = useState({
    name: '', type: '', description: '', estimatedArea: '',
    technologyNode: '', complexity: 'Medium', baseHours: '',
  });
  const [assignForm, setAssignForm] = useState({});

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = async () => {
    try {
      const [blocksRes, engRes] = await Promise.all([
        api.get('/blocks'),
        api.get('/users/engineers')
      ]);
      setBlocks(blocksRes.data);
      setEngineers(engRes.data);
    } catch (error) {
      showToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    if (socket) {
      socket.on('status_changed', fetchData);
      socket.on('block_created', fetchData);
      socket.on('assignment_changed', fetchData);
      return () => {
        socket.off('status_changed', fetchData);
        socket.off('block_created', fetchData);
        socket.off('assignment_changed', fetchData);
      };
    }
  }, [socket]);

  const stats = {
    totalBlocks: blocks.length,
    activeEngineers: engineers.length,
    pendingApprovals: blocks.filter(b => b.status === 'Review').length,
    completedBlocks: blocks.filter(b => b.status === 'Completed').length,
    delayedBlocks: blocks.filter(b => b.actualHours > b.estimatedHours).length,
    completionRate: blocks.length ? Math.round((blocks.filter(b => b.status === 'Completed').length / blocks.length) * 100) : 0,
    avgVariance: blocks.filter(b => b.status === 'Completed' && b.estimatedHours).reduce((acc, b) => acc + (((b.actualHours || 0) - b.estimatedHours) / b.estimatedHours) * 100, 0) / (blocks.filter(b => b.status === 'Completed').length || 1)
  };

  // Analytics data
  const workflowData = getWorkflowDistribution(blocks);
  const complexityData = getComplexityBreakdown(blocks);
  const utilizationData = getEngineerUtilization(engineers, blocks);
  const hoursData = getHoursAnalysis(blocks);
  const dashboardMetrics = calculateDashboardMetrics(blocks, engineers);
  const healthInsights = generateHealthInsights(blocks, engineers);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/blocks', {
        blockName: form.name,
        type: form.type,
        description: form.description,
        estimatedArea: form.estimatedArea,
        techNode: form.technologyNode,
        complexity: form.complexity,
        baseHours: form.baseHours
      });
      showToast('Block created securely');
      setForm({ name: '', type: '', description: '', estimatedArea: '', technologyNode: '', complexity: 'Medium', baseHours: '' });
      fetchData();
    } catch (error) {
      showToast(error?.response?.data?.error || error.message, 'error');
    }
  };

  const handleAssign = async (blockId) => {
    const engineerId = assignForm[blockId];
    if (!engineerId) return;
    try {
      await api.post(`/blocks/${blockId}/assign`, { engineerId });
      showToast('Assignment secured');
      setAssignForm(p => ({ ...p, [blockId]: '' }));
      fetchData();
    } catch (error) {
      showToast(error?.response?.data?.error || error.message, 'error');
    }
  };

  const handleApprove = async (blockId) => {
    try {
      await api.post(`/blocks/${blockId}/approve`, { comment: 'Approved by manager' });
      showToast('Block finalized');
      fetchData();
    } catch (error) {
      showToast(error?.response?.data?.error || error.message, 'error');
    }
  };

  const handleReject = async () => {
    if (!rejectingBlock || !rejectComment.trim()) return;
    try {
      await api.post(`/blocks/${rejectingBlock}/reject`, { comment: rejectComment });
      showToast('Block returned to pipeline');
      setRejectingBlock(null);
      setRejectComment('');
      fetchData();
    } catch (error) {
      showToast(error?.response?.data?.error || error.message, 'error');
    }
  };

  const statCards = [
    { label: 'Total Executing', value: stats.totalBlocks, icon: <Layers className="w-8 h-8 opacity-75" />, color: 'from-slate-700 to-slate-900 border-slate-700' },
    { label: 'Active Engineers', value: stats.activeEngineers, icon: <Users className="w-8 h-8 opacity-75" />, color: 'from-emerald-600 to-emerald-800 border-emerald-700' },
    { label: 'Pending Reviews', value: stats.pendingApprovals, icon: <Clock className="w-8 h-8 opacity-75" />, color: 'from-amber-500 to-amber-700 border-amber-600' },
    { label: 'Delayed Assets', value: stats.delayedBlocks, icon: <AlertTriangle className="w-8 h-8 opacity-75" />, color: 'from-red-500 to-red-700 border-red-600' },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-60px)] bg-slate-50">
        <div className="w-10 h-10 border-4 border-slate-300 border-t-emerald-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto p-6 space-y-8 animate-fade-in bg-slate-50 min-h-[calc(100vh-60px)]">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 text-white font-medium transform transition-all duration-300 ${toast.type === 'error' ? 'bg-red-500' : 'bg-emerald-600'}`}>
          {toast.type === 'error' ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight flex items-center gap-3">
            Enterprise Dashboard <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest border border-emerald-200">Live</span>
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Orchestrator Control Center</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((s, i) => (
          <div key={i} className={`rounded-2xl p-6 text-white bg-gradient-to-br ${s.color} border shadow-inner hover:shadow-lg hover:-translate-y-1 transition-all duration-300`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white/80 tracking-wide uppercase">{s.label}</p>
                <p className="text-4xl font-bold mt-2 tracking-tight">{s.value}</p>
              </div>
              <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm shadow-sm ring-1 ring-white/20">
                {s.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Semiconductor Workflow Overview */}
      {blocks.length > 0 && (
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700 shadow-lg">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            Workflow Pipeline Status
          </h2>
          <div className="bg-slate-950/50 rounded-xl p-6 backdrop-blur-sm">
            <WorkflowTimeline stages={workflowData} currentStage={blocks[0]?.status} />
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-6">
              {['Not Started', 'In Progress', 'DRC', 'LVS', 'Review', 'Completed'].map(stage => {
                const count = blocks.filter(b => b.status === stage).length;
                return (
                  <div key={stage} className="bg-slate-800/50 rounded-lg p-3 border border-slate-700 text-center hover:bg-slate-700/50 transition-colors">
                    <p className="text-xs font-bold text-slate-300 uppercase tracking-wider">{stage.split(' ')[0]}</p>
                    <p className="text-2xl font-bold text-cyan-400 mt-1">{count}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Analytics Charts Grid */}
      {blocks.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Workflow Distribution */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-500" />
              Workflow Distribution
            </h3>
            {workflowData.length > 0 ? <WorkflowDonut data={workflowData} /> : <EmptyState type="blocks" />}
          </div>

          {/* Complexity Breakdown */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
              Complexity Breakdown
            </h3>
            {complexityData.length > 0 ? <ComplexityPie data={complexityData} /> : <EmptyState type="blocks" />}
          </div>

          {/* Engineer Utilization */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow lg:col-span-1">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-500" />
              Engineer Utilization
            </h3>
            {utilizationData.length > 0 ? <UtilizationBar data={utilizationData} /> : <EmptyState type="tasks" />}
          </div>

          {/* Hours Analysis */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow lg:col-span-1">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-500" />
              Estimated vs Actual Hours
            </h3>
            {hoursData.length > 0 ? <HoursComparison data={hoursData} /> : <EmptyState type="activity" />}
          </div>
        </div>
      )}

      {/* Health Insights */}
      {healthInsights.length > 0 && (
        <div className="bg-gradient-to-br from-indigo-50 to-slate-50 rounded-2xl border border-indigo-200 shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-indigo-600" />
            System Health & Insights
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {healthInsights.map((insight, i) => (
              <div key={i} className="bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-indigo-100 hover:border-indigo-300 transition-colors">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${
                    insight.type === 'warning' ? 'bg-amber-100 text-amber-600' :
                    insight.type === 'alert' ? 'bg-red-100 text-red-600' :
                    insight.type === 'success' ? 'bg-emerald-100 text-emerald-600' :
                    'bg-blue-100 text-blue-600'
                  }`}>
                    {insight.type === 'warning' || insight.type === 'alert' ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{insight.title}</p>
                    <p className="text-xs text-slate-600 mt-1">{insight.message}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}


      {/* Top Panels: Create Block & Workload Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create Block Panel */}
        <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow duration-300">
          <h2 className="text-lg font-bold text-slate-800 mb-5 flex items-center gap-3 tracking-tight">
            <span className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><Plus className="w-4 h-4" /></span>
            Asset Initialization
          </h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Block Name *</label>
              <input className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all placeholder:text-slate-400" required placeholder="e.g. VCO_Core" value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Type</label>
              <input className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all placeholder:text-slate-400" placeholder="e.g. Analog, Digital" value={form.type}
                onChange={e => setForm(p => ({ ...p, type: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Description</label>
              <textarea className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all placeholder:text-slate-400 resize-none" rows={2} placeholder="Brief description…" value={form.description}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Area (µm²)</label>
                <input type="number" className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500" placeholder="0" value={form.estimatedArea}
                  onChange={e => setForm(p => ({ ...p, estimatedArea: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Tech Node</label>
                <input className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500" placeholder="e.g. 7nm" value={form.technologyNode}
                  onChange={e => setForm(p => ({ ...p, technologyNode: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Complexity *</label>
              <select className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500" value={form.complexity}
                onChange={e => setForm(p => ({ ...p, complexity: e.target.value }))}>
                <option>Simple</option>
                <option>Medium</option>
                <option>Complex</option>
                <option>Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Base Hours Override</label>
              <input type="number" className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500" placeholder="Auto-calculated" value={form.baseHours}
                onChange={e => setForm(p => ({ ...p, baseHours: e.target.value }))} />
            </div>
            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg px-4 py-2.5 mt-4 transition-colors shadow flex items-center justify-center gap-2">
              <Plus className="w-4 h-4" /> Initialize Asset
            </button>
          </form>
        </div>

        {/* Workload Heatmap Panel */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow duration-300">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-3 tracking-tight">
              <span className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Activity className="w-4 h-4" /></span>
              Resource Capacity Heatmap
            </h2>
            <Link to="/analytics" className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 group">
              View Detailed <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          {engineers.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-100 rounded-xl bg-slate-50/50">
              <Users className="w-8 h-8 mb-2 opacity-50" />
              <p className="text-sm font-medium">No resources allocated</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {engineers.map(eng => {
                const capacity = eng.weeklyCapacity || 40;
                const pct = capacity > 0 ? Math.min((eng.currentLoad / capacity) * 100, 100) : 0;
                const riskLevel = pct >= 90 ? 'CRITICAL' : pct >= 75 ? 'HIGH' : 'SAFE';
                
                const barColors = {
                  CRITICAL: 'bg-gradient-to-r from-red-500 to-red-600',
                  HIGH: 'bg-gradient-to-r from-amber-400 to-amber-500',
                  SAFE: 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                };
                
                const bgColors = {
                  CRITICAL: 'bg-red-50/50 border-red-100',
                  HIGH: 'bg-amber-50/50 border-amber-100',
                  SAFE: 'bg-slate-50 border-slate-100'
                };

                return (
                  <div key={eng._id} className={`${bgColors[riskLevel]} border rounded-xl p-5 hover:shadow-md transition-all duration-300 relative overflow-hidden group`}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold shadow-inner border border-blue-200">
                          {eng.displayName?.[0]}
                        </div>
                        <div>
                          <span className="text-sm font-bold text-slate-800 tracking-tight">{eng.displayName}</span>
                          <p className="text-xs font-semibold text-slate-500">Resource Analyst</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded border ${
                          riskLevel === 'CRITICAL' ? 'bg-red-100 text-red-700 border-red-200' :
                          riskLevel === 'HIGH' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                          'bg-emerald-100 text-emerald-700 border-emerald-200'
                        }`}>
                          {riskLevel}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-end mb-2">
                       <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Utilization</span>
                       <span className="text-sm font-bold text-slate-800">{eng.currentLoad} / {capacity}h</span>
                    </div>
                    
                    <div className="w-full bg-slate-200/60 rounded-full h-2 overflow-hidden shadow-inner">
                      <div
                        className={`${barColors[riskLevel]} h-full rounded-full transition-all duration-700 ease-out`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-2 font-medium">{Math.round(pct)}% bounded</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Full Width Panel — Block Status Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-8 hover:shadow-md transition-shadow duration-300">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-3 tracking-tight">
            <span className="p-2 bg-amber-100 text-amber-600 rounded-lg"><Layers className="w-4 h-4" /></span>
            Active Workflow Pipeline
          </h2>
          <span className="text-xs font-bold bg-slate-200 text-slate-600 px-3 py-1 rounded-full uppercase tracking-wider">{blocks.length} Assets</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left py-3 px-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Asset Name</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Complexity</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Status</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Assigned Analyst</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-500 uppercase tracking-widest">ETA</th>
                <th className="text-right py-3 px-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {blocks.length === 0 && (
                <tr><td colSpan={6} className="text-center py-16 text-slate-400 font-medium">No assets pipeline active. Initialize to begin.</td></tr>
              )}
              {blocks.map(block => (
                <tr key={block._id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="py-4 px-5">
                    <Link to={`/blocks/${block._id}`} className="font-bold text-slate-800 hover:text-blue-600 transition-colors">{block.blockName}</Link>
                    {block.techNode && <p className="text-xs text-slate-400 font-medium mt-0.5">{block.techNode}</p>}
                  </td>
                  <td className="py-4 px-4">
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-sm border ${
                      block.complexity === 'Critical' ? 'bg-red-50 text-red-600 border-red-100' :
                      block.complexity === 'Complex' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                      block.complexity === 'Medium' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                      'bg-slate-50 text-slate-500 border-slate-200'
                    }`}>
                      {block.complexity}
                    </span>
                  </td>
                  <td className="py-4 px-4"><StatusBadge status={block.status} /></td>
                  <td className="py-4 px-4">
                    {block.assignedEngineer ? (
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shadow-inner">
                            {block.assignedEngineer.displayName?.[0]}
                        </div>
                        <span className="text-slate-600 font-semibold">{block.assignedEngineer.displayName}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <select
                          className="text-xs font-medium border border-slate-200 rounded-lg px-3 py-1.5 bg-slate-50 focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all text-slate-700"
                          value={assignForm[block._id] || ''}
                          onChange={e => setAssignForm(p => ({ ...p, [block._id]: e.target.value }))}
                        >
                          <option value="">Select Resource...</option>
                          {engineers.map(eng => {
                             const capacity = eng.weeklyCapacity || 40;
                             return <option key={eng._id} value={eng._id}>{eng.displayName} ({eng.currentLoad}/{capacity}h)</option>;
                          })}
                        </select>
                        <button
                          onClick={() => handleAssign(block._id)}
                          disabled={!assignForm[block._id]}
                          className="text-xs bg-slate-800 text-white px-3 py-1.5 rounded-lg hover:bg-slate-900 disabled:opacity-40 transition-colors shadow-sm font-semibold tracking-wide uppercase"
                        >
                          Go
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-4 font-semibold text-slate-700">{block.estimatedHours}h</td>
                  <td className="py-4 px-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {block.status === 'Review' && (
                        <div className="flex gap-2">
                          <button onClick={() => handleApprove(block._id)}
                            className="text-xs bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-emerald-600 hover:text-white px-3 py-1.5 rounded-lg font-bold transition-all shadow-sm">
                            Approve
                          </button>
                          <button onClick={() => setRejectingBlock(block._id)}
                            className="text-xs bg-red-50 text-red-600 border border-red-200 hover:bg-red-600 hover:text-white px-3 py-1.5 rounded-lg font-bold transition-all shadow-sm">
                            Reject
                          </button>
                        </div>
                      )}
                      <button onClick={() => setWhatIfBlock(block)}
                        className="text-xs text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-100 px-3 py-1.5 rounded-lg font-bold transition-all ml-1 whitespace-nowrap"
                        title="What-If Simulation">
                        What-If?
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {rejectingBlock && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-slide-up border border-slate-200">
            <h3 className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2 tracking-tight">
              <AlertTriangle className="w-5 h-5 text-red-500" /> Confirm Rejection
            </h3>
            <p className="text-sm text-slate-500 mb-5 font-medium">Please provide a valid reason for returning this asset.</p>
            <textarea
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all placeholder:text-slate-400 min-h-[100px] resize-none mb-5"
              placeholder="e.g. DRC boundaries violated in top section..."
              value={rejectComment}
              onChange={e => setRejectComment(e.target.value)}
              autoFocus
            />
            <div className="flex justify-end gap-3 mt-4">
              <button onClick={() => { setRejectingBlock(null); setRejectComment(''); }}
                className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors border border-transparent">
                Cancel
              </button>
              <button onClick={handleReject} disabled={!rejectComment.trim()}
                className="px-5 py-2.5 text-sm font-bold bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors shadow-sm disabled:opacity-50">
                Reject Asset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* What-If Modal */}
      {whatIfBlock && <WhatIfModal block={whatIfBlock} onClose={() => setWhatIfBlock(null)} />}
    </div>
  );
}
