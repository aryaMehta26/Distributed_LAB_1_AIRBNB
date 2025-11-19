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

// Store reference will be set after store is created (to avoid circular dependency)
let storeRef = null;

// Function to setup interceptors after store is created
export function setupApiInterceptors(store) {
  storeRef = store;
  
  // Request interceptor for auth token
  // Gets token from Redux store (which syncs with localStorage)
  api.interceptors.request.use(
    (config) => {
      // Get token from Redux store or localStorage
      const token = storeRef 
        ? storeRef.getState().auth.token || localStorage.getItem('token')
        : localStorage.getItem('token');
      
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor to handle 401 errors (unauthorized)
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        // Token is invalid, clear auth state synchronously
        // Using action type string to avoid circular dependency
        if (storeRef) {
          storeRef.dispatch({ type: 'auth/clearAuth' });
        }
        delete api.defaults.headers.common['Authorization'];
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
      return Promise.reject(error);
    }
  );
}

export default api;
