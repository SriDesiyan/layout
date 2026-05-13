import { Layers, AlertCircle, Clock, Zap } from 'lucide-react';

export default function EmptyState({ type = 'default', title, description }) {
  const emptyStates = {
    blocks: {
      icon: <Layers className="w-12 h-12 text-slate-300" />,
      title: 'No Active Layouts',
      description: 'Create your first block or wait for assignments'
    },
    tasks: {
      icon: <Zap className="w-12 h-12 text-slate-300" />,
      title: 'No Tasks Assigned',
      description: 'Your task queue is empty - ready for new work'
    },
    activity: {
      icon: <Clock className="w-12 h-12 text-slate-300" />,
      title: 'No Activity Yet',
      description: 'Activity records will appear here as work progresses'
    },
    notifications: {
      icon: <AlertCircle className="w-12 h-12 text-slate-300" />,
      title: 'No Notifications',
      description: 'You\'re all caught up!'
    }
  };

  const state = emptyStates[type] || emptyStates.default;
  const displayTitle = title || state.title;
  const displayDescription = description || state.description;

  return (
    <div className="h-64 flex flex-col items-center justify-center text-center p-6 bg-gradient-to-b from-slate-50 to-white rounded-xl border-2 border-dashed border-slate-200">
      <div className="mb-4 p-4 bg-slate-50 rounded-full">
        {state.icon}
      </div>
      <h3 className="text-lg font-semibold text-slate-700 mb-2">{displayTitle}</h3>
      <p className="text-sm text-slate-500 max-w-xs">{displayDescription}</p>
    </div>
  );
}
