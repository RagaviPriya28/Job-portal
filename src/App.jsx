import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import LandingPage from './pages/common/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import CandidateDashboard from './pages/candidate/CandidateDashboard';
import JobSearchPage from './pages/candidate/JobSearchPage';
import CandidateJobDetailsPage from './pages/candidate/CandidateJobDetailsPage';
import CandidateApplicationsPage from './pages/candidate/CandidateApplicationsPage';
import CandidateProfilePage from './pages/candidate/CandidateProfilePage';
import EmployerDashboard from './pages/employer/EmployerDashboard';
import PostJobPage from './pages/employer/PostJobPage';
import ManageApplicationsPage from './pages/employer/ManageApplicationsPage';
import EmployerJobsPage from './pages/employer/EmployerJobsPage';
import EmployerJobDetailsPage from './pages/employer/EmployerJobDetailsPage';
import EmployerJobEditPage from './pages/employer/EmployerJobEditPage';
import EmployerJobApplicantsPage from './pages/employer/EmployerJobApplicantsPage';
import EmployerApplicationDetailsPage from './pages/employer/EmployerApplicationDetailsPage';
import EmployerInterviewSchedulePage from './pages/employer/EmployerInterviewSchedulePage';
import EmployerProfilePage from './pages/employer/EmployerProfilePage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminJobsPage from './pages/admin/AdminJobsPage';
import AdminApplicationsPage from './pages/admin/AdminApplicationsPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminLogsPage from './pages/admin/AdminLogsPage';
import './styles/global.css';

// Protected Route Component
const ProtectedRoute = ({ children, role }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;

  return children;
};

const App = () => {
  return (
    <AuthProvider>
      <Toaster position="top-right" />
      <BrowserRouter>
        <Routes>
          {/* Public Landing Page */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<LandingPage />} />
          </Route>

          {/* Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Candidate Protected Routes */}
          <Route path="/candidate" element={
            <ProtectedRoute role="CANDIDATE">
              <MainLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<CandidateDashboard />} />
            <Route path="jobs" element={<JobSearchPage />} />
            <Route path="jobs/:id" element={<CandidateJobDetailsPage />} />
            <Route path="applications" element={<CandidateApplicationsPage />} />
            <Route path="profile" element={<CandidateProfilePage />} />
          </Route>

          {/* Employer Protected Routes */}
          <Route path="/employer" element={
            <ProtectedRoute role="EMPLOYER">
              <MainLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<EmployerDashboard />} />
            <Route path="jobs" element={<EmployerJobsPage />} />
            <Route path="jobs/create" element={<PostJobPage />} />
            <Route path="jobs/:id" element={<EmployerJobDetailsPage />} />
            <Route path="jobs/:id/edit" element={<EmployerJobEditPage />} />
            <Route path="jobs/:id/applicants" element={<EmployerJobApplicantsPage />} />
            <Route path="applications/:id" element={<EmployerApplicationDetailsPage />} />
            <Route path="interviews/schedule/:applicationId" element={<EmployerInterviewSchedulePage />} />
            <Route path="profile" element={<EmployerProfilePage />} />
          </Route>

          {/* Admin Protected Routes */}
          <Route path="/admin" element={
            <ProtectedRoute role="ADMIN">
              <MainLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="jobs" element={<AdminJobsPage />} />
            <Route path="applications" element={<AdminApplicationsPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="logs" element={<AdminLogsPage />} />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
