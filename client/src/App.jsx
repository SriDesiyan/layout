import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/useAuth';
import { SocketProvider } from './contexts/SocketContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import ManagerDashboard from './pages/ManagerDashboard';
import EngineerPortal from './pages/EngineerPortal';
import Analytics from './pages/Analytics';
import BlockDetail from './pages/BlockDetail';
import Notifications from './pages/Notifications';
import ActivityFeed from './pages/ActivityFeed';
import Settings from './pages/Settings';
import KanbanBoard from './pages/KanbanBoard';

function ProtectedRoute({ children, requiredRole }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-cool-gray flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" />;
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={user.role === 'Manager' ? '/dashboard' : '/portal'} />;
  }

  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-60px)]">
        {children}
      </main>
    </>
  );
}

function AppRoutes() {
  const { user, loading } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={
        <ProtectedRoute requiredRole="Manager"><ManagerDashboard /></ProtectedRoute>
      } />
      <Route path="/kanban" element={
        <ProtectedRoute><KanbanBoard /></ProtectedRoute>
      } />
      <Route path="/portal" element={
        <ProtectedRoute requiredRole="Engineer"><EngineerPortal /></ProtectedRoute>
      } />
      <Route path="/analytics" element={
        <ProtectedRoute requiredRole="Manager"><Analytics /></ProtectedRoute>
      } />
      <Route path="/blocks/:id" element={
        <ProtectedRoute><BlockDetail /></ProtectedRoute>
      } />
      <Route path="/notifications" element={
        <ProtectedRoute><Notifications /></ProtectedRoute>
      } />
      <Route path="/activity" element={
        <ProtectedRoute requiredRole="Engineer"><ActivityFeed /></ProtectedRoute>
      } />
      <Route path="/settings" element={
        <ProtectedRoute requiredRole="Manager"><Settings /></ProtectedRoute>
      } />
      <Route path="*" element={
        loading ? (
          <div className="min-h-screen bg-cool-gray flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : user ? (
          <Navigate to={user.role === 'Manager' ? '/dashboard' : '/portal'} />
        ) : (
          <Navigate to="/login" />
        )
      } />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <AppRoutes />
      </SocketProvider>
    </AuthProvider>
  );
}
