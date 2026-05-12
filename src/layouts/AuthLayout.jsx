import React from 'react';
import { Outlet } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import './AuthLayout.css';

const AuthLayout = () => {
  return (
    <div className="auth-layout">
      <div className="auth-background">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
      
      <div className="auth-container">
        <div className="auth-header">
          <ShieldCheck size={48} className="gradient-text" />
          <h1 className="gradient-text">ATS Platform</h1>
          <p>Streamlining recruitment for everyone</p>
        </div>
        
        <div className="auth-card-wrapper animate-fade-in">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
