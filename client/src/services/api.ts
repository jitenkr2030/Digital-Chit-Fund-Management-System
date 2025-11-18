import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { toast } from 'react-toastify';
import { store } from '../store/store';
import { logout, clearError } from '../store/slices/authSlice';
import type { APIResponse } from '../types';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const state = store.getState();
    const token = state.auth.token;
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add request ID for tracking
    config.headers['X-Request-ID'] = Date.now().toString();

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse<APIResponse>) => {
    // Handle successful response
    const { success, message } = response.data;
    
    if (success && message && response.config.method !== 'get') {
      toast.success(message, {
        position: 'top-right',
        autoClose: 3000,
      });
    }

    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 errors (unauthorized)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      // Clear auth state and redirect to login
      store.dispatch(logout());
      
      // Only redirect if not already on auth pages
      if (!window.location.pathname.startsWith('/auth')) {
        window.location.href = '/auth/login';
      }
      
      return Promise.reject(error);
    }

    // Handle 403 errors (forbidden)
    if (error.response?.status === 403) {
      toast.error('You do not have permission to perform this action', {
        position: 'top-right',
        autoClose: 5000,
      });
    }

    // Handle 404 errors
    if (error.response?.status === 404) {
      toast.error('The requested resource was not found', {
        position: 'top-right',
        autoClose: 5000,
      });
    }

    // Handle 429 errors (rate limit)
    if (error.response?.status === 429) {
      toast.error('Too many requests. Please try again later', {
        position: 'top-right',
        autoClose: 5000,
      });
    }

    // Handle 500 errors (server error)
    if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later', {
        position: 'top-right',
        autoClose: 5000,
      });
    }

    // Handle network errors
    if (!error.response) {
      toast.error('Network error. Please check your connection', {
        position: 'top-right',
        autoClose: 5000,
      });
    }

    // Handle validation errors
    if (error.response?.status === 400 && error.response?.data?.details) {
      if (Array.isArray(error.response.data.details)) {
        error.response.data.details.forEach((detail: any) => {
          toast.error(detail.msg || detail.message, {
            position: 'top-right',
            autoClose: 5000,
          });
        });
      } else {
        toast.error(error.response.data.error || 'Validation error', {
          position: 'top-right',
          autoClose: 5000,
        });
      }
    }

    // Set error in auth state if there's an auth error
    if (error.response?.status === 401 || error.response?.status === 403) {
      store.dispatch(clearError());
    }

    return Promise.reject(error);
  }
);

// API utility functions
export const apiUtils = {
  // Generic GET request
  get: async <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    const response = await api.get(url, config);
    return response.data;
  },

  // Generic POST request
  post: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    const response = await api.post(url, data, config);
    return response.data;
  },

  // Generic PUT request
  put: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    const response = await api.put(url, data, config);
    return response.data;
  },

  // Generic PATCH request
  patch: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    const response = await api.patch(url, data, config);
    return response.data;
  },

  // Generic DELETE request
  delete: async <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    const response = await api.delete(url, config);
    return response.data;
  },

  // File upload
  upload: async <T = any>(url: string, formData: FormData, config?: AxiosRequestConfig): Promise<T> => {
    const response = await api.post(url, formData, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config?.headers,
      },
    });
    return response.data;
  },

  // Download file
  download: async (url: string, filename?: string): Promise<void> => {
    const response = await api.get(url, {
      responseType: 'blob',
    });

    // Create blob link to download
    const blob = new Blob([response.data]);
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = filename || 'download';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(link.href);
  },

  // Health check
  health: async (): Promise<any> => {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      console.error('Health check failed:', error);
      throw error;
    }
  },

  // Cancel request
  cancelRequest: () => {
    // This would typically use axios cancellation tokens
    // Implementation depends on specific requirements
  },
};

// Request queue for managing multiple requests
class RequestQueue {
  private requests: Map<string, Promise<any>> = new Map();

  add(key: string, request: Promise<any>): Promise<any> {
    if (this.requests.has(key)) {
      return this.requests.get(key)!;
    }

    const promise = request.finally(() => {
      this.requests.delete(key);
    });

    this.requests.set(key, promise);
    return promise;
  }

  clear(): void {
    this.requests.clear();
  }
}

export const requestQueue = new RequestQueue();

// Export configured axios instance
export default api;