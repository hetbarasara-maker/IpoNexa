import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ipo_nexa_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const ipoApi = {
  getAll: (params) => api.get('/ipos', { params }).then((r) => r.data),
  getSummary: () => api.get('/ipos/summary').then((r) => r.data),
  getBySlug: (slug) => api.get(`/ipos/${slug}`).then((r) => r.data),
  checkAllotment: (payload) => api.post('/ipos/allotment/check', payload).then((r) => r.data),
};

export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
  toggleWatchlist: (ipoId) => api.post(`/auth/watchlist/${ipoId}`).then((r) => r.data),
};

export default api;
