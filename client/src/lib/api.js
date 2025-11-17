import axios from 'axios';

// Get API URLs from environment variables (fallback to localhost for development)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const AI_API_URL = import.meta.env.VITE_AI_API_URL || 'http://localhost:8001';

// Main backend API (Python FastAPI)
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// AI Agent API
export const aiApi = axios.create({
  baseURL: AI_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
