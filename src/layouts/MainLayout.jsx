import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import { LayoutDashboard, Briefcase, FileText, User, LogOut, ShieldCheck, Users, BarChart, Activity } from 'lucide-react';
import './MainLayout.css';

const MainLayout = () => {
  const { user, logout, isEmployer, isCandidate, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout-container">
      <nav className="navbar">
        <NavLink to="/" className="nav-brand">
          <ShieldCheck className="gradient-text" size={32} />
          <span className="gradient-text">ATS Platform</span>
        </NavLink>

        <div className="nav-links">
          {isCandidate && (
            <>
              <NavLink to="/candidate/dashboard" className="nav-link">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <LayoutDashboard size={18} /> Dashboard
                </div>
              </NavLink>
              <NavLink to="/candidate/jobs" className="nav-link">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Briefcase size={18} /> Browse Jobs
                </div>
              </NavLink>
              <NavLink to="/candidate/applications" className="nav-link">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FileText size={18} /> My Applications
                </div>
              </NavLink>
              <NavLink to="/candidate/profile" className="nav-link">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <User size={18} /> Profile
                </div>
              </NavLink>
            </>
          )}

          {/* Employer Links */}
          {isEmployer && (
            <>
              <NavLink to="/employer/dashboard" className="nav-link">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <LayoutDashboard size={18} /> Dashboard
                </div>
              </NavLink>
              <NavLink to="/employer/jobs" className="nav-link">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Briefcase size={18} /> My Jobs
                </div>
              </NavLink>
              <NavLink to="/employer/applications" className="nav-link">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FileText size={18} /> Applications
                </div>
              </NavLink>
              <NavLink to="/employer/profile" className="nav-link">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <User size={18} /> Profile
                </div>
              </NavLink>
            </>
          )}

          {/* Admin Links */}
          {isAdmin && (
            <>
              <NavLink to="/admin/dashboard" className="nav-link">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <LayoutDashboard size={18} /> Overview
                </div>
              </NavLink>
              <NavLink to="/admin/users" className="nav-link">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Users size={18} /> Users
                </div>
              </NavLink>
              <NavLink to="/admin/jobs" className="nav-link">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Briefcase size={18} /> Jobs
                </div>
              </NavLink>
              <NavLink to="/admin/logs" className="nav-link">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Activity size={18} /> Audit Logs
                </div>
              </NavLink>
            </>
          )}
        </div>

        <div className="nav-user">
          {user ? (
            <>
              <div style={{ textAlign: 'right', display: 'none', md: 'block' }}>
                <p style={{ fontSize: '0.875rem', fontWeight: '600' }}>{user.name}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{user.role}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
                <LogOut size={20} />
              </Button>
            </>
          ) : (
            <Button onClick={() => navigate('/login')}>Login</Button>
          )}
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
