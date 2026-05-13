import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/useAuth';
import { useSocket } from '../contexts/useSocket';
import api from '../services/http';
import { Bell, Settings, LogOut, Hexagon } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const socket = useSocket();
  const [notifs, setNotifs] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);

  useEffect(() => {
    if (!user) return;
    
    const fetchNotifications = async () => {
      try {
        const res = await api.get('/notifications');
        setNotifs(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    
    fetchNotifications();
    
    if (socket) {
      socket.on('notification_received', fetchNotifications);
      return () => socket.off('notification_received', fetchNotifications);
    }
  }, [user, socket]);

  const unreadCount = notifs.filter(n => !n.read).length;
  const recentNotifs = notifs.slice(0, 5);

  const isActive = (path) => location.pathname === path;

  const navLinks = user?.role === 'Manager' ? [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/kanban', label: 'Kanban' },
    { path: '/analytics', label: 'Analytics' },
  ] : [
    { path: '/portal', label: 'My Blocks' },
    { path: '/kanban', label: 'Kanban' },
    { path: '/activity', label: 'Activity' },
  ];

  return (
    <nav className="bg-slate-900 border-b border-white/10 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-[1600px] mx-auto px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-6">
          <Link to={user?.role === 'Manager' ? '/dashboard' : '/portal'} className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-indigo-500/20 transition-all border border-white/10">
              <Hexagon className="w-6 h-6 text-white absolute" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">LayoutSync</h1>
              <p className="text-[10px] text-indigo-300 -mt-0.5 tracking-wider uppercase font-bold">Enterprise Ed.</p>
            </div>
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-1 ml-6 p-1 bg-white/5 rounded-xl border border-white/5">
            {navLinks.map(link => (
              <Link key={link.path} to={link.path}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  isActive(link.path)
                    ? 'bg-indigo-500 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/10'
                }`}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Right section */}
        {user && (
          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifs(!showNotifs)}
                className="relative p-2.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors border border-transparent hover:border-white/10"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute 1 top-1.5 right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center min-w-[18px] h-[18px] border-2 border-slate-900 shadow-sm animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Dropdown */}
              {showNotifs && (
                <div className="absolute right-0 top-full mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-slide-up text-slate-800">
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                    <span className="text-sm font-bold text-slate-800">Notifications</span>
                    <Link to="/notifications" onClick={() => setShowNotifs(false)} className="text-xs text-indigo-600 hover:text-indigo-700 font-bold bg-indigo-50 px-2 py-1 rounded-md transition-colors">View All</Link>
                  </div>
                  {recentNotifs.length === 0 ? (
                    <div className="p-8 text-center flex flex-col items-center">
                      <Bell className="w-8 h-8 text-slate-200 mb-2" />
                      <p className="text-sm text-slate-400 font-medium">All caught up!</p>
                    </div>
                  ) : (
                    <div className="max-h-[320px] overflow-y-auto">
                      {recentNotifs.map(n => (
                        <div key={n._id} className={`px-4 py-3 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors ${!n.read ? 'bg-indigo-50/30' : ''}`}>
                          <div className="flex gap-3 items-start">
                            <div className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${!n.read ? 'bg-indigo-500' : 'bg-slate-200'}`} />
                            <div>
                              <p className={`text-sm ${!n.read ? 'font-semibold text-slate-900' : 'font-medium text-slate-600'} line-clamp-2`}>{n.message}</p>
                              <p className="text-[10px] uppercase font-bold text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Settings */}
            {user.role === 'Manager' && (
              <Link to="/settings" className="p-2.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors border border-transparent hover:border-white/10">
                <Settings className="w-5 h-5" />
              </Link>
            )}

            <div className="h-8 w-px bg-white/10 mx-1" />

            {/* User Info */}
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-bold text-white tracking-wide">{user.displayName}</span>
                <span className={`text-[9px] px-2 py-0.5 rounded-md font-bold tracking-widest uppercase mt-0.5 ${
                  user.role === 'Manager'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                }`}>
                  {user.role}
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 border border-white/20 flex items-center justify-center text-sm font-bold shadow-inner">
                {user.displayName?.[0]}
              </div>
            </div>

            <button
              onClick={logout}
              className="text-slate-400 hover:text-white transition-colors p-2.5 hover:bg-red-500/20 hover:text-red-400 rounded-xl border border-transparent hover:border-red-500/30 group"
              title="Sign out"
            >
              <LogOut className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
