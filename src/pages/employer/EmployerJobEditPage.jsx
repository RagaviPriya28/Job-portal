import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobService } from '../../services/jobService';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Card from '../../components/Card';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Send, Briefcase, MapPin, DollarSign, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const EmployerJobEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    skills: '',
    location: '',
    company_name: '',
    about_company: '',
    is_active: true
  });

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    setLoading(true);
    try {
      const data = await jobService.getJobById(id);
      setFormData({
        title: data.title || '',
        description: data.description || '',
        skills: data.skills || '',
        location: data.location || '',
        company_name: data.company_name || '',
        about_company: data.about_company || '',
        is_active: data.is_active !== undefined ? data.is_active : true
      });
    } catch (error) {
      toast.error('Failed to load job details');
      navigate('/employer/jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await jobService.updateJob(id, formData);
      toast.success('Job updated successfully!');
      navigate('/employer/jobs');
    } catch (error) {
      toast.error('Failed to update job.');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="employer-job-edit" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <Button 
        variant="ghost" 
        icon={ArrowLeft} 
        onClick={() => navigate(`/employer/jobs/${id}`)}
        style={{ marginBottom: '1.5rem', paddingLeft: 0 }}
      >
        Back to Job Details
      </Button>

      <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '2rem' }}>Edit Job Posting</h1>
      
      <Card>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Input
            label="Job Title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            icon={Briefcase}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <Input
              label="Company Name"
              name="company_name"
              value={formData.company_name}
              onChange={handleChange}
              icon={Briefcase}
              required
            />
            <Input
              label="Location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              icon={MapPin}
              required
            />
          </div>

          <div className="input-container" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem', background: 'var(--bg-glass)', borderRadius: '8px' }}>
            <input 
              type="checkbox" 
              id="is_active" 
              name="is_active" 
              checked={formData.is_active} 
              onChange={handleChange} 
              style={{ width: '1.25rem', height: '1.25rem', cursor: 'pointer' }}
            />
            <label htmlFor="is_active" style={{ fontWeight: '600', cursor: 'pointer' }}>Job is currently Active (visible to candidates)</label>
          </div>

          <div className="input-container">
            <label className="input-label">Job Description</label>
            <textarea
              name="description"
              className="input-field"
              rows={8}
              value={formData.description}
              onChange={handleChange}
              required
              style={{ width: '100%', resize: 'vertical' }}
            />
          </div>

          <div className="input-container">
            <label className="input-label">Skills / Requirements</label>
            <textarea
              name="skills"
              className="input-field"
              rows={4}
              value={formData.skills}
              onChange={handleChange}
              required
              style={{ width: '100%', resize: 'vertical' }}
            />
          </div>

          <div className="input-container">
            <label className="input-label">About Company</label>
            <textarea
              name="about_company"
              className="input-field"
              rows={4}
              value={formData.about_company}
              onChange={handleChange}
              style={{ width: '100%', resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <Button variant="outline" type="button" onClick={() => navigate(`/employer/jobs/${id}`)}>Cancel</Button>
            <Button type="submit" isLoading={saving} icon={Send}>Save Changes</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default EmployerJobEditPage;
