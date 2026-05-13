import { createContext, useEffect, useState } from 'react';
import { createSocket } from '../services/socket';
import { refreshStore } from '../data/mockStore';
import { useAuth } from './useAuth';

export const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!user?._id) {
      if (socket) socket.disconnect();
      setSocket(null);
      return undefined;
    }

    const nextSocket = createSocket();
    setSocket(nextSocket);

    nextSocket.on('connect', () => {
      if (user?._id) {
        nextSocket.emit('join_user_room', user._id);
      }
    });

    const refresh = () => refreshStore(user?.role).catch(() => undefined);
    ['block_created', 'block_updated', 'assignment_changed', 'status_changed', 'review_submitted', 'block_approved', 'block_rejected', 'notification_created', 'activity_logged'].forEach((eventName) => {
      nextSocket.on(eventName, refresh);
    });

    nextSocket.connect();

    return () => {
      nextSocket.disconnect();
    };
  }, [user]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
}
