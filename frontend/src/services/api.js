/**
 * API Service
 * Centralised Axios instance with auth interceptors
 */

import axios from 'axios';

const BASE_URL =
  process.env.REACT_APP_API_URL ||
  "https://skillbridge-backend-hygo.onrender.com";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000, // 60s for AI calls
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request Interceptor: attach JWT ──────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sb_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor: handle 401 ────────────────────────
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('sb_token');
      localStorage.removeItem('sb_user');
      window.location.href = '/login';
    }
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';
    return Promise.reject(new Error(message));
  }
);

// ─── Auth ─────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login:    (data) => api.post('/api/auth/login', data),
  getMe:    ()     => api.get('/api/auth/me'),
  updateProfile: (data) => api.put('/api/auth/profile', data),
};

// ─── Roadmap ──────────────────────────────────────────────────
export const roadmapAPI = {
  generate:      (company) => api.post('/api/roadmap/generate', { company }),
  getCompanies:  ()        => api.get('/api/roadmap/companies'),
};

// ─── Questions ────────────────────────────────────────────────
export const questionAPI = {
  generate: (data) => api.post('/api/questions/generate', data),
  getDailyChallenge: () => api.get('/api/questions/daily-challenge'),
  submitDailyChallenge: (answer) =>
    api.post('/api/questions/daily-challenge/submit', { answer }),
};

// ─── Tests ────────────────────────────────────────────────────
export const testAPI = {
  start:   (data)         => api.post('/api/tests/start', data),
  submit:  (testId, data) => api.post(`/api/tests/${testId}/submit`, data),
  getTest: (testId)       => api.get(`/api/tests/${testId}`),
  history: (params)       => api.get('/api/tests/history', { params }),
};

// ─── Results ──────────────────────────────────────────────────
export const resultAPI = {
  getResult: (testId) => api.get(`/api/results/${testId}`),
  history:   (params) => api.get('/api/results/history', { params }),
};

// ─── Dashboard ────────────────────────────────────────────────
export const dashboardAPI = {
  stats: () => api.get('/api/dashboard/stats'),
};

// ─── Leaderboard ──────────────────────────────────────────────
export const leaderboardAPI = {
  get: (limit) => api.get('/api/leaderboard', { params: { limit } }),
};

export default api;