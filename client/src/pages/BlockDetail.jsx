import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { subscribe, getBlockById, getHistoryForBlock, STATUS_ORDER } from '../data/mockStore';
import StatusBadge from '../components/StatusBadge';

export default function BlockDetail() {
  const { id } = useParams();
  const [block, setBlock] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const fetchData = () => {
      setBlock(getBlockById(id));
      setHistory(getHistoryForBlock(id));
    };
    fetchData();
    return subscribe(fetchData);
  }, [id]);

  if (!block) return <div className="p-6 text-gray-500">Block not found.</div>;

  const complexity_color = {
    Simple: 'bg-gray-50 text-gray-600 border-gray-200',
    Medium: 'bg-blue-50 text-blue-600 border-blue-200',
    Complex: 'bg-amber-50 text-amber-600 border-amber-200',
    Critical: 'bg-red-50 text-red-600 border-red-200',
  };

  // Timeline
  const timelineSteps = STATUS_ORDER.map(s => {
    const tsMap = { 'In Progress': 'startedAt', 'DRC': 'drcAt', 'LVS': 'lvsAt', 'Review': 'reviewAt', 'Completed': 'completedAt' };
    const ts = tsMap[s] ? block.timestamps?.[tsMap[s]] : null;
    const idx = STATUS_ORDER.indexOf(s);
    const currentIdx = STATUS_ORDER.indexOf(block.status);
    const isPast = idx <= currentIdx;
    const isCurrent = idx === currentIdx;
    return { status: s, timestamp: ts, isPast, isCurrent };
  });

  return (
    <div className="max-w-[1000px] mx-auto p-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <button onClick={() => window.history.back()} className="hover:text-emerald-600 transition-colors">Back</button>
        <span>/</span>
        <span className="text-slate-dark font-medium">{block.name}</span>
      </div>

      {/* Header Card */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-slate-dark">{block.name}</h1>
              <StatusBadge status={block.status} />
            </div>
            {block.description && <p className="text-gray-500 max-w-lg">{block.description}</p>}
          </div>
          <div className={`px-4 py-2 rounded-xl border text-sm font-semibold ${complexity_color[block.complexity]}`}>
            {block.complexity} Complexity
          </div>
        </div>

        {/* Meta grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          <div className="bg-gray-50 rounded-xl p-3.5">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Type</p>
            <p className="font-semibold text-slate-dark mt-0.5">{block.type || '—'}</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3.5">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Tech Node</p>
            <p className="font-semibold text-slate-dark mt-0.5">{block.technologyNode || '—'}</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3.5">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Area</p>
            <p className="font-semibold text-slate-dark mt-0.5">{block.estimatedArea ? `${block.estimatedArea.toLocaleString()} µm²` : '—'}</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3.5">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Assigned To</p>
            <p className="font-semibold text-slate-dark mt-0.5">{block.assignedTo?.displayName || 'Unassigned'}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Hours Card */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-slate-dark mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            Effort Tracking
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-500">Estimated</span>
                <span className="font-bold text-slate-dark">{block.estimatedHours}h</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div className="bg-blue-500 h-3 rounded-full" style={{ width: '100%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-500">Actual</span>
                <span className="font-bold text-slate-dark">{block.actualHours || 0}h</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${
                    block.actualHours > block.estimatedHours ? 'bg-red-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min((block.actualHours || 0) / block.estimatedHours * 100, 100)}%` }}
                />
              </div>
            </div>
            {block.actualHours > 0 && (
              <div className={`text-center py-2 px-3 rounded-lg text-sm font-medium ${
                block.actualHours <= block.estimatedHours
                  ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
              }`}>
                {block.actualHours <= block.estimatedHours
                  ? `${Math.round((1 - block.actualHours / block.estimatedHours) * 100)}% under estimate`
                  : `${Math.round((block.actualHours / block.estimatedHours - 1) * 100)}% over estimate`
                }
              </div>
            )}
          </div>
        </div>

        {/* Pipeline Timeline */}
        <div className="lg:col-span-2 card p-6">
          <h3 className="text-base font-bold text-slate-dark mb-5 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Pipeline Timeline
          </h3>
          <div className="relative">
            {timelineSteps.map((step, i) => (
              <div key={step.status} className="flex items-start gap-4 mb-6 last:mb-0">
                {/* Connector */}
                <div className="flex flex-col items-center">
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 transition-colors ${
                    step.isCurrent ? 'border-emerald-500 bg-emerald-500' :
                    step.isPast ? 'border-emerald-500 bg-emerald-100' :
                    'border-gray-300 bg-white'
                  }`}>
                    {step.isPast && !step.isCurrent && (
                      <svg className="w-full h-full text-emerald-600 p-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  {i < timelineSteps.length - 1 && (
                    <div className={`w-0.5 h-8 ${step.isPast ? 'bg-emerald-300' : 'bg-gray-200'}`} />
                  )}
                </div>
                {/* Content */}
                <div className={`flex-1 -mt-0.5 ${step.isCurrent ? '' : 'opacity-75'}`}>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-semibold ${step.isCurrent ? 'text-emerald-600' : step.isPast ? 'text-slate-dark' : 'text-gray-400'}`}>
                      {step.status}
                    </span>
                    {step.isCurrent && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold">Current</span>}
                  </div>
                  {step.timestamp && (
                    <p className="text-xs text-gray-400 mt-0.5">{new Date(step.timestamp).toLocaleString()}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Rejection Comment */}
      {block.rejectionComment && (
        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-5 mt-6">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
              <svg className="w-4 h-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-red-800 text-sm">Rejection Comment</p>
              <p className="text-sm text-red-600 mt-0.5">{block.rejectionComment}</p>
            </div>
          </div>
        </div>
      )}

      {/* Assignment History */}
      {history.length > 0 && (
        <div className="card p-6 mt-6">
          <h3 className="text-base font-bold text-slate-dark mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-gray-400" />
            Assignment History
          </h3>
          <div className="space-y-3">
            {history.map((h, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <div className="w-2 h-2 rounded-full bg-gray-300 flex-shrink-0" />
                <span className="text-gray-600">
                  <span className="font-medium text-slate-dark">{h.assignedByName}</span> assigned to{' '}
                  <span className="font-medium text-slate-dark">{h.assignedToName}</span>
                </span>
                <span className="text-gray-400 ml-auto text-xs">{new Date(h.date).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
