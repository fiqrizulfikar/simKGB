import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';

import Layout from './components/layout/Layout';

// Pages
import Dashboard from './pages/Dashboard';
import EmployeeManagement from './pages/admin/EmployeeManagement';
import EmployeeProfile from './pages/pegawai/EmployeeProfile';
import JabatanManagement from './pages/admin/JabatanManagement';
import UnitManagement from './pages/admin/UnitManagement';

import Reports from './pages/admin/Reports';
import KenaikanJabatanGaji from './pages/admin/KenaikanJabatanGaji';
import MyPromotionHistory from './pages/pegawai/MyPromotionHistory';
import EmployeeDetail from './pages/admin/EmployeeDetail';

const ProtectedLayout: React.FC = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
};

const App: React.FC = () => {
  // Detect basename for subdirectory deployment (e.g. /SIMPEG/backend/public)
  const basename = window.location.pathname.includes('/SIMPEG/backend/public')
    ? '/SIMPEG/backend/public'
    : '';

  return (
    <AuthProvider>
      <Router basename={basename}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />


          {/* Protected Routes */}
          <Route element={<ProtectedLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/employees" element={<EmployeeManagement />} />
            <Route path="/employees/:id" element={<EmployeeDetail />} />
            <Route path="/jabatans" element={<JabatanManagement />} />
            <Route path="/units" element={<UnitManagement />} />

            <Route path="/promotions" element={<KenaikanJabatanGaji />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/profile" element={<EmployeeProfile />} />
            <Route path="/my-promotions" element={<MyPromotionHistory />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
