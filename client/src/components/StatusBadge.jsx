export default function StatusBadge({ status }) {
  const config = {
    'Not Started': 'bg-gray-100 text-gray-500 border-gray-200',
    'In Progress': 'bg-amber-50 text-amber-600 border-amber-200',
    'DRC': 'bg-amber-100 text-amber-700 border-amber-300',
    'LVS': 'bg-blue-50 text-blue-600 border-blue-200',
    'Review': 'bg-emerald-50 text-emerald-600 border-emerald-200',
    'Completed': 'bg-emerald-100 text-emerald-700 border-emerald-300',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${config[status] || 'bg-gray-100 text-gray-500 border-gray-200'}`}>
      {status === 'In Progress' && (
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5 animate-pulse-soft" />
      )}
      {status === 'Review' && (
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse-soft" />
      )}
      {status}
    </span>
  );
}
