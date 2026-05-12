import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import { ShieldCheck, Briefcase, Users, Zap, CheckCircle } from 'lucide-react';
import './LandingPage.css';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      <section className="hero">
        <div className="hero-content animate-fade-in">
          <div className="badge-new">New: AI-Powered Resume Screening</div>
          <h1>Find Your Next <span className="gradient-text">Dream Job</span> With Ease</h1>
          <p>The most advanced Applicant Tracking System for modern companies and ambitious candidates. Streamline your hiring process today.</p>
          <div className="hero-actions">
            <Button size="lg" onClick={() => navigate('/register')}>Get Started For Free</Button>
            <Button variant="outline" size="lg" onClick={() => navigate('/login')}>Sign In</Button>
          </div>
        </div>
        <div className="hero-visual">
          <div className="visual-card visual-card-1 animate-float">
            <Users size={24} className="icon-blue" />
            <div>
              <h4>1,200+</h4>
              <p>Active Candidates</p>
            </div>
          </div>
          <div className="visual-card visual-card-2 animate-float-delayed">
            <Briefcase size={24} className="icon-pink" />
            <div>
              <h4>450+</h4>
              <p>Job Openings</p>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        <h2 className="section-title">Why Choose <span className="gradient-text">ATS Platform?</span></h2>
        <div className="features-grid">
          <div className="feature-card">
            <ShieldCheck size={40} className="feature-icon" />
            <h3>Secure & Reliable</h3>
            <p>Built with enterprise-grade security to protect your data and privacy at all times.</p>
          </div>
          <div className="feature-card">
            <Zap size={40} className="feature-icon" />
            <h3>Lightning Fast</h3>
            <p>Our optimized platform ensures a smooth experience for both recruiters and applicants.</p>
          </div>
          <div className="feature-card">
            <CheckCircle size={40} className="feature-icon" />
            <h3>AI Matching</h3>
            <p>Advanced algorithms help match the right candidates to the right job opportunities.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
