import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import Card from '../../components/Card';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Users, Briefcase, FileText, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    employers: 0,
    candidates: 0,
    totalJobs: 0,
    totalApplications: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSystemStats();
  }, []);

  const fetchSystemStats = async () => {
    try {
      const res = await adminService.getMetrics();
      setStats({
        totalUsers: res.total_users || 0,
        employers: res.total_employers || 0,
        candidates: res.total_candidates || 0,
        totalJobs: res.total_jobs || 0,
        totalApplications: res.total_applications || 0
      });
    } catch (error) {
      toast.error('Failed to load system statistics');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="admin-dashboard">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800' }}>System Administration</h1>
        <p style={{ color: 'var(--text-muted)' }}>Overview of ATS platform metrics and activities</p>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
        gap: '1.5rem',
        marginBottom: '3rem'
      }}>
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '1rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', color: 'var(--primary)' }}>
              <Users size={28} />
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Total Users</p>
              <h3 style={{ fontSize: '1.75rem', fontWeight: '700' }}>{stats.totalUsers}</h3>
            </div>
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px', color: 'var(--success)' }}>
              <Briefcase size={28} />
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Total Jobs</p>
              <h3 style={{ fontSize: '1.75rem', fontWeight: '700' }}>{stats.totalJobs}</h3>
            </div>
          </div>
        </Card>



        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '1rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px', color: 'var(--warning)' }}>
              <CheckCircle size={28} />
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>System Status</p>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--success)' }}>Operational</h3>
            </div>
          </div>
        </Card>
      </div>

      <Card style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem' }}>Recent Activity Logs</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'var(--bg-glass)', borderRadius: '8px', borderLeft: '4px solid var(--primary)' }}>
            <p style={{ fontWeight: '600' }}>New Employer Registration</p>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>TechCorp Inc. joined the platform - 2 hours ago</p>
          </div>
          <div style={{ padding: '1rem', background: 'var(--bg-glass)', borderRadius: '8px', borderLeft: '4px solid var(--success)' }}>
            <p style={{ fontWeight: '600' }}>System Update</p>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>API services updated to v2.1.0 - 5 hours ago</p>
          </div>
          <div style={{ padding: '1rem', background: 'var(--bg-glass)', borderRadius: '8px', borderLeft: '4px solid var(--secondary)' }}>
            <p style={{ fontWeight: '600' }}>Milestone Reached</p>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Over 100 job applications processed today - 8 hours ago</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AdminDashboard;
