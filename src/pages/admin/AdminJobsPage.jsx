import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import Card from '../../components/Card';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { Briefcase, MapPin, Search } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await adminService.getJobs();
      setJobs(res.results || res);
    } catch (error) {
      toast.error('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleJobStatus = async (jobId, currentStatus) => {
    try {
      await adminService.updateJobStatus(jobId, { is_active: !currentStatus });
      toast.success(`Job ${!currentStatus ? 'published' : 'unpublished'} successfully`);
      fetchJobs();
    } catch (error) {
      toast.error('Failed to update job status');
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="admin-page" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Job Moderation</h1>
          <p style={{ color: 'var(--text-muted)' }}>Monitor and moderate active job postings</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {jobs.map(job => (
          <Card key={job.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{job.title}</h3>
                  <StatusBadge status={job.is_active ? 'ACTIVE' : 'INACTIVE'} />
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Briefcase size={16} /> {job.employer_name || 'Employer'}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <MapPin size={16} /> {job.location || 'Remote'}
                  </span>
                </div>
                
                <p style={{ color: 'var(--text-dim)', fontSize: '0.875rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {job.description}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Button 
                  variant={job.is_active ? 'outline' : 'success'} 
                  size="sm"
                  onClick={() => handleToggleJobStatus(job.id, job.is_active)}
                >
                  {job.is_active ? 'Unpublish' : 'Publish'}
                </Button>
              </div>
            </div>
          </Card>
        ))}

        {jobs.length === 0 && (
          <Card style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-muted)' }}>No job postings found.</p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminJobsPage;
