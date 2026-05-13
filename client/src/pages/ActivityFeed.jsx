import { useState, useEffect } from 'react';
import api from '../services/http';
import { useSocket } from '../contexts/useSocket';
import { Activity, GitCommit, UserCheck, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import { formatDistanceToNow, format, isToday, isYesterday, startOfWeek, isAfter } from 'date-fns';
import EmptyState from '../components/EmptyState';

export default function ActivityFeed() {
  const socket = useSocket();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchActivities = async () => {
    try {
      const res = await api.get('/activities');
      setActivities(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
    if (socket) {
      socket.on('activity_logged', fetchActivities);
      return () => socket.off('activity_logged', fetchActivities);
    }
  }, [socket]);

  const getIcon = (action) => {
    switch(action?.toLowerCase()) {
      case 'assigned':
        return <UserCheck className="w-5 h-5 text-blue-500" />;
      case 'started':
        return <GitCommit className="w-5 h-5 text-emerald-500" />;
      case 'advanced':
        return <Activity className="w-5 h-5 text-amber-500" />;
      case 'approved':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-slate-500" />;
    }
  };

  const getActionColor = (action) => {
    switch(action?.toLowerCase()) {
      case 'assigned':
        return 'bg-blue-50 border-blue-200';
      case 'started':
        return 'bg-emerald-50 border-emerald-200';
      case 'advanced':
        return 'bg-amber-50 border-amber-200';
      case 'approved':
        return 'bg-green-50 border-green-200';
      default:
        return 'bg-slate-50 border-slate-200';
    }
  };

  const getActionLabel = (action) => {
    switch(action?.toLowerCase()) {
      case 'assigned':
        return 'Assignment';
      case 'started':
        return 'Started Work';
      case 'advanced':
        return 'Advanced Stage';
      case 'approved':
        return 'Approved';
      default:
        return action || 'Activity';
    }
  };

  // Group activities by date
  const groupedActivities = activities.reduce((acc, activity) => {
    const date = new Date(activity.timestamp || activity.createdAt);
    let groupKey;
    
    if (isToday(date)) {
      groupKey = 'Today';
    } else if (isYesterday(date)) {
      groupKey = 'Yesterday';
    } else if (isAfter(date, startOfWeek(new Date()))) {
      groupKey = 'This Week';
    } else {
      groupKey = format(date, 'MMMM d, yyyy');
    }
    
    if (!acc[groupKey]) {
      acc[groupKey] = [];
    }
    acc[groupKey].push({ ...activity, displayDate: date });
    return acc;
  }, {});

  // Sort group order
  const groupOrder = ['Today', 'Yesterday', 'This Week'];
  const sortedGroups = Object.keys(groupedActivities).sort((a, b) => {
    const aIndex = groupOrder.indexOf(a);
    const bIndex = groupOrder.indexOf(b);
    if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
    if (aIndex !== -1) return -1;
    if (bIndex !== -1) return 1;
    return new Date(b) - new Date(a);
  });

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-slate-300 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (activities.length === 0) {
    return <EmptyState type="activity" />;
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
            <Activity className="w-10 h-10 text-indigo-600" />
            Activity Timeline
          </h1>
          <p className="text-slate-600 mt-2 font-medium">Immutable chronological system record</p>
        </div>

        <div className="space-y-8">
          {sortedGroups.map((groupKey) => (
            <div key={groupKey}>
              {/* Sticky date header */}
              <div className="sticky top-8 z-20 mb-6">
                <div className="flex items-center gap-4">
                  <h2 className="text-lg font-bold text-slate-800">{groupKey}</h2>
                  <div className="flex-1 h-px bg-gradient-to-r from-slate-200 to-transparent" />
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {groupedActivities[groupKey].length} events
                  </span>
                </div>
              </div>

              {/* Activities in this group */}
              <div className="space-y-4">
                {groupedActivities[groupKey].map((activity, idx) => (
                  <div
                    key={activity._id || idx}
                    className={`group relative border rounded-xl p-6 transition-all duration-200 hover:shadow-md ${getActionColor(activity.action)}`}
                  >
                    {/* Timeline connector line */}
                    {idx < groupedActivities[groupKey].length - 1 && (
                      <div className="absolute left-8 top-16 w-0.5 h-12 bg-gradient-to-b from-slate-300 to-transparent" />
                    )}

                    {/* Timeline dot */}
                    <div className="absolute -left-4 top-8 w-8 h-8 bg-white border-2 border-slate-300 rounded-full flex items-center justify-center group-hover:border-indigo-500 transition-colors">
                      <div className="w-3 h-3 bg-slate-300 rounded-full group-hover:bg-indigo-500 transition-colors" />
                    </div>

                    {/* Content */}
                    <div className="pl-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-lg">
                            {getIcon(activity.action)}
                          </div>
                          <div>
                            <h3 className="font-semibold text-slate-900">
                              {getActionLabel(activity.action)}
                            </h3>
                            {activity.description && (
                              <p className="text-sm text-slate-600 mt-1">{activity.description}</p>
                            )}
                          </div>
                        </div>
                        <span className="text-xs font-mono text-slate-500">
                          {format(activity.displayDate, 'HH:mm:ss')}
                        </span>
                      </div>

                      {/* State transition */}
                      {(activity.previousState || activity.newState) && (
                        <div className="flex items-center gap-2 text-sm mt-3 px-3 py-2 bg-white/50 rounded-lg">
                          <span className="text-slate-600 font-medium">
                            {activity.previousState || 'N/A'}
                          </span>
                          <Activity className="w-4 h-4 text-slate-400" />
                          <span className="text-slate-600 font-medium">
                            {activity.newState || 'N/A'}
                          </span>
                        </div>
                      )}

                      {/* Metadata */}
                      <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-slate-200">
                        {activity.actor && (
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            <div className="w-5 h-5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white text-[10px] font-bold">
                              {activity.actor.displayName?.[0]?.toUpperCase() || 'A'}
                            </div>
                            {activity.actor.displayName}
                          </div>
                        )}
                        {activity.blockName && (
                          <div className="flex items-center gap-1.5 text-xs bg-slate-100 text-slate-700 px-2.5 py-1.5 rounded-md font-mono">
                            <GitCommit className="w-3.5 h-3.5" />
                            {activity.blockName}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}