import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobService } from '../../services/jobService';
import Card from '../../components/Card';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';
import { Briefcase, MapPin, Calendar, Users, Edit, Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const EmployerJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [paginationInfo, setPaginationInfo] = useState({ hasNext: false, hasPrev: false });
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs(currentPage);
  }, [currentPage]);

  const fetchJobs = async (page) => {
    setLoading(true);
    try {
      const response = await jobService.getJobs({ page });
      
      if (response.results) {
        setJobs(response.results);
        const count = response.count || 0;
        const size = 10;
        setTotalPages(Math.ceil(count / size));
        setPaginationInfo({
          hasNext: !!response.next,
          hasPrev: !!response.previous
        });
      } else {
        setJobs(Array.isArray(response) ? response : []);
        setTotalPages(1);
        setPaginationInfo({ hasNext: false, hasPrev: false });
      }
    } catch (error) {
      toast.error('Failed to fetch jobs');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (e, job) => {
    e.stopPropagation();
    setJobToDelete(job);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!jobToDelete) return;
    setDeleting(true);
    try {
      await jobService.deleteJob(jobToDelete.id);
      toast.success('Job deleted successfully');
      setIsDeleteModalOpen(false);
      setJobToDelete(null);
      fetchJobs(currentPage);
    } catch (error) {
      toast.error('Failed to delete job');
      console.error(error);
    } finally {
      setDeleting(false);
    }
  };

  if (loading && jobs.length === 0) return <LoadingSpinner fullPage />;

  return (
    <div className="employer-jobs-page" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Manage Jobs</h1>
          <p style={{ color: 'var(--text-muted)' }}>View and edit your posted job listings</p>
        </div>
        <Button icon={Plus} onClick={() => navigate('/employer/jobs/create')}>Post New Job</Button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {jobs.length > 0 ? (
          jobs.map(job => (
            <Card key={job.id} interactive onClick={() => navigate(`/employer/jobs/${job.id}`)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{job.title}</h3>
                    <StatusBadge status={job.is_active ? 'ACTIVE' : 'CLOSED'} />
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Briefcase size={16} /> {job.job_type}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <MapPin size={16} /> {job.location}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Calendar size={16} /> Posted {new Date(job.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    icon={Users} 
                    onClick={(e) => { e.stopPropagation(); navigate(`/employer/jobs/${job.id}/applicants`); }}
                  >
                    Applicants
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    icon={Edit} 
                    onClick={(e) => { e.stopPropagation(); navigate(`/employer/jobs/${job.id}/edit`); }}
                  >
                    Edit
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    icon={Trash2} 
                    onClick={(e) => handleDeleteClick(e, job)}
                    style={{ color: 'var(--error)' }}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))
        ) : (
          <Card style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>You haven't posted any jobs yet.</p>
            <Button onClick={() => navigate('/employer/jobs/create')}>Create Your First Job</Button>
          </Card>
        )}
      </div>

      <Pagination 
        currentPage={currentPage}
        totalPages={totalPages}
        hasNext={paginationInfo.hasNext}
        hasPrev={paginationInfo.hasPrev}
        onPageChange={setCurrentPage}
      />

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Deletion"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
            <Button variant="danger" isLoading={deleting} onClick={confirmDelete} icon={Trash2}>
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
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem' }}>Delete this job?</h3>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.5' }}>
            Are you sure you want to delete <strong>{jobToDelete?.title}</strong>? This will remove all applications and data associated with this job permanently.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default EmployerJobsPage;
