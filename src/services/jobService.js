import api from './api';

export const jobService = {
  // Fetch all jobs, optionally filtered
  getJobs: async (filters = {}) => {
    const response = await api.get('/job_listings/', { params: filters });
    return response.data;
  },

  // Get a single job by ID
  getJobById: async (id) => {
    const response = await api.get(`/job_listings/${id}/`);
    return response.data;
  },

  // Create a new job (Employer only)
  createJob: async (jobData) => {
    const response = await api.post('/job_listings/', jobData);
    return response.data;
  },

  // Update a job (Employer only)
  updateJob: async (id, jobData) => {
    const response = await api.put(`/job_listings/${id}/`, jobData);
    return response.data;
  },

  // Delete a job (Employer only)
  deleteJob: async (id) => {
    const response = await api.delete(`/job_listings/${id}/`);
    return response.data;
  }
};
