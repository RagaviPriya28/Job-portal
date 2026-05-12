import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Search, MapPin, Briefcase, DollarSign, Filter, ChevronRight } from 'lucide-react';

const JobSearchPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await api.get('/job_listings/');
      setJobs(response.data.results || response.data);
    } catch (error) {
      console.error('Failed to fetch jobs', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.employer_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="job-search-page">
      <div style={{ marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '900', marginBottom: '1rem' }}>Find Your <span className="gradient-text">Next Role</span></h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ flex: 1 }}>
            <Input 
              placeholder="Search by title, location, or company..." 
              icon={Search}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" icon={Filter}>Filters</Button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {filteredJobs.map((job) => (
          <Card 
            key={job.id} 
            title={job.title} 
            subtitle={job.employer_name}
            interactive
            onClick={() => navigate(`/candidate/jobs/${job.id}`)}
            footer={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  {new Date(job.created_at).toLocaleDateString()}
                </span>
                <Button size="sm" icon={ChevronRight} variant="ghost" onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/candidate/jobs/${job.id}`);
                }}>
                  View Details
                </Button>
              </div>
            }
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                <MapPin size={16} /> {job.location}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                <Briefcase size={16} /> {job.job_type}
              </div>
              {job.salary_range && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  <DollarSign size={16} /> {job.salary_range}
                </div>
              )}
              <p style={{ 
                fontSize: '0.875rem', 
                color: 'var(--text-dim)', 
                marginTop: '0.5rem',
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}>
                {job.description}
              </p>
            </div>
          </Card>
        ))}
      </div>
      
      {filteredJobs.length === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <h3>No jobs found matching your criteria.</h3>
        </div>
      )}
    </div>
  );
};

export default JobSearchPage;
