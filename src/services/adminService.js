import api from './api';

export const adminService = {
  // Get dashboard metrics
  getMetrics: async () => {
    const response = await api.get('/admin_dashboard/metrics');
    return response.data;
  },

  // User management
  getUsers: async (filters = {}) => {
    const response = await api.get('/admin_dashboard/users', { params: filters });
    return response.data;
  },
  
  updateUserStatus: async (userId, data) => {
    const response = await api.patch(`/admin_dashboard/users/${userId}/status`, data);
    return response.data;
  },

  // Job moderation
  getJobs: async (filters = {}) => {
    const response = await api.get('/admin_dashboard/jobs', { params: filters });
    return response.data;
  },
  
  updateJobStatus: async (jobId, data) => {
    const response = await api.patch(`/admin_dashboard/job_listings/${jobId}/status`, data);
    return response.data;
  },

  // Application monitoring
  getApplications: async (filters = {}) => {
    const response = await api.get('/admin_dashboard/applications', { params: filters });
    return response.data;
  },

  // Analytics
  getJobAnalytics: async (filters = {}) => {
    const response = await api.get('/admin_dashboard/analytics/jobs', { params: filters });
    return response.data;
  },
  
  getApplicationAnalytics: async (filters = {}) => {
    const response = await api.get('/admin_dashboard/analytics/applications', { params: filters });
    return response.data;
  },

  // Audit logs
  getLogs: async (filters = {}) => {
    const response = await api.get('/admin_dashboard/logs', { params: filters });
    return response.data;
  }
};
