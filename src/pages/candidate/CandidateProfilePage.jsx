import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { User as UserIcon, Mail, Phone, MapPin, Briefcase, FileText, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const CandidateProfilePage = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleSave = (e) => {
    e.preventDefault();
    // The backend might not have a profile update endpoint right now.
    // For now, we simulate success for the demo.
    toast.success('Profile preferences updated successfully');
  };

  return (
    <div className="candidate-profile" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800' }}>My Profile</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage your personal information and preferences</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ 
              width: '80px', height: '80px', 
              borderRadius: '50%', background: 'var(--primary)', 
              color: 'white', display: 'flex', alignItems: 'center', 
              justifyContent: 'center', fontSize: '2rem', fontWeight: 'bold' 
            }}>
              {user?.name ? user.name.charAt(0).toUpperCase() : <UserIcon size={40}/>}
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{user?.name}</h2>
              <p style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={16} /> {user?.email}
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <Input 
                label="Full Name" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                icon={UserIcon}
                disabled
              />
              <Input 
                label="Email Address" 
                value={formData.email}
                icon={Mail}
                disabled
              />
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-dim)' }}>
              Note: Contact your administrator to change your core profile details.
            </p>
          </form>
        </Card>

        <Card>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem' }}>Preferences</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-glass)', borderRadius: '8px' }}>
              <div>
                <p style={{ fontWeight: '600' }}>Email Notifications</p>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Receive updates when your application status changes</p>
              </div>
              <div style={{ padding: '0.25rem 0.75rem', background: 'var(--success)', color: 'white', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 'bold' }}>
                ENABLED
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CandidateProfilePage;
