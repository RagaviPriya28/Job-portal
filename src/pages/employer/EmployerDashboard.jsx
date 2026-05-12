import React, { useState, useEffect } from 'react';
import { jobService } from '../../services/jobService';
import { applicationService } from '../../services/applicationService';
import Card from '../../components/Card';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Plus, Users, Briefcase, FileCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const EmployerDashboard = () => {
  const [stats, setStats] = useState({
    activeJobs: 0,
    totalApplications: 0,
    pendingReviews: 0
  });
  const [recentJobs, setRecentJobs] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [jobsRes, appsRes] = await Promise.all([
          jobService.getJobs(),
          applicationService.getApplications()
        ]);

        const jobs = jobsRes.results || jobsRes;
        const apps = appsRes.results || appsRes;

        // Calculate stats
        setStats({
          activeJobs: jobs.filter(j => j.is_active).length,
          totalApplications: apps.length,
          // 'APPLIED' is the initial status equivalent to pending review
          pendingReviews: apps.filter(a => a.status === 'APPLIED').length
        });

        // Add application count to jobs
        const jobsWithCounts = jobs.map(job => {
          const appCount = apps.filter(a => a.job === job.id).length;
          return { ...job, application_count: appCount };
        });

        // Sort by newest first
        const sortedJobs = [...jobsWithCounts].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        // Filter for only 'APPLIED' status for the recent applications section
        const pendingApps = apps.filter(a => a.status === 'APPLIED');
        const sortedApps = [...pendingApps].sort((a, b) => new Date(b.application_date || b.created_at) - new Date(a.application_date || a.created_at));

        setRecentJobs(sortedJobs.slice(0, 4));
        setRecentApplications(sortedApps.slice(0, 4));
      } catch (error) {
        console.error('Failed to fetch employer dashboard data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="employer-dashboard">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Employer Dashboard</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage your job listings and applications</p>
        </div>
        <Button icon={Plus} onClick={() => navigate('/employer/jobs/create')}>Post New Job</Button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1.5rem',
        marginBottom: '3rem'
      }}>
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', color: 'var(--primary)' }}>
              <Briefcase size={24} />
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Active Jobs</p>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{stats.activeJobs}</h3>
            </div>
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', background: 'rgba(236, 72, 153, 0.1)', borderRadius: '12px', color: 'var(--secondary)' }}>
              <Users size={24} />
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Total Applications</p>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{stats.totalApplications}</h3>
            </div>
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px', color: 'var(--warning)' }}>
              <FileCheck size={24} />
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Pending Reviews</p>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{stats.pendingReviews}</h3>
            </div>
          </div>
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>

        {/* Recent Jobs Section */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Your Job Listings</h2>
            <Button variant="ghost" onClick={() => navigate('/employer/jobs')}>View All</Button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recentJobs.length > 0 ? (
              recentJobs.map((job) => (
                <Card key={job.id} interactive onClick={() => navigate(`/employer/jobs/${job.id}`)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontSize: '1.125rem', fontWeight: '600' }}>{job.title}</h4>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                        {job.location} • Posted on {new Date(job.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontWeight: '700', fontSize: '1.125rem' }}>{job.application_count || 0}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Applications</p>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <Card style={{ textAlign: 'center', padding: '3rem' }}>
                <p style={{ color: 'var(--text-muted)' }}>You haven't posted any jobs yet.</p>
                <Button variant="outline" style={{ marginTop: '1rem' }} onClick={() => navigate('/employer/jobs/create')}>Post Your First Job</Button>
              </Card>
            )}
          </div>
        </div>

        {/* New Applications Section */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>New Applications</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recentApplications.length > 0 ? (
              recentApplications.map((app) => (
                <Card key={app.id} interactive onClick={() => navigate(`/employer/applications/${app.id}`)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{
                        width: '40px', height: '40px',
                        borderRadius: '50%', background: 'var(--primary)',
                        color: 'white', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontWeight: 'bold'
                      }}>
                        {app.first_name ? app.first_name.charAt(0).toUpperCase() : 'C'}
                      </div>
                      <div>
                        <h4 style={{ fontSize: '1.125rem', fontWeight: '600' }}>
                          {app.full_name || `${app.first_name || ''} ${app.last_name || ''}`.trim()}
                        </h4>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                          Applied for: <span style={{ fontWeight: '600' }}>{app.job_title}</span>
                        </p>
                      </div>
                    </div>
                    <div>
                      <span style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        background: app.status === 'APPLIED' ? 'rgba(245, 158, 11, 0.1)' :
                          app.status === 'SELECTED' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(99, 102, 241, 0.1)',
                        color: app.status === 'APPLIED' ? 'var(--warning)' :
                          app.status === 'SELECTED' ? 'var(--success)' : 'var(--primary)',
                      }}>
                        {app.status}
                      </span>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <Card style={{ textAlign: 'center', padding: '3rem' }}>
                <p style={{ color: 'var(--text-muted)' }}>No new applications pending review.</p>
              </Card>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default EmployerDashboard;
