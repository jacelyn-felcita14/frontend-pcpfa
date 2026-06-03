import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Companies from './pages/Companies';
import Drives from './pages/Drives';
import Applications from './pages/Applications';
import Interviews from './pages/Interviews';
import Profile from './pages/Profile';
import { useAuth } from './context/AuthContext';

const AppLayout = ({ children }) => (
  <div className="app-layout">
    <Sidebar />
    <main className="main-content">{children}</main>
  </div>
);

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <AppLayout><Dashboard /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/students" element={
        <ProtectedRoute roles={['admin', 'placement_officer']}>
          <AppLayout><Students /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/companies" element={
        <ProtectedRoute>
          <AppLayout><Companies /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/drives" element={
        <ProtectedRoute>
          <AppLayout><Drives /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/applications" element={
        <ProtectedRoute>
          <AppLayout><Applications /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/interviews" element={
        <ProtectedRoute roles={['admin', 'placement_officer']}>
          <AppLayout><Interviews /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <AppLayout><Profile /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
