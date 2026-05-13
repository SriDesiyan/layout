import { useAuth } from '../contexts/useAuth';

export default function Settings() {
  const { user } = useAuth();

  if (!user) return null;

  const roleColor = user.role === 'Manager' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700';
  const capPct = user.capacity > 0 ? Math.min((user.currentLoad / user.capacity) * 100, 100) : 0;

  return (
    <div className="max-w-[800px] mx-auto p-6 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-dark">Settings & Profile</h1>
        <p className="text-gray-400 mt-0.5">Account and workspace settings</p>
      </div>

      {/* Profile Card */}
      <div className="card p-6 mb-6">
        <h3 className="text-base font-bold text-slate-dark mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          Profile
        </h3>
        <div className="flex items-start gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-dark to-slate-600 text-white flex items-center justify-center text-2xl font-bold shadow-lg">
            {user.displayName?.[0]}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-slate-dark">{user.displayName}</h2>
            <p className="text-gray-400 text-sm">{user.email}</p>
            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${roleColor}`}>
              {user.role}
            </span>
          </div>
        </div>
      </div>

      {/* Capacity Info */}
      <div className="card p-6 mb-6">
        <h3 className="text-base font-bold text-slate-dark mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          Capacity
        </h3>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Weekly Capacity</p>
            <p className="text-2xl font-bold text-slate-dark mt-1">{user.capacity}h</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Current Load</p>
            <p className="text-2xl font-bold text-slate-dark mt-1">{user.currentLoad}h</p>
          </div>
        </div>
        <div>
          <div className="flex justify-between text-sm mb-1.5">
            <span className="text-gray-500">Utilization</span>
            <span className="font-semibold text-slate-dark">{Math.round(capPct)}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                capPct >= 90 ? 'bg-red-500' : capPct >= 70 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${capPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* App Info */}
      <div className="card p-6">
        <h3 className="text-base font-bold text-slate-dark mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500" />
          About LayoutSync
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between text-sm border-b border-gray-50 pb-2">
            <span className="text-gray-500">Version</span>
            <span className="font-medium text-slate-dark">1.0.0</span>
          </div>
          <div className="flex justify-between text-sm border-b border-gray-50 pb-2">
            <span className="text-gray-500">Stack</span>
            <span className="font-medium text-slate-dark">MERN + Socket.io</span>
          </div>
          <div className="flex justify-between text-sm border-b border-gray-50 pb-2">
            <span className="text-gray-500">Mode</span>
            <span className="font-medium text-emerald-600">Demo</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Real-time</span>
            <span className="font-medium text-emerald-600">Enabled</span>
          </div>
        </div>
      </div>
    </div>
  );
}
