import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobService } from '../../services/jobService';
import Card from '../../components/Card';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { Briefcase, MapPin, DollarSign, Calendar, ArrowLeft, Edit, Users, Trash2 } from 'lucide-react';
import { applicationService } from '../../services/applicationService';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';

const EmployerJobDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [appCount, setAppCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    setLoading(true);
    try {
      const [jobData, appsData] = await Promise.all([
        jobService.getJobById(id),
        applicationService.getApplications({ job: id })
      ]);
      setJob(jobData);
      setAppCount(appsData.count !== undefined ? appsData.count : (appsData.results ? appsData.results.length : appsData.length || 0));
    } catch (error) {
      toast.error('Failed to load job details');
      navigate('/employer/jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await jobService.deleteJob(id);
      toast.success('Job deleted successfully');
      navigate('/employer/jobs');
    } catch (error) {
      toast.error('Failed to delete job');
    } finally {
      setDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;
  if (!job) return <div>Job not found</div>;

  return (
    <div className="employer-job-details" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <Button 
        variant="ghost" 
        icon={ArrowLeft} 
        onClick={() => navigate('/employer/jobs')}
        style={{ marginBottom: '1.5rem', paddingLeft: 0 }}
      >
        Back to Jobs
      </Button>

      <Card style={{ marginBottom: '2rem', borderTop: '4px solid var(--primary)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
              <h1 style={{ fontSize: '2.5rem', fontWeight: '800' }}>{job.title}</h1>
              <StatusBadge status={job.is_active ? 'ACTIVE' : 'CLOSED'} />
            </div>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={18} /> {job.location || 'Remote'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Briefcase size={18} /> {job.job_type || 'Full Time'}
              </div>
              {job.salary_range && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <DollarSign size={18} /> {job.salary_range}
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={18} /> Posted {new Date(job.created_at).toLocaleDateString()}
              </div>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Button variant="outline" icon={Edit} onClick={() => navigate(`/employer/jobs/${job.id}/edit`)}>
              Edit Job
            </Button>
            <Button icon={Users} onClick={() => navigate(`/employer/jobs/${job.id}/applicants`)}>
              View Applicants
            </Button>
          </div>
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <Card>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem' }}>Job Description</h2>
            <div style={{ 
              whiteSpace: 'pre-wrap', 
              color: 'var(--text-color)', 
              lineHeight: '1.7',
              fontSize: '1rem'
            }}>
              {job.description}
            </div>
          </Card>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Card>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>Quick Stats</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-muted)' }}>Total Applicants</span>
                <span style={{ fontWeight: '700', fontSize: '1.125rem' }}>{appCount}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-muted)' }}>Days Active</span>
                <span style={{ fontWeight: '700' }}>
                  {Math.floor((new Date() - new Date(job.created_at)) / (1000 * 60 * 60 * 24))} days
                </span>
              </div>
            </div>
          </Card>

          <Card style={{ borderColor: 'var(--error)' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'var(--error)', marginBottom: '1rem' }}>Danger Zone</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Once you delete a job, there is no going back. Please be certain.
            </p>
            <Button variant="danger" icon={Trash2} fullWidth onClick={() => setIsDeleteModalOpen(true)}>
              Delete Job Posting
            </Button>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Deletion"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
            <Button variant="danger" isLoading={deleting} onClick={handleDelete} icon={Trash2}>
              Delete Permanently
            </Button>
          </>
        }
      >
        <div style={{ textAlign: 'center', padding: '1rem 0' }}>
          <div style={{ 
            width: '64px', 
            height: '64px', 
            background: 'rgba(239, 68, 68, 0.1)', 
            borderRadius: '50%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            margin: '0 auto 1.5rem',
            color: 'var(--error)'
          }}>
            <Trash2 size={32} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem' }}>Are you sure?</h3>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.5' }}>
            You are about to delete <strong>{job.title}</strong>. This action will permanently remove all related data and cannot be undone.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default EmployerJobDetailsPage;
