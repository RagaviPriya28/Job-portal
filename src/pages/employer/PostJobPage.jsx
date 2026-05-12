import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobService } from '../../services/jobService';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Textarea from '../../components/Textarea';
import { Send, Briefcase, MapPin, DollarSign, Type } from 'lucide-react';
import toast from 'react-hot-toast';

const PostJobPage = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    skills: '',
    location: '',
    company_name: '',
    about_company: '',
    is_active: true
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await jobService.createJob(formData);
      toast.success('Job posted successfully!');
      navigate('/employer/jobs');
    } catch (error) {
      toast.error('Failed to post job. Please try again.');
      console.error('Failed to post job', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="post-job-page" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '2rem' }}>Post a New Job</h1>
      
      <Card>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Input
            label="Job Title"
            name="title"
            placeholder="e.g. Senior Frontend Developer"
            value={formData.title}
            onChange={handleChange}
            icon={Briefcase}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <Input
              label="Company Name"
              name="company_name"
              placeholder="e.g. Acme Corp"
              value={formData.company_name}
              onChange={handleChange}
              icon={Briefcase}
              required
            />
            <Input
              label="Location"
              name="location"
              placeholder="e.g. New York, Remote"
              value={formData.location}
              onChange={handleChange}
              icon={MapPin}
              required
            />
          </div>

          <div className="input-container">
            <label className="input-label">Job Description</label>
            <textarea
              name="description"
              className="input-field"
              placeholder="Describe the role and responsibilities..."
              rows={6}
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
              placeholder="e.g. React, Node.js, 5+ years experience..."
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
              placeholder="Tell candidates about your company culture and mission..."
              rows={4}
              value={formData.about_company}
              onChange={handleChange}
              style={{ width: '100%', resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <Button variant="outline" type="button" onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit" isLoading={loading} icon={Send}>Post Job Listing</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default PostJobPage;
