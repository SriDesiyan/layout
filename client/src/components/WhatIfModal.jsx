import { useState } from 'react';

export default function WhatIfModal({ block, engineers, onClose }) {
  const [selectedEngineerId, setSelectedEngineerId] = useState('');
  const [result, setResult] = useState(null);

  const simulate = () => {
    if (!selectedEngineerId) return;
    
    const engineer = engineers.find(e => e._id === selectedEngineerId);
    if (!engineer) return;

    const currentLoad = engineer.currentLoad;
    const capacity = engineer.weeklyCapacity || 40;
    const afterLoad = currentLoad + block.estimatedHours;
    const overloaded = afterLoad > capacity;
    
    // Very simple simulated completion shift metric
    let completionShiftDays = 0;
    if (overloaded) {
       const overage = afterLoad - capacity;
       completionShiftDays = Math.ceil(overage / 8); 
    }

    setResult({
      engineerName: engineer.displayName,
      blockName: block.blockName,
      currentLoad,
      afterLoad,
      capacity,
      overloaded,
      completionShiftDays
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-elevated max-w-lg w-full animate-slide-up border border-slate-200">
        <div className="p-6 border-b border-slate-100 bg-slate-50/80 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                <span className="text-blue-600">⚡</span> Simulation Engine
              </h2>
              <p className="text-sm font-medium text-slate-500 mt-0.5">Predict workload impact before committing</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
              <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Block info */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 shadow-inner">
            <p className="text-[10px] text-blue-600 uppercase tracking-widest font-bold mb-1">Asset for Analysis</p>
            <p className="text-xl font-bold text-slate-800 tracking-tight">{block.blockName}</p>
            <div className="flex gap-4 mt-2 text-sm text-slate-500 font-medium">
              <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded text-xs truncate max-w-[120px]">{block.complexity}</span>
              <span>•</span>
              <span className="text-slate-800 font-bold">{block.estimatedHours}h compute</span>
            </div>
          </div>

          {/* Engineer select */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">Analyze Resource Allocation</label>
            <select
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all cursor-pointer font-medium"
              value={selectedEngineerId}
              onChange={e => { setSelectedEngineerId(e.target.value); setResult(null); }}
            >
              <option value="">Select resource for simulation...</option>
              {engineers.map(eng => {
                const limit = eng.weeklyCapacity || 40;
                return (
                 <option key={eng._id} value={eng._id}>
                   {eng.displayName} — {eng.currentLoad} / {limit}h threshold
                 </option>
                );
              })}
            </select>
          </div>

          <button
            onClick={simulate}
            disabled={!selectedEngineerId}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-4 py-3 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 tracking-wide"
          >
            ⚡ Execute Simulation
          </button>

          {/* Result */}
          {result && (
            <div className={`rounded-xl p-5 border-2 animate-slide-up ${
              result.overloaded
                ? 'bg-red-50 border-red-200'
                : 'bg-emerald-50 border-emerald-200'
            }`}>
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  result.overloaded ? 'bg-red-100' : 'bg-emerald-100'
                }`}>
                  {result.overloaded ? (
                    <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                </div>
                <div>
                  <p className="font-semibold text-slate-dark">
                    If {result.engineerName} takes {result.blockName}:
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    Load: {result.currentLoad}h → {result.afterLoad}h / {result.capacity}h
                  </p>
                  {result.completionShiftDays > 0 ? (
                    <p className="text-sm font-medium mt-1 text-amber-600">
                      ⏱ Completion shifts by +{result.completionShiftDays} days
                    </p>
                  ) : (
                    <p className="text-sm font-medium mt-1 text-emerald-600">
                      ✓ Within capacity — no delays expected
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
