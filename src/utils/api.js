/**
 * @fileoverview API client configuration and authentication utilities.
 * 
 * This module provides a configured Axios instance for making API calls to the Django backend,
 * along with token management utilities for handling JWT authentication. It includes request
 * interceptors for automatic token injection and functions for admin/instructor login.
 * 
 * @module utils/api
 */

import axios from 'axios';

/**
 * Base URL for the Django backend API.
 * Uses environment variable or defaults to local development server.
 * @constant {string}
 */
const BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000/api/v0';

/**
 * Configured Axios instance for Django API calls.
 * Automatically includes JSON content-type header and base URL.
 * @constant {import('axios').AxiosInstance}
 */
const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Token management utilities for handling JWT authentication tokens.
 * Provides methods to get, set, and clear access/refresh tokens and user roles
 * from localStorage.
 * 
 * @namespace tokenUtils
 */
export const tokenUtils = {
  /**
   * Retrieves the access token from localStorage.
   * @returns {string|null} The access token or null if not found
   */
  getAccessToken: () => localStorage.getItem('access_token'),
  
  /**
   * Retrieves the refresh token from localStorage.
   * @returns {string|null} The refresh token or null if not found
   */
  getRefreshToken: () => localStorage.getItem('refresh_token'),
  
  /**
   * Retrieves the user role from localStorage.
   * @returns {string|null} The user role ('admin' or 'instructor') or null if not found
   */
  getUserRole: () => localStorage.getItem('user_role'),
  
  /**
   * Stores authentication tokens and optionally user role in localStorage.
   * @param {string} accessToken - JWT access token
   * @param {string} refreshToken - JWT refresh token
   * @param {string|null} [userRole=null] - User role ('admin' or 'instructor')
   */
  setTokens: (accessToken, refreshToken, userRole = null) => {
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('refresh_token', refreshToken);
    if (userRole) {
      localStorage.setItem('user_role', userRole);
    }
  },
  
  /**
   * Updates the user role in localStorage.
   * @param {string} role - User role ('admin' or 'instructor')
   */
  setUserRole: (role) => {
    localStorage.setItem('user_role', role);
  },
  
  /**
   * Removes all authentication tokens and user role from localStorage.
   * Used during logout to clear user session data.
   */
  clearTokens: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_role');
  },
};

/**
 * Request interceptor that automatically adds the JWT access token to all API requests.
 * Retrieves the token from localStorage and adds it to the Authorization header.
 * 
 * @param {import('axios').InternalAxiosRequestConfig} config - Axios request configuration
 * @returns {import('axios').InternalAxiosRequestConfig} Modified request configuration
 */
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
 * Authenticates an admin user and retrieves JWT tokens.
 * Stores the access token, refresh token, and user role in localStorage.
 * 
 * @async
 * @param {string} email - Admin email address
 * @param {string} password - Admin password
 * @returns {Promise<{access: string, refresh: string}>} Object containing access and refresh tokens
 * @throws {Object} Error object from the API response or network error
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
 * Authenticates an instructor user and retrieves JWT tokens.
 * Stores the access token, refresh token, and user role in localStorage.
 * 
 * @async
 * @param {string} email - Instructor email address
 * @param {string} password - Instructor password
 * @returns {Promise<{access: string, refresh: string}>} Object containing access and refresh tokens
 * @throws {Object} Error object from the API response or network error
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
 * Refreshes the access token using a valid refresh token.
 * This function does not use the apiClient instance to avoid interceptor issues.
 * 
 * @async
 * @param {string} refreshToken - Valid JWT refresh token
 * @returns {Promise<{access: string}>} Object containing the new access token
 * @throws {Object} Error object from the API response or network error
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
 * Logs out the current user and invalidates their tokens.
 * Clears all authentication data from localStorage regardless of API response.
 * 
 * @async
 * @returns {Promise<Object>} Response data from the logout endpoint
 * @throws {Object} Error object from the API response or network error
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

/**
 * Configured Axios instance for making authenticated API calls to the Django backend.
 * Includes automatic token injection via request interceptor.
 * 
 * @type {import('axios').AxiosInstance}
 */
export default apiClient;
