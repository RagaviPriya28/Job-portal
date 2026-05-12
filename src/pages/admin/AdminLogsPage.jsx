import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import Card from '../../components/Card';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Activity, Clock, ShieldAlert, User, Briefcase, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await adminService.getLogs();
      setLogs(res.results || res);
    } catch (error) {
      toast.error('Failed to fetch audit logs');
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (action) => {
    if (action.includes('USER')) return <User size={16} />;
    if (action.includes('JOB')) return <Briefcase size={16} />;
    if (action.includes('APP')) return <FileText size={16} />;
    return <Activity size={16} />;
  };

  const getActionColor = (action) => {
    if (action.includes('CREATE') || action.includes('REGISTER')) return 'var(--success)';
    if (action.includes('DELETE') || action.includes('DEACTIVATE')) return 'var(--error)';
    if (action.includes('UPDATE')) return 'var(--primary)';
    return 'var(--secondary)';
  };

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="admin-page" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>System Audit Logs</h1>
          <p style={{ color: 'var(--text-muted)' }}>Chronological record of platform activities</p>
        </div>
      </div>

      <Card style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--bg-glass)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Timestamp</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Action</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>User</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Description</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>IP Address</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Clock size={14} />
                      {new Date(log.created_at).toLocaleString()}
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ 
                      display: 'inline-flex', alignItems: 'center', gap: '0.375rem', 
                      padding: '0.25rem 0.5rem', borderRadius: '4px',
                      fontSize: '0.75rem', fontWeight: '600',
                      background: `${getActionColor(log.action)}15`,
                      color: getActionColor(log.action)
                    }}>
                      {getActionIcon(log.action)}
                      {log.action}
                    </div>
                  </td>
                  <td style={{ padding: '1rem', fontWeight: '500', fontSize: '0.875rem' }}>
                    {log.user_email || 'System'}
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>
                    {log.description}
                  </td>
                  <td style={{ padding: '1rem', color: 'var(--text-dim)', fontSize: '0.75rem', fontFamily: 'monospace' }}>
                    {log.ip_address || 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {logs.length === 0 && (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No audit logs found.
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default AdminLogsPage;
