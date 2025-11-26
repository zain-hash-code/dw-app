import axios from "axios";

// Ensure baseURL includes /api/v0 and uses HTTP for local development
const getBaseURL = () => {
  let backendUrl = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";
  
  // Remove trailing slash
  backendUrl = backendUrl.replace(/\/$/, '');
  
  // Force HTTP for localhost (fix HTTPS/HTTP mismatch)
  if (backendUrl.includes('localhost') || backendUrl.includes('127.0.0.1')) {
    backendUrl = backendUrl.replace(/^https:/, 'http:');
  }
  
  // Add /api/v0 if not already present
  if (!backendUrl.endsWith('/api/v0')) {
    backendUrl = `${backendUrl}/api/v0`;
  }
  
  return backendUrl;
};

const axiosInstance = axios.create({
  baseURL: getBaseURL(),
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// Debug: Log the base URL being used
console.log('🌐 Axios base URL:', axiosInstance.defaults.baseURL);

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

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle JWT token refresh for 401 errors
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          // Import refreshAccessToken function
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
