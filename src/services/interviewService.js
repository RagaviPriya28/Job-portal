import api from './api';

export const interviewService = {
  // Get all interviews
  getInterviews: async (filters = {}) => {
    const response = await api.get('/interview_management/', { params: filters });
    return response.data;
  },

  // Get a single interview
  getInterviewById: async (id) => {
    const response = await api.get(`/interview_management/${id}/`);
    return response.data;
  },

  // Schedule an interview (Employer only)
  scheduleInterview: async (interviewData) => {
    const response = await api.post('/interview_management/', interviewData);
    return response.data;
  },

  // Update an interview
  updateInterview: async (id, interviewData) => {
    const response = await api.put(`/interview_management/${id}/`, interviewData);
    return response.data;
  },
  
  // Delete an interview
  deleteInterview: async (id) => {
    const response = await api.delete(`/interview_management/${id}/`);
    return response.data;
  }
};
