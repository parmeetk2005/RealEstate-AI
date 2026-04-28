import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// JWT interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getProfile: () => api.get('/auth/me'),
};

// Dashboard
export const dashboardAPI = {
  getSummary: () => api.get('/dashboard/summary'),
  getTrends: () => api.get('/dashboard/trends'),
};

// Properties
export const propertiesAPI = {
  getAll: (params) => api.get('/properties', { params }),
  getById: (id) => api.get(`/properties/${id}`),
};

// Predictions
export const predictionsAPI = {
  predict: (features) => api.post('/predictions', features),
  getByProperty: (id) => api.get(`/predictions/${id}`),
};

// Bubble
export const bubbleAPI = {
  getAll: () => api.get('/bubble/all'),
  getByRegion: (region) => api.get(`/bubble/${region}`),
};

// Scenarios
export const scenariosAPI = {
  simulate: (params) => api.post('/scenarios', params),
};

// Economic
export const economicAPI = {
  getIndicators: () => api.get('/economic/indicators'),
  getByType: (type) => api.get(`/economic/indicators/${type}`),
};

export default api;
