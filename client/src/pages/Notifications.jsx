import { useState, useEffect } from 'react';
import api from '../services/http';
import { useSocket } from '../contexts/useSocket';
import { Bell, CheckCircle2, AlertTriangle, Info, MessageSquare, Clock, Filter, Trash2 } from 'lucide-react';

export default function Notifications() {
  const socket = useSocket();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    if (socket) {
      socket.on('notification_received', fetchNotifications);
      return () => socket.off('notification_received', fetchNotifications);
    }
  }, [socket]);

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}`, { read: true });
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const getIcon = (type) => {
    switch(type) {
      case 'URGENT': return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'ASSIGNMENT': return <MessageSquare className="w-5 h-5 text-blue-500" />;
      case 'STATUS_CHANGE': return <Info className="w-5 h-5 text-indigo-500" />;
      default: return <Bell className="w-5 h-5 text-slate-500" />;
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const filteredNav = filter === 'unread' ? notifications.filter(n => !n.read) : notifications;

  if (loading) return (
    <div className="flex items-center justify-center p-12">
      <div className="w-8 h-8 border-4 border-slate-300 border-t-blue-600 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight flex items-center gap-3">
            <Bell className="w-8 h-8 text-blue-600" /> Notifications
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-sm px-2.5 py-0.5 rounded-full font-bold">
                {unreadCount} New
              </span>
            )}
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Your personal action center</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button 
              onClick={() => setFilter('all')}
              className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${filter === 'all' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              All
            </button>
            <button 
              onClick={() => setFilter('unread')}
              className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${filter === 'unread' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Unread
            </button>
          </div>
          {unreadCount > 0 && (
            <button 
              onClick={markAllRead} 
              className="flex items-center gap-2 text-sm text-emerald-600 hover:text-emerald-700 font-bold transition-colors bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-100 hover:border-emerald-200"
            >
              <CheckCircle2 className="w-4 h-4" /> Mark All Read
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="divide-y divide-slate-100">
          {filteredNav.length === 0 ? (
             <div className="p-12 text-center flex flex-col items-center">
               <Bell className="w-12 h-12 text-slate-200 mb-3" />
               <p className="text-slate-400 font-medium">You're all caught up!</p>
             </div>
          ) : filteredNav.map((n) => (
            <div 
              key={n._id} 
              className={`p-4 transition-all flex items-start gap-4 group ${!n.read ? 'bg-blue-50/30' : 'hover:bg-slate-50'}`}
            >
              <div className="p-3 bg-white border border-slate-100 rounded-full shrink-0 shadow-sm">
                {getIcon(n.type)}
              </div>
              <div className="flex-1 min-w-0 pt-1">
                <div className="flex justify-between items-start gap-4">
                  <p className={`text-sm ${!n.read ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                    {n.message}
                  </p>
                  {!n.read && (
                    <button 
                      onClick={() => markAsRead(n._id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-xs font-semibold text-blue-600 hover:text-blue-700 shrink-0"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400 font-medium mt-2">
                  <Clock className="w-3.5 h-3.5" />
                  {new Date(n.createdAt).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
