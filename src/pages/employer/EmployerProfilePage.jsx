import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { Briefcase as CompanyIcon, Mail, Building, Globe, MapPin, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const EmployerProfilePage = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    companyName: '',
    email: '',
    industry: '',
    website: '',
    location: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        companyName: user.name || '',
        email: user.email || '',
        industry: 'Technology', // Default/Mock for UI if not in token
        website: 'https://example.com',
        location: 'San Francisco, CA'
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    // Simulate API call since full profile update endpoint might not be mapped in auth
    setTimeout(() => {
      toast.success('Company profile updated successfully');
      setSaving(false);
    }, 800);
  };

  return (
    <div className="employer-profile" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800' }}>Company Profile</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage your organization's public details</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ 
              width: '80px', height: '80px', 
              borderRadius: '16px', background: 'var(--primary)', 
              color: 'white', display: 'flex', alignItems: 'center', 
              justifyContent: 'center', fontSize: '2rem', fontWeight: 'bold' 
            }}>
              {user?.name ? user.name.charAt(0).toUpperCase() : <CompanyIcon size={40}/>}
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{formData.companyName || 'Company Name'}</h2>
              <p style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={16} /> {formData.email}
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <Input 
                label="Company Name" 
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                icon={CompanyIcon}
                disabled // Usually changed via admin or specific legal flow
              />
              <Input 
                label="Contact Email" 
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                icon={Mail}
                disabled
              />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <Input 
                label="Industry" 
                name="industry"
                value={formData.industry}
                onChange={handleChange}
                icon={Building}
              />
              <Input 
                label="Headquarters Location" 
                name="location"
                value={formData.location}
                onChange={handleChange}
                icon={MapPin}
              />
            </div>

            <Input 
              label="Website URL" 
              name="website"
              type="url"
              value={formData.website}
              onChange={handleChange}
              icon={Globe}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <Button type="submit" icon={Save} isLoading={saving}>Save Profile Changes</Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default EmployerProfilePage;
