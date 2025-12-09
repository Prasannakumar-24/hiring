import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { ResumeAnalyzer } from './pages/ResumeAnalyzer';
import { InterviewBot } from './pages/InterviewBot';
import { AdminAnalytics } from './pages/AdminAnalytics';
import { CandidateReport } from './pages/CandidateReport';
import { CandidateDeepDive } from './pages/CandidateDeepDive';
import { Settings } from './pages/Settings';
import { DevOpsConsole } from './pages/DevOpsConsole';
import { Login } from './pages/Login';
import { CandidatePortal } from './pages/CandidatePortal';
import { JobBoard } from './pages/JobBoard';
import { CandidateResumeScorer } from './pages/CandidateResumeScorer';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';

// Protected Route Wrapper
const ProtectedRoute = ({ children, allowedRoles }: { children?: React.ReactNode, allowedRoles?: string[] }) => {
  const { isAuthenticated, user } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // Redirect users to portal if they try to access admin pages
    if (user.role === 'user') {
      return <Navigate to="/jobs" replace />; // Default to Job Board for users
    }
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export default function App() {
  const [apiKey, setApiKey] = useState<string>(process.env.API_KEY || '');

  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <HashRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              
              <Route path="/" element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="/dashboard" replace />} />
                
                {/* Admin Only Routes */}
                <Route path="dashboard" element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <Dashboard />
                  </ProtectedRoute>
                } />
                <Route path="resume-analyzer" element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <ResumeAnalyzer apiKey={apiKey} />
                  </ProtectedRoute>
                } />
                <Route path="deep-dive" element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <CandidateDeepDive apiKey={apiKey} />
                  </ProtectedRoute>
                } />
                <Route path="interview" element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <InterviewBot apiKey={apiKey} />
                  </ProtectedRoute>
                } />
                <Route path="reports" element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <CandidateReport apiKey={apiKey} />
                  </ProtectedRoute>
                } />
                <Route path="analytics" element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminAnalytics />
                  </ProtectedRoute>
                } />
                <Route path="ops" element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <DevOpsConsole />
                  </ProtectedRoute>
                } />

                {/* User Only Route */}
                <Route path="jobs" element={
                  <ProtectedRoute allowedRoles={['user']}>
                    <JobBoard />
                  </ProtectedRoute>
                } />
                <Route path="portal" element={
                  <ProtectedRoute allowedRoles={['user']}>
                    <CandidatePortal apiKey={apiKey} />
                  </ProtectedRoute>
                } />
                <Route path="my-resume" element={
                  <ProtectedRoute allowedRoles={['user']}>
                    <CandidateResumeScorer apiKey={apiKey} />
                  </ProtectedRoute>
                } />
                
                {/* Settings available to all */}
                <Route path="settings" element={<Settings apiKey={apiKey} setApiKey={setApiKey} />} />
              </Route>
            </Routes>
          </HashRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}