import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import Card from '../../components/Card';
import LoadingSpinner from '../../components/LoadingSpinner';
import { BarChart as BarChartIcon, TrendingUp, PieChart as PieChartIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';

const AdminAnalyticsPage = () => {
  const [jobData, setJobData] = useState([]);
  const [appData, setAppData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [jobsRes, appsRes] = await Promise.all([
        adminService.getJobAnalytics(),
        adminService.getApplicationAnalytics()
      ]);
      setJobData(jobsRes);
      setAppData(appsRes);
    } catch (error) {
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  const COLORS = ['#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#8b5cf6'];

  return (
    <div className="admin-page" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Platform Analytics</h1>
          <p style={{ color: 'var(--text-muted)' }}>Visualize job and application trends over time</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        
        {/* Job Postings Trend */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div className="icon-wrapper primary"><TrendingUp size={20} /></div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Job Postings Trend</h3>
          </div>
          
          <div style={{ height: '300px', width: '100%' }}>
            {jobData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={jobData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis dataKey="date" stroke="var(--text-muted)" />
                  <YAxis stroke="var(--text-muted)" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-glass)', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="count" name="New Jobs" stroke="var(--primary)" activeDot={{ r: 8 }} strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                Not enough data for job trends
              </div>
            )}
          </div>
        </Card>

        {/* Application Volume */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div className="icon-wrapper secondary"><BarChartIcon size={20} /></div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Application Volume</h3>
          </div>
          
          <div style={{ height: '300px', width: '100%' }}>
            {appData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={appData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis dataKey="date" stroke="var(--text-muted)" />
                  <YAxis stroke="var(--text-muted)" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-glass)', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  />
                  <Legend />
                  <Bar dataKey="count" name="Applications Submitted" fill="var(--secondary)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                Not enough data for application volume
              </div>
            )}
          </div>
        </Card>

      </div>
    </div>
  );
};

export default AdminAnalyticsPage;
