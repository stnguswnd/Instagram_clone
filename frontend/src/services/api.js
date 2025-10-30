import axios from 'axios';
import { store } from '../store/store';
import { setTokens, logout } from '../store/authSlice';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Function to clear all auth headers from axios instance
export const clearAuthHeaders = () => {
  console.log('🧹 Clearing all auth headers from axios instance...');
  delete api.defaults.headers.common['Authorization'];
  delete api.defaults.headers['Authorization'];
  console.log('✅ Auth headers cleared');
};

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    console.log('📤 [Request Interceptor]', config.url);

    // Skip adding token for login/register endpoints
    const isAuthEndpoint = config.url?.includes('/api/auth/login') ||
                          config.url?.includes('/api/auth/register');

    if (isAuthEndpoint) {
      console.log('⚠️ Auth endpoint detected:', config.url);
      // Explicitly remove ALL Authorization headers
      delete config.headers.Authorization;
      delete config.headers.common?.Authorization;
      delete config.headers['Authorization'];
      console.log('🔓 Removed all auth headers for login/register');
      console.log('📋 Final headers:', JSON.stringify(config.headers, null, 2));
    } else {
      const state = store.getState();
      const token = state.auth.accessToken;

      if (token) {
        console.log('🔑 Adding token to request:', config.url);
        config.headers.Authorization = `Bearer ${token}`;
      } else {
        console.log('⚠️ No token available for request:', config.url);
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Skip auth flow for login/register endpoints
    const isAuthEndpoint = originalRequest.url?.includes('/api/auth/login') ||
                          originalRequest.url?.includes('/api/auth/register');

    // If error is 401 and we haven't tried to refresh yet
    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      try {
        const state = store.getState();
        const refreshToken = state.auth.refreshToken;

        if (!refreshToken) {
          console.log('❌ No refresh token, logging out...');
          store.dispatch(logout());
          window.location.href = '/';
          return Promise.reject(error);
        }

        // Attempt to refresh the token
        console.log('🔄 Attempting to refresh token...');
        const response = await axios.post(
          `${import.meta.env.VITE_API_URL || 'http://localhost:8080'}/api/auth/refresh`,
          { refreshToken }
        );

        const { accessToken, refreshToken: newRefreshToken } = response.data;

        // Update tokens in store
        store.dispatch(setTokens({
          accessToken,
          refreshToken: newRefreshToken || refreshToken
        }));

        console.log('✅ Token refreshed successfully');

        // Retry the original request with new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, logout user
        console.error('❌ Token refresh failed, logging out...');
        store.dispatch(logout());
        window.location.href = '/';
        return Promise.reject(refreshError);
      }
    }

    // For auth endpoints, just reject without triggering logout
    if (isAuthEndpoint && error.response?.status === 401) {
      console.log('⚠️ Login/Register failed with 401, but not triggering auto-logout');
    }

    return Promise.reject(error);
  }
);

export default api;
