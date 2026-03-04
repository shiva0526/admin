import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';

// Super Admin imports
import { SuperAdminAuthProvider, useSuperAdminAuth } from './contexts/SuperAdminAuthContext';
import { ToastProvider } from './components/Toast';
import Login from './pages/Login';
import SuperAdminLayout from './pages/super-admin/SuperAdminLayout';
import DashboardOverview from './pages/super-admin/DashboardOverview';
import ManageAdmins from './pages/super-admin/ManageAdmins';
import ActivityLogs from './pages/super-admin/ActivityLogs';
import PermissionsManager from './pages/super-admin/PermissionsManager';

// Protected route wrapper for super admin
function SuperAdminProtected({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useSuperAdminAuth();

  if (isLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#0f172a',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#94a3b8',
        fontFamily: 'Inter, sans-serif',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 32, height: 32,
            border: '3px solid rgba(34, 197, 94, 0.2)',
            borderTopColor: '#22c55e',
            borderRadius: '50%',
            animation: 'sa-spin 0.6s linear infinite',
            margin: '0 auto 16px',
          }} />
          Loading...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

// Protected route wrapper for regular admin (simplified check for now, relies on backend cookie)
// In a full implementation, you'd want an AdminAuthContext similar to SuperAdminAuthContext.
// For now, if they hit this route without auth, the backend API calls will fail and they should be redirected to /.
function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Header title="Admin Dashboard" onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
        <main style={{ flex: 1, overflowY: 'auto' }}>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/users" element={<div style={{ padding: '2rem' }}><h2>Users Management (Coming Soon)</h2></div>} />
            <Route path="/contacts" element={<div style={{ padding: '2rem' }}><h2>Contacts (Coming Soon)</h2></div>} />
            <Route path="/analytics" element={<div style={{ padding: '2rem' }}><h2>Analytics (Coming Soon)</h2></div>} />
            <Route path="/settings" element={<div style={{ padding: '2rem' }}><h2>Settings (Coming Soon)</h2></div>} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <SuperAdminAuthProvider>
        <ToastProvider>
          <Routes>
            {/* ===== Unified Login Route ===== */}
            <Route path="/" element={<Login />} />

            {/* Legacy URLs redirect to root */}
            <Route path="/super-admin" element={<Navigate to="/" replace />} />
            <Route path="/login" element={<Navigate to="/" replace />} />

            {/* ===== Super Admin Protected Routes ===== */}
            <Route
              path="/super-admin/*"
              element={
                <SuperAdminProtected>
                  <SuperAdminLayout />
                </SuperAdminProtected>
              }
            >
              <Route path="dashboard" element={<DashboardOverview />} />
              <Route path="manage-admins" element={<ManageAdmins />} />
              <Route path="activity-logs" element={<ActivityLogs />} />
              <Route path="permissions" element={<PermissionsManager />} />
            </Route>

            {/* ===== Existing Admin Routes ===== */}
            <Route path="/*" element={<AdminLayout />} />
          </Routes>
        </ToastProvider>
      </SuperAdminAuthProvider>
    </Router>
  );
}

export default App;
