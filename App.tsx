import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, DataProvider, useAuth } from './contexts';
import { MainLayout, SuperAdminLayout } from './components/Layout';
import LoginPage from './pages/Login';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import PatientDetail from './pages/PatientDetail';
import CalendarPage from './pages/Calendar';
import Finance from './pages/Finance';
import Settings from './pages/Settings';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import ClinicManagementPage from './pages/ClinicManagementPage';
import DoctorsPage from './pages/Doctors';
import SuperAdminFinance from './pages/SuperAdminFinance';
import Messages from './pages/Messages';

const ProtectedRoute: React.FC<{ role: 'clinic' | 'superadmin' }> = ({ role }) => {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role === 'superadmin' && user?.role !== 'superadmin') {
    return <Navigate to="/dashboard" replace />;
  }
  
  if (role === 'clinic' && user?.role === 'superadmin') {
    return <Navigate to="/superadmin/dashboard" replace />;
  }

  return role === 'superadmin' ? <SuperAdminLayout /> : <MainLayout />;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <DataProvider>
          <HashRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />

              {/* Clinic Routes */}
              <Route path="/" element={<ProtectedRoute role="clinic" />}>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="patients" element={<Patients />} />
                <Route path="patients/:id" element={<PatientDetail />} />
                <Route path="calendar" element={<CalendarPage />} />
                <Route path="finance" element={<Finance />} />
                <Route path="messages" element={<Messages />} />
                <Route path="settings" element={<Settings />} />
                <Route path="doctors" element={<DoctorsPage />} />
              </Route>

              {/* Super Admin Routes */}
              <Route path="/superadmin" element={<ProtectedRoute role="superadmin" />}>
                  <Route index element={<Navigate to="/superadmin/dashboard" replace />} />
                  <Route path="dashboard" element={<SuperAdminDashboard />} />
                  <Route path="clinic/:id" element={<ClinicManagementPage />} />
                  <Route path="finance" element={<SuperAdminFinance />} />
              </Route>
              
              <Route path="*" element={<div>404 Not Found</div>} />
            </Routes>
          </HashRouter>
      </DataProvider>
    </AuthProvider>
  );
};

export default App;