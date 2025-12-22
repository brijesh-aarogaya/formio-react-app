/**
 * API Service
 * HTTP client for backend communication
 * Similar to Flutter's DioClient
 */

import axios from 'axios';

// Create axios instance
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response.data;
  },
  (error) => {
    console.error('API Error:', error.response?.status, error.response?.data);
    
    // Handle common errors
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

/**
 * API methods
 */
export const api = {
  // Form Definitions
  getFormSchemaByCode: async (code, domain) => {
    return apiClient.get(`/form-definitions/${code}`, {
      params: { domain }
    });
  },

  // Form Submissions
  submitForm: async (body) => {
    return apiClient.post('/form-submissions', body);
  },

  updateForm: async (id, body) => {
    return apiClient.put(`/form-submissions/${id}`, body);
  },

  getSubmittedFormList: async (query) => {
    return apiClient.get('/form-submissions', {
      params: query
    });
  },

  getFormById: async (id) => {
    return apiClient.get(`/form-submissions/${id}`);
  }
};

export default apiClient;
