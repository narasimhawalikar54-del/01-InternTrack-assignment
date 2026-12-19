import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const extractErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please try again.';
  }
  if (!error.response) {
    return 'Unable to reach the server. Please verify the backend is running.';
  }
  return error.message || 'An unexpected error occurred.';
};

export const applicationService = {
  getAll: async (params = {}) => {
    const response = await apiClient.get('/applications', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/applications/${id}`);
    return response.data;
  },

  create: async (payload) => {
    const response = await apiClient.post('/applications', payload);
    return response.data;
  },

  update: async (id, payload) => {
    const response = await apiClient.put(`/applications/${id}`, payload);
    return response.data;
  },

  remove: async (id) => {
    const response = await apiClient.delete(`/applications/${id}`);
    return response.data;
  },

  getStats: async () => {
    const response = await apiClient.get('/applications/stats');
    return response.data;
  },

  getHealth: async () => {
    const response = await apiClient.get('/health');
    return response.data;
  },
};

export default apiClient;
