import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { applicationService } from '../../services/applicationService';
import Card from '../../components/Card';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { ArrowLeft, User, Mail, Phone, MapPin, Briefcase, Download, Calendar, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const EmployerApplicationDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusUpdating, setStatusUpdating] = useState(false);

  useEffect(() => {
    fetchApplicationDetails();
  }, [id]);

  const fetchApplicationDetails = async () => {
    setLoading(true);
    try {
      const data = await applicationService.getApplicationById(id);
      setApp(data);
    } catch (error) {
      toast.error('Failed to load application details');
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    if (newStatus === 'INTERVIEW') {
      navigate(`/employer/interviews/schedule/${id}`);
      return;
    }

    setStatusUpdating(true);
    try {
      await applicationService.updateStatus(id, newStatus);
      toast.success(`Application marked as ${newStatus}`);
      fetchApplicationDetails(); // refresh data
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setStatusUpdating(false);
    }
  };

  const downloadResume = () => {
    if (app.resume_url) {
      window.open(app.resume_url, '_blank');
    } else {
      toast.error('Resume not available');
    }
  };

  if (loading) return <LoadingSpinner fullPage />;
  if (!app) return <div>Application not found</div>;

  const allowedTransitions = app.allowed_status_transitions || [];

  return (
    <div className="application-details" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <Button 
        variant="ghost" 
        icon={ArrowLeft} 
        onClick={() => navigate(-1)}
        style={{ marginBottom: '1.5rem', paddingLeft: 0 }}
      >
        Back
      </Button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <div style={{ 
            width: '80px', height: '80px', 
            borderRadius: '50%', background: 'var(--primary)', 
            color: 'white', display: 'flex', alignItems: 'center', 
            justifyContent: 'center', fontSize: '2rem', fontWeight: 'bold' 
          }}>
            {app.first_name ? app.first_name.charAt(0).toUpperCase() : <User size={40}/>}
          </div>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.25rem' }}>
              {app.full_name || `${app.first_name || ''} ${app.last_name || ''}`.trim() || 'Candidate'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem' }}>
              Applied for: <span style={{ fontWeight: '600', color: 'var(--text-color)' }}>{app.job_title}</span>
            </p>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Current Status</p>
          <StatusBadge status={app.status || 'APPLIED'} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        
        {/* Main Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Card>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              Contact Information
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Email</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '500' }}>
                  <Mail size={16} color="var(--primary)" /> {app.email}
                </div>
              </div>
              {app.phone && (
                <div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Phone</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '500' }}>
                    <Phone size={16} color="var(--primary)" /> {app.phone}
                  </div>
                </div>
              )}
            </div>
          </Card>

          <Card>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              Application Details
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Date Applied</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '500' }}>
                  <Calendar size={16} /> {new Date(app.application_date || app.created_at).toLocaleDateString()}
                </div>
              </div>
              {app.location && (
                <div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Location</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '500' }}>
                    <MapPin size={16} /> {app.location}
                  </div>
                </div>
              )}
            </div>
          </Card>

          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Resume Document</h3>
              <Button size="sm" icon={Download} onClick={downloadResume}>Download PDF</Button>
            </div>
            <div style={{ background: 'var(--bg-glass)', padding: '2rem', borderRadius: '8px', textAlign: 'center', border: '1px dashed var(--border-color)' }}>
              <p style={{ color: 'var(--text-muted)' }}>Resume is available for download.</p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-dim)', marginTop: '0.5rem' }}>
                Note: In-browser preview may require a PDF plugin. Download to view full document.
              </p>
            </div>
          </Card>
        </div>

        {/* Sidebar Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Card>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>Update Status</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              
              {allowedTransitions.includes('SHORTLISTED') && app.status !== 'SHORTLISTED' && (
                <Button 
                  fullWidth 
                  variant="outline" 
                  onClick={() => handleUpdateStatus('SHORTLISTED')}
                  disabled={statusUpdating}
                  style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}
                >
                  Mark as Shortlisted
                </Button>
              )}
              
              {allowedTransitions.includes('INTERVIEW') && app.status !== 'INTERVIEW' && (
                <Button 
                  fullWidth 
                  variant="outline" 
                  onClick={() => handleUpdateStatus('INTERVIEW')}
                  disabled={statusUpdating}
                  style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
                >
                  Schedule Interview
                </Button>
              )}

              {allowedTransitions.includes('SELECTED') && app.status !== 'SELECTED' && (
                <Button 
                  fullWidth 
                  variant="success" 
                  onClick={() => handleUpdateStatus('SELECTED')}
                  disabled={statusUpdating}
                  icon={CheckCircle}
                >
                  Select Candidate
                </Button>
              )}

              {allowedTransitions.includes('REJECTED') && app.status !== 'REJECTED' && (
                <Button 
                  fullWidth 
                  variant="danger" 
                  onClick={() => handleUpdateStatus('REJECTED')}
                  disabled={statusUpdating}
                  icon={XCircle}
                  style={{ marginTop: '1rem' }}
                >
                  Reject Application
                </Button>
              )}

            </div>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default EmployerApplicationDetailsPage;
