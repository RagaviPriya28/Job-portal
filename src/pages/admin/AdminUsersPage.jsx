import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import Card from '../../components/Card';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { Mail, Briefcase, User as UserIcon, Calendar, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminService.getUsers();
      setUsers(res.results || res);
    } catch (error) {
      toast.error('Failed to fetch users');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    try {
      await adminService.updateUserStatus(userId, { is_active: !currentStatus });
      toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
      fetchUsers();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="admin-page" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>User Management</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage Candidates and Employers</p>
        </div>
      </div>

      <Card style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--bg-glass)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Name</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Contact</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Role</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Status</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ 
                        width: '36px', height: '36px', 
                        borderRadius: '50%', background: 'var(--primary)', 
                        color: 'white', display: 'flex', alignItems: 'center', 
                        justifyContent: 'center', fontWeight: 'bold' 
                      }}>
                        {user.name ? user.name.charAt(0).toUpperCase() : <UserIcon size={18}/>}
                      </div>
                      <span style={{ fontWeight: '500' }}>{user.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
                      <Mail size={16} />
                      <span style={{ fontSize: '0.875rem' }}>{user.email}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <StatusBadge status={user.role} />
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {user.is_active ? (
                      <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem', fontWeight: '500' }}>
                        <CheckCircle size={16} /> Active
                      </span>
                    ) : (
                      <span style={{ color: 'var(--error)', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem', fontWeight: '500' }}>
                        <XCircle size={16} /> Inactive
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <Button 
                      variant={user.is_active ? 'danger' : 'success'} 
                      size="sm"
                      onClick={() => handleToggleStatus(user.id, user.is_active)}
                    >
                      {user.is_active ? 'Deactivate' : 'Activate'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {users.length === 0 && (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No users found.
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default AdminUsersPage;
