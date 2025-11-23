import axios from 'axios';

const BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000/api/v0';

// Create axios instance for Django API calls
const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Token management utilities
export const tokenUtils = {
  getAccessToken: () => localStorage.getItem('access_token'),
  getRefreshToken: () => localStorage.getItem('refresh_token'),
  getUserRole: () => localStorage.getItem('user_role'),
  setTokens: (accessToken, refreshToken, userRole = null) => {
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('refresh_token', refreshToken);
    if (userRole) {
      localStorage.setItem('user_role', userRole);
    }
  },
  setUserRole: (role) => {
    localStorage.setItem('user_role', role);
  },
  clearTokens: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_role');
  },
};

// Add request interceptor to include access token
apiClient.interceptors.request.use(
  (config) => {
    const token = tokenUtils.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Admin login - Get token for admin
 * @param {string} email - Admin email
 * @param {string} password - Admin password
 * @returns {Promise} Response with access and refresh tokens
 */
export const adminLogin = async (email, password) => {
  try {
    const response = await apiClient.post('/admin/token', {
      email,
      password,
    });
    
    const { access, refresh } = response.data;
    tokenUtils.setTokens(access, refresh, 'admin');
    
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Instructor login - Get token for instructor
 * @param {string} email - Instructor email
 * @param {string} password - Instructor password
 * @returns {Promise} Response with access and refresh tokens
 */
export const instructorLogin = async (email, password) => {
  try {
    const response = await apiClient.post('/instructor/token', {
      email,
      password,
    });
    
    const { access, refresh } = response.data;
    tokenUtils.setTokens(access, refresh, 'instructor');
    
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Refresh access token using refresh token
 * @param {string} refreshToken - Refresh token
 * @returns {Promise} Response with new access token
 */
export const refreshAccessToken = async (refreshToken) => {
  try {
    const response = await axios.post(`${BASE_URL}/token/refresh`, {
      refresh: refreshToken,
    });
    
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Logout user and invalidate tokens
 * @returns {Promise} Response from logout endpoint
 */
export const logout = async () => {
  try {
    const response = await apiClient.post('/logout');
    tokenUtils.clearTokens();
    return response.data;
  } catch (error) {
    // Even if logout fails on backend, clear local tokens
    tokenUtils.clearTokens();
    throw error.response?.data || error;
  }
};

export default apiClient;
