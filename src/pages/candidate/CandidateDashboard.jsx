import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { applicationService } from '../../services/applicationService';
import { jobService } from '../../services/jobService';
import Card from '../../components/Card';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Briefcase, Clock, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const CandidateDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    interview: 0,
    accepted: 0
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await applicationService.getApplications();
        const applications = response.results || response;
        
        setRecentApplications(applications.slice(0, 5));
        
        // Calculate stats
        const newStats = applications.reduce((acc, app) => {
          acc.total++;
          const status = app.status?.toLowerCase();
          if (status?.includes('pending')) acc.pending++;
          if (status?.includes('interview')) acc.interview++;
          if (status?.includes('accepted')) acc.accepted++;
          return acc;
        }, { total: 0, pending: 0, interview: 0, accepted: 0 });
        
        setStats(newStats);
      } catch (error) {
        toast.error('Failed to fetch dashboard data');
        console.error('Failed to fetch dashboard data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="candidate-dashboard">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Candidate Dashboard</h1>
        <p style={{ color: 'var(--text-muted)' }}>Track your job applications and progress</p>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
        gap: '1.5rem',
        marginBottom: '3rem'
      }}>
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', color: 'var(--primary)' }}>
              <Briefcase size={24} />
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Total Applications</p>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{stats.total}</h3>
            </div>
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px', color: 'var(--warning)' }}>
              <Clock size={24} />
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Pending Review</p>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{stats.pending}</h3>
            </div>
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '12px', color: 'var(--accent)' }}>
              <CheckCircle size={24} />
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Interviews</p>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{stats.interview}</h3>
            </div>
          </div>
        </Card>
      </div>

      <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem' }}>Recent Applications</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {recentApplications.length > 0 ? (
          recentApplications.map((app) => (
            <Card key={app.id} interactive onClick={() => navigate(`/candidate/jobs/${app.job}`)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <div style={{ 
                    width: '40px', height: '40px', 
                    borderRadius: '8px', background: 'var(--bg-glass)', 
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: '1px solid var(--border-color)'
                  }}>
                    <Briefcase size={20} color="var(--primary)" />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.25rem' }}>{app.job_title || `Job #${app.job}`}</h4>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{app.job_location || 'Remote'} • Applied on {new Date(app.application_date).toLocaleDateString()}</p>
                  </div>
                </div>
                <StatusBadge status={app.status || 'APPLIED'} />
              </div>
            </Card>
          ))
        ) : (
          <Card style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-muted)' }}>You haven't applied to any jobs yet.</p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default CandidateDashboard;
