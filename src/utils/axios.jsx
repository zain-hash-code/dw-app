/**
 * Axios Instance Configuration
 * 
 * Configures and exports a customized axios instance for making HTTP requests
 * to the Django backend API. Handles:
 * - Base URL configuration with /api/v0 prefix
 * - JWT authentication with Bearer tokens
 * - Automatic token refresh on 401 errors
 * - CSRF token handling for legacy endpoints
 * - HTTP/HTTPS protocol handling for local development
 * 
 * The instance includes request and response interceptors for authentication
 * and error handling.
 */

import axios from "axios";

/**
 * Get the base URL for API requests
 * 
 * Constructs the base URL from environment variables and ensures:
 * - Trailing slashes are removed
 * - HTTP is used for localhost (prevents HTTPS/HTTP mismatch)
 * - /api/v0 prefix is added if not present
 * 
 * @returns {string} Formatted base URL
 */
const getBaseURL = () => {
  let backendUrl = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";
  
  // Remove trailing slash
  backendUrl = backendUrl.replace(/\/$/, '');
  
  // Force HTTP for localhost to fix HTTPS/HTTP mismatch issues
  if (backendUrl.includes('localhost') || backendUrl.includes('127.0.0.1')) {
    backendUrl = backendUrl.replace(/^https:/, 'http:');
  }
  
  // Add /api/v0 prefix if not already present
  if (!backendUrl.endsWith('/api/v0')) {
    backendUrl = `${backendUrl}/api/v0`;
  }
  
  return backendUrl;
};

// Create axios instance with default configuration
const axiosInstance = axios.create({
  baseURL: getBaseURL(),
  withCredentials: true, // Include cookies in requests
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// Debug: Log the base URL being used
console.log('🌐 Axios base URL:', axiosInstance.defaults.baseURL);

/**
 * Request Interceptor
 * 
 * Adds authentication headers to outgoing requests:
 * - JWT Bearer token from localStorage
 * - CSRF token from cookies (for legacy endpoints)
 */
axiosInstance.interceptors.request.use(function (config) {
  // Add JWT token for Django API calls
  const accessToken = localStorage.getItem('access_token');
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
    console.log('🔑 Adding Bearer token to request:', config.url);
  } else {
    console.log('⚠️ No access token found for request:', config.url);
  }
  
  // Keep CSRF token for legacy endpoints if needed
  const token = document.cookie
    .split("; ")
    .find((row) => row.startsWith("XSRF-TOKEN="));
  config.headers["X-XSRF-TOKEN"] = token
    ? decodeURIComponent(token.split("=")[1])
    : "";
  return config;
});

/**
 * Response Interceptor
 * 
 * Handles authentication errors and automatic token refresh:
 * - On 401 errors, attempts to refresh the access token
 * - Retries the original request with the new token
 * - Redirects to login if refresh fails
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle JWT token refresh for 401 errors
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // Prevent infinite retry loops

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          // Dynamically import to avoid circular dependencies
          const { refreshAccessToken, tokenUtils } = await import('@/utils/api');
          const response = await refreshAccessToken(refreshToken);
          
          // Update tokens (preserve user role)
          const currentRole = tokenUtils.getUserRole();
          tokenUtils.setTokens(response.access, refreshToken, currentRole);
          
          // Retry the original request with new token
          originalRequest.headers.Authorization = `Bearer ${response.access}`;
          return axiosInstance(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, clear tokens and redirect to login
        const { tokenUtils } = await import('@/utils/api');
        tokenUtils.clearTokens();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
