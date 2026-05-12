import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { applicationService } from '../../services/applicationService';
import { interviewService } from '../../services/interviewService';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import { ArrowLeft, Calendar, Clock, Video, Send, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

const EmployerInterviewSchedulePage = () => {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scheduling, setScheduling] = useState(false);

  const [formData, setFormData] = useState({
    date: '',
    time: '',
    mode: 'ONLINE',
    meeting_link: ''
  });

  useEffect(() => {
    fetchApplicationDetails();
  }, [applicationId]);

  const fetchApplicationDetails = async () => {
    setLoading(true);
    try {
      const data = await applicationService.getApplicationById(applicationId);
      setApp(data);
    } catch (error) {
      toast.error('Failed to load application details');
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    if (!formData.date || !formData.time) {
      toast.error('Please provide a date and time.');
      return;
    }

    if (formData.mode === 'ONLINE' && !formData.meeting_link) {
      toast.error('Meeting link is required for online interviews.');
      return;
    }

    setScheduling(true);
    try {
      if (app.status === 'SELECTED' || app.status === 'REJECTED') {
        toast.error(`Cannot schedule interview for a ${app.status.toLowerCase()} candidate.`);
        setScheduling(false);
        return;
      }

      // First ensure application is SHORTLISTED (required by backend interview API)
      if (app.status !== 'SHORTLISTED' && app.status !== 'INTERVIEW') {
        await applicationService.updateStatus(applicationId, 'SHORTLISTED');
      }

      const interviewDate = new Date(`${formData.date}T${formData.time}`).toISOString();
      
      const payload = {
        application_id: applicationId,
        interview_date: interviewDate,
        mode: formData.mode,
        meeting_link: formData.meeting_link
      };
      
      await interviewService.scheduleInterview(payload);
      toast.success('Interview scheduled! The candidate has been notified via email.');
      navigate(`/employer/applications/${applicationId}`);
    } catch (error) {
      const errorData = error.response?.data;
      const errorMessage = errorData?.status?.[0] || errorData?.non_field_errors?.[0] || 'Failed to schedule interview.';
      toast.error(errorMessage);
      console.error(error);
    } finally {
      setScheduling(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;
  if (!app) return <div>Application not found</div>;

  return (
    <div className="employer-interview-schedule" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <Button 
        variant="ghost" 
        icon={ArrowLeft} 
        onClick={() => navigate(`/employer/applications/${applicationId}`)}
        style={{ marginBottom: '1.5rem', paddingLeft: 0 }}
      >
        Back to Application
      </Button>

      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem' }}>Schedule Interview</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Set up an interview with <span style={{ fontWeight: '600', color: 'var(--text-color)' }}>
            {app.full_name || `${app.first_name || ''} ${app.last_name || ''}`.trim()}
          </span> for the <span style={{ fontWeight: '600', color: 'var(--text-color)' }}>{app.job_title}</span> role.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSchedule} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <Input
              type="date"
              label="Interview Date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              icon={Calendar}
              required
            />
            <Input
              type="time"
              label="Interview Time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              icon={Clock}
              required
            />
          </div>

          <div className="input-container">
            <label className="input-label">Interview Mode</label>
            <select 
              name="mode" 
              className="input-field"
              value={formData.mode}
              onChange={handleChange}
              style={{ width: '100%' }}
            >
              <option value="ONLINE">Online (Virtual)</option>
              <option value="IN_PERSON">In Person</option>
            </select>
          </div>

          {formData.mode === 'ONLINE' ? (
            <div className="input-container">
              <label className="input-label">Meeting Link</label>
              <div className="input-wrapper">
                <Video className="input-icon" size={18} />
                <input
                  type="url"
                  name="meeting_link"
                  className="input-field"
                  value={formData.meeting_link}
                  onChange={handleChange}
                  placeholder="e.g. https://meet.google.com/abc-defg-hij"
                  required
                />
              </div>
            </div>
          ) : (
            <div className="input-container">
              <label className="input-label">Location / Address</label>
              <div className="input-wrapper">
                <MapPin className="input-icon" size={18} />
                <input
                  type="text"
                  name="meeting_link"
                  className="input-field"
                  value={formData.meeting_link}
                  onChange={handleChange}
                  placeholder="e.g. 123 Tech Park, Floor 4, Room A"
                  required
                />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <Button variant="outline" type="button" onClick={() => navigate(`/employer/applications/${applicationId}`)}>Cancel</Button>
            <Button type="submit" isLoading={scheduling} icon={Send}>Confirm & Send Invite</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default EmployerInterviewSchedulePage;
