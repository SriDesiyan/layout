import { createContext, useEffect, useState } from 'react';
import api from '../services/http';
import { bootstrapStore, clearStore } from '../data/mockStore';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadSession = async () => {
      try {
        const response = await fetch(`${api.defaults.baseURL}/auth/session`, { credentials: 'include' });
        if (!mounted) return;

        const data = await response.json();
        const currentUser = data?.user ? { ...data.user, capacity: data.user.weeklyCapacity ?? 40 } : null;
        setUser(currentUser);
        if (currentUser) {
          await bootstrapStore(currentUser.role);
        } else {
          clearStore();
        }
      } catch {
        if (mounted) {
          setUser(null);
          clearStore();
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadSession();

    return () => {
      mounted = false;
    };
  }, []);

  const login = (role) => {
    const selectedRole = role === 'Manager' ? 'Manager' : 'Engineer';
    const serverBase = api.defaults.baseURL.replace('/api', '');
    const endpoint = 'google';
    window.location.href = `${serverBase}/api/auth/${endpoint}?role=${selectedRole}`;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
      clearStore();
      window.location.href = '/login';
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
