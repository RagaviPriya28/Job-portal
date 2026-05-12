import api from './api';

export const applicationService = {
  // Get applications (Candidates see their own, Employers see applications for their jobs)
  getApplications: async (filters = {}) => {
    const response = await api.get('/job_applications/', { params: filters });
    return response.data;
  },

  // Get applications for a specific job (Employer only)
  getApplicationsForJob: async (jobId, filters = {}) => {
    const response = await api.get(`/job_applications/job/${jobId}/`, { params: filters });
    return response.data;
  },

  // Get a single application by ID
  getApplicationById: async (id) => {
    const response = await api.get(`/job_applications/${id}/`);
    return response.data;
  },

  // Apply for a job (Candidate only)
  applyForJob: async (jobId, applicationData) => {
    // Determine if we need to send as FormData (if it includes files)
    const isFormData = applicationData instanceof FormData;
    const config = isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
    
    const response = await api.post(`/job_listings/${jobId}/apply/`, applicationData, config);
    return response.data;
  },

  // Update application status (Employer only)
  updateStatus: async (applicationId, status, additionalData = {}) => {
    const payload = { status, ...additionalData };
    const response = await api.patch(`/job_applications/${applicationId}/status/`, payload);
    return response.data;
  }
};
