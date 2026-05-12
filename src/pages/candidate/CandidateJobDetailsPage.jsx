import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobService } from '../../services/jobService';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import FileUpload from '../../components/FileUpload';
import { Briefcase, MapPin, DollarSign, Calendar, ArrowLeft, Send, User, Mail, Phone, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const CandidateJobDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [applying, setApplying] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    resume: null
  });

  useEffect(() => {
    fetchJobDetails();
    if (user) {
      const nameParts = user.name ? user.name.split(' ') : [''];
      setFormData(prev => ({
        ...prev,
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        email: user.email || ''
      }));
    }
  }, [id, user]);

  const fetchJobDetails = async () => {
    setLoading(true);
    try {
      const data = await jobService.getJobById(id);
      setJob(data);
    } catch (error) {
      toast.error('Failed to load job details');
      navigate('/candidate/jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!formData.resume) {
      toast.error('Please upload a resume (PDF or DOCX)');
      return;
    }
    if (!formData.firstName || !formData.lastName || !formData.email) {
      toast.error('First name, last name, and email are required');
      return;
    }

    setApplying(true);
    const submitData = new FormData();
    submitData.append('job_id', job.id);
    submitData.append('first_name', formData.firstName);
    submitData.append('last_name', formData.lastName);
    submitData.append('email', formData.email);
    if (formData.phone) submitData.append('phone', formData.phone);
    submitData.append('resume', formData.resume);

    try {
      await api.post('/job_applications/apply/', submitData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Application submitted successfully!');
      setIsApplyModalOpen(false);
      setFormData(prev => ({ ...prev, resume: null }));
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.error || error.response?.data?.detail || 'Failed to submit application. You might have already applied.';
      toast.error(errorMsg);
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;
  if (!job) return <div>Job not found</div>;

  return (
    <div
      className="job-details-page"
      style={{
        maxWidth: '1000px',
        margin: '0 auto',
        padding: '2rem 1.5rem 4rem 1.5rem',  /* top | right | bottom | left */
      }}
    >
      {/* Back button */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Button
          variant="ghost"
          icon={ArrowLeft}
          onClick={() => navigate('/candidate/jobs')}
          style={{ paddingLeft: 0 }}
        >
          Back to Jobs
        </Button>
      </div>

      {/* ── Hero / header card ── */}
      <Card style={{
        marginBottom: '1.5rem',        /* ← gap below hero card */
        border: 'none',
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.05) 100%)',
        position: 'relative',
        overflow: 'hidden',
        padding: '2.5rem'
      }}>
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '200px',
          height: '200px',
          background: 'var(--primary)',
          filter: 'blur(100px)',
          opacity: '0.1',
          zIndex: 0
        }} />

        <div style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <span style={{
                padding: '0.3rem 0.6rem',
                background: 'rgba(99, 102, 241, 0.15)',
                color: 'var(--primary)',
                borderRadius: '12px',
                fontSize: '0.7rem',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                {job.job_type || 'Full Time'}
              </span>
              <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>
                Posted {new Date(job.created_at).toLocaleDateString()}
              </span>
            </div>

            <h1 style={{ fontSize: '2.25rem', fontWeight: '800', marginBottom: '0.5rem', lineHeight: '1.2' }}>
              {job.title}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <div style={{
                width: '20px', height: '20px',
                background: 'var(--primary)', borderRadius: '4px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontSize: '0.65rem', fontWeight: 'bold'
              }}>
                {job.company_name?.charAt(0) || 'C'}
              </div>
              <p style={{ fontSize: '1rem', color: 'var(--text-main)', fontWeight: '600' }}>
                {job.company_name || 'Employer'}
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', color: 'var(--text-muted)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ color: 'var(--primary)' }}><MapPin size={18} /></div>
                <span style={{ fontWeight: '500', fontSize: '0.9rem' }}>{job.location || 'Remote'}</span>
              </div>
              {job.salary_range && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ color: 'var(--success)' }}><DollarSign size={18} /></div>
                  <span style={{ fontWeight: '500', fontSize: '0.9rem' }}>{job.salary_range}</span>
                </div>
              )}
            </div>
          </div>

          <Button
            icon={job.has_applied ? CheckCircle : Send}
            onClick={() => setIsApplyModalOpen(true)}
            disabled={job.has_applied}
            style={{
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              boxShadow: job.has_applied ? 'none' : '0 8px 16px -4px rgba(99, 102, 241, 0.3)',
              background: job.has_applied ? 'rgba(16, 185, 129, 0.1)' : undefined,
              color: job.has_applied ? 'var(--success)' : undefined,
              borderColor: job.has_applied ? 'rgba(16, 185, 129, 0.2)' : undefined
            }}
          >
            {job.has_applied ? 'Already Applied' : 'Apply for this Role'}
          </Button>
        </div>
      </Card>

      {/* ── Two-column body ── */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '1.8fr 1.2fr', 
        gap: '1.5rem', 
        alignItems: 'start',
        width: '100%'
      }}>

        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

          {/* Job Description card */}
          <Card style={{ padding: '2rem' }}>          {/* ← inner padding top/bottom */}
            <h2 style={{
              fontSize: '1.375rem', fontWeight: '800',
              marginBottom: '1.25rem',
              display: 'flex', alignItems: 'center', gap: '0.6rem'
            }}>
              <div style={{ width: '3px', height: '20px', background: 'var(--primary)', borderRadius: '2px' }} />
              Job Description
            </h2>
            <div style={{
              whiteSpace: 'pre-wrap',
              color: 'var(--text-main)',
              lineHeight: '1.7',
              fontSize: '1rem',
              opacity: '0.9'
            }}>
              {job.description}
            </div>

            {job.skills && (
              <div style={{ marginTop: '2.5rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '700', marginBottom: '1rem' }}>Required Skills</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                  {job.skills.split(',').map((skill, index) => (
                    <span key={index} style={{
                      padding: '0.4rem 0.9rem',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-main)',
                      borderRadius: '10px',
                      fontSize: '0.8rem',
                      fontWeight: '500'
                    }}>
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {job.about_company && (
              <div style={{ marginTop: '3rem', paddingTop: '2.5rem', borderTop: '1px solid var(--border-color)' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem' }}>About the Company</h2>
                <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', fontSize: '0.95rem' }}>
                  {job.about_company}
                </p>
              </div>
            )}
          </Card>

        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Role Overview card */}
          <Card style={{ padding: '1.75rem' }}>           {/* ← uniform inner padding */}
            <h3 style={{ fontSize: '1.125rem', fontWeight: '700', marginBottom: '1.25rem' }}>Role Overview</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

              <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'center' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '10px',
                  background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Briefcase size={18} />
                </div>
                <div>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Employment Type</p>
                  <p style={{ fontWeight: '600', color: 'var(--text-main)', fontSize: '0.9rem' }}>{job.job_type || 'Full Time'}</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'center' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '10px',
                  background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <MapPin size={18} />
                </div>
                <div>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Work Location</p>
                  <p style={{ fontWeight: '600', color: 'var(--text-main)', fontSize: '0.9rem' }}>{job.location || 'Remote'}</p>
                </div>
              </div>

              {job.salary_range && (
                <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'center' }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '10px',
                    background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <DollarSign size={18} />
                  </div>
                  <div>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Offered Salary</p>
                    <p style={{ fontWeight: '600', color: 'var(--text-main)', fontSize: '0.9rem' }}>{job.salary_range}</p>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'center' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '10px',
                  background: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Calendar size={18} />
                </div>
                <div>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Application Deadline</p>
                  <p style={{ fontWeight: '600', color: 'var(--text-main)', fontSize: '0.9rem' }}>Not specified</p>
                </div>
              </div>

            </div>

            {/* Quick Apply CTA */}
            <div style={{
              marginTop: '2rem',
              padding: '1.25rem',
              background: 'var(--bg-glass)',
              borderRadius: '14px',
              border: '1px solid var(--border-color)',
              textAlign: 'center'
            }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                {job.has_applied ? "You've already applied!" : "Interested in this position?"}
              </p>
              <Button 
                fullWidth 
                onClick={() => setIsApplyModalOpen(true)} 
                disabled={job.has_applied}
                variant={job.has_applied ? 'ghost' : 'primary'}
                style={{ 
                  padding: '0.625rem',
                  background: job.has_applied ? 'rgba(16, 185, 129, 0.05)' : undefined,
                  color: job.has_applied ? 'var(--success)' : undefined
                }}
              >
                {job.has_applied ? 'Applied' : 'Quick Apply'}
              </Button>
            </div>
          </Card>

        </div>
      </div>

      {/* ── Apply Modal ── */}
      <Modal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        title={`Apply for ${job.title}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsApplyModalOpen(false)}>Cancel</Button>
            <Button onClick={handleApply} isLoading={applying} icon={Send}>Submit Application</Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Input
              label="First Name"
              value={formData.firstName}
              onChange={e => setFormData({ ...formData, firstName: e.target.value })}
              required
            />
            <Input
              label="Last Name"
              value={formData.lastName}
              onChange={e => setFormData({ ...formData, lastName: e.target.value })}
              required
            />
          </div>
          <Input
            label="Email Address"
            type="email"
            value={formData.email}
            onChange={e => setFormData({ ...formData, email: e.target.value })}
            required
            icon={Mail}
          />
          <Input
            label="Phone Number (Optional)"
            type="tel"
            value={formData.phone}
            onChange={e => setFormData({ ...formData, phone: e.target.value })}
            icon={Phone}
          />

          <div style={{ marginTop: '0.5rem' }}>
            <h4 style={{ fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
              Upload your Resume <span style={{ color: 'var(--error)' }}>*</span>
            </h4>
            <FileUpload
              onFileSelect={(file) => setFormData({ ...formData, resume: file })}
            />
          </div>

          <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
            By clicking submit, you agree to share your profile and resume with {job.employer_name}.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default CandidateJobDetailsPage;