import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { applicationService } from '../../services/applicationService';
import { jobService } from '../../services/jobService';
import Card from '../../components/Card';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import { ArrowLeft, User, Mail, Calendar, Eye, Download } from 'lucide-react';
import toast from 'react-hot-toast';

const EmployerJobApplicantsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [paginationInfo, setPaginationInfo] = useState({ hasNext: false, hasPrev: false });

  useEffect(() => {
    fetchJobAndApplicants(currentPage);
  }, [id, currentPage]);

  const fetchJobAndApplicants = async (page) => {
    setLoading(true);
    try {
      // We can parallelize these if we want, but doing them sequentially is fine
      // if we only want to load applicants after confirming the job exists.
      if (!job) {
        const jobData = await jobService.getJobById(id);
        setJob(jobData);
      }

      const response = await applicationService.getApplicationsForJob(id, { page });
      
      if (response.results) {
        setApplicants(response.results);
        const count = response.count || 0;
        setTotalPages(Math.ceil(count / 10)); // Assuming 10 items per page
        setPaginationInfo({
          hasNext: !!response.next,
          hasPrev: !!response.previous
        });
      } else {
        // Fallback if not paginated
        setApplicants(Array.isArray(response) ? response : []);
        setTotalPages(1);
      }
    } catch (error) {
      toast.error('Failed to load applicants data');
    } finally {
      setLoading(false);
    }
  };

  const downloadResume = (url, e) => {
    e.stopPropagation();
    if (url) {
      window.open(url, '_blank');
    } else {
      toast.error('Resume not available');
    }
  };

  if (loading && applicants.length === 0 && !job) return <LoadingSpinner fullPage />;

  return (
    <div className="employer-job-applicants" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <Button 
        variant="ghost" 
        icon={ArrowLeft} 
        onClick={() => navigate(`/employer/jobs/${id}`)}
        style={{ marginBottom: '1.5rem', paddingLeft: 0 }}
      >
        Back to Job Details
      </Button>

      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Applicants</h1>
        {job && <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem' }}>For: <span style={{ fontWeight: '600', color: 'var(--text-color)' }}>{job.title}</span></p>}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {applicants.length > 0 ? (
          applicants.map(app => (
            <Card key={app.id} interactive onClick={() => navigate(`/employer/applications/${app.id}`)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <div style={{ 
                    width: '48px', height: '48px', 
                    borderRadius: '50%', background: 'var(--bg-glass)', 
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: '1px solid var(--border-color)',
                    color: 'var(--primary)',
                    fontWeight: 'bold',
                    fontSize: '1.25rem'
                  }}>
                    {app.first_name ? app.first_name.charAt(0).toUpperCase() : <User size={24} />}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                      {app.full_name || `${app.first_name || ''} ${app.last_name || ''}`.trim() || 'Candidate'}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Mail size={14} /> {app.email}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Calendar size={14} /> Applied {new Date(app.created_at || app.application_date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Status</p>
                    <StatusBadge status={app.status || 'APPLIED'} />
                  </div>
                  
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {app.resume_url && (
                      <Button variant="outline" size="icon" title="Download Resume" onClick={(e) => downloadResume(app.resume_url, e)}>
                        <Download size={18} />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" title="View Details">
                      <Eye size={18} />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))
        ) : (
          <Card style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', color: 'var(--text-muted)' }}>
              <User size={48} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>No Applicants Yet</h3>
            <p style={{ color: 'var(--text-muted)' }}>
              When candidates apply to this position, they will appear here.
            </p>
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
    </div>
  );
};

export default EmployerJobApplicantsPage;
