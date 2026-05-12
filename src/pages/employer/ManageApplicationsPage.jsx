import React, { useState, useEffect } from 'react';
import { applicationService } from '../../services/applicationService';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Calendar, FileText } from 'lucide-react';

const ManageApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await applicationService.getApplications();
      setApplications(res.results || res);
    } catch (error) {
      toast.error('Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await applicationService.updateStatus(id, newStatus);
      toast.success(`Application marked as ${newStatus}`);
      fetchApplications(); // Refresh list
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="manage-applications" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '2rem' }}>Manage Applications</h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {applications.length > 0 ? (
          applications.map(app => (
            <Card key={app.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>
                    {app.job_title || 'Unknown Job'}
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    <FileText size={16} />
                    <span>Candidate ID: {app.candidate}</span>
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-dim)', marginBottom: '1rem' }}>
                    Applied on: {new Date(app.created_at).toLocaleDateString()}
                  </p>
                  <StatusBadge status={app.status || 'APPLIED'} />
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {app.status === 'APPLIED' && (
                    <>
                      <Button variant="secondary" size="sm" onClick={() => handleUpdateStatus(app.id, 'SHORTLISTED')}>
                        Shortlist
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => handleUpdateStatus(app.id, 'REJECTED')}>
                        Reject
                      </Button>
                    </>
                  )}
                  {app.status === 'SHORTLISTED' && (
                    <>
                      <Button variant="primary" size="sm" icon={Calendar} onClick={() => handleUpdateStatus(app.id, 'INTERVIEW')}>
                        Schedule Interview
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => handleUpdateStatus(app.id, 'REJECTED')}>
                        Reject
                      </Button>
                    </>
                  )}
                  {app.status === 'INTERVIEW' && (
                    <>
                      <Button variant="success" size="sm" icon={CheckCircle} onClick={() => handleUpdateStatus(app.id, 'SELECTED')}>
                        Select
                      </Button>
                      <Button variant="danger" size="sm" icon={XCircle} onClick={() => handleUpdateStatus(app.id, 'REJECTED')}>
                        Reject
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Card>
          ))
        ) : (
          <Card style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-muted)' }}>No applications found.</p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ManageApplicationsPage;
