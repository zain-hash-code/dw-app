/**
 * @fileoverview User Store - Zustand State Management
 * 
 * This store manages user authentication state and operations for the application.
 * It handles login/logout for both instructors and admins, session verification,
 * CSRF token management, and password reset functionality. Uses Django REST
 * Framework authentication with JWT tokens.
 * 
 * @module services/stores/userStore
 */

import axios from "axios";
import axiosInstance from "@/utils/axios";
import { adminLogin as apiAdminLogin, instructorLogin as apiInstructorLogin, logout as apiLogout, tokenUtils } from "@/utils/api";
import { create } from "zustand";

// Enable credentials for CSRF cookie handling
axiosInstance.defaults.withCredentials = true;

const backendUrl = import.meta.env.VITE_BACKEND_URL;

/**
 * User authentication store
 * Manages user state, authentication, and session verification
 */
const useUserStore = create((set, get) => ({
  // ============================================================================
  // STATE
  // ============================================================================
  
  /** @type {Object|null} Current authenticated user object */
  user: null,
  
  /** @type {Object} Validation errors from authentication attempts */
  errors: {},
  
  /** @type {boolean} Loading state for async operations */
  loading: false,
  
  /** @type {string|null} Current operation status */
  status: null,
  
  /** @type {boolean} Whether the user session has been verified */
  sessionVerified: false,
  
  /** @type {string|null} Current user role ('instructor' or 'admin') */
  userRole: tokenUtils.getUserRole(), // Initialize from localStorage

  // ============================================================================
  // CSRF TOKEN MANAGEMENT
  // ============================================================================
  
  /**
   * Fetch CSRF token from backend
   * Required for Laravel Sanctum authentication
   * @returns {Promise<void>}
   */
  csrf: () => axiosInstance.get(`${backendUrl}/sanctum/csrf-cookie`),

  // ============================================================================
  // USER DATA RETRIEVAL
  // ============================================================================
  
  /**
   * Fetch current authenticated user data
   * Verifies the session and retrieves user information
   * @returns {Promise<Object|undefined>} User data if successful, undefined if failed
   */
  getUser: async () => {
    try {
      // Debug: Check if token exists
      const token = localStorage.getItem('access_token');
      const userRole = tokenUtils.getUserRole();
      
      const { data } = await axiosInstance.get('/user');
      set({ user: data, sessionVerified: true, userRole });
      return data;
    } catch (e) {
      set({ sessionVerified: false, userRole: null }); // Ensure to update session verification status on failure
    }
  },

  /**
   * Generic login function (legacy)
   * @deprecated Use instructorLogin or adminLogin instead
   * @param {string} url - Login endpoint URL
   * @param {Object} credentials - Login credentials
   * @param {string} credentials.email - User email
   * @param {string} credentials.password - User password
   * @param {Function} onSuccess - Callback function on successful login
   * @returns {Promise<void>}
   */
  login: async (url, { email, password }, onSuccess) => {
    set({ errors: {}, loading: true });
    await get().csrf();
    const body = { email, password };
    try {
      const response = await axiosInstance.post(
        `/${url}`,
        JSON.stringify(body)
      );
      // Fetch user data after successful login
      const { data } = await axiosInstance.get('/user');
      set({ user: data, sessionVerified: true });
      await get().getUser();

      onSuccess();
    } catch (e) {
      if (e.response && e.response.data) {
        set({ errors: e.response.data, loading: false });
      } else {
        console.warn(e);
        set({ loading: false });
      }
    } finally {
      set({ loading: false });
    }
  },

  // ============================================================================
  // AUTHENTICATION - INSTRUCTOR
  // ============================================================================
  
  /**
   * Instructor login
   * Authenticates an instructor using Django REST Framework
   * @param {Object} credentials - Login credentials
   * @param {string} credentials.email - Instructor email
   * @param {string} credentials.password - Instructor password
   * @param {Function} [onSuccess] - Optional callback function on successful login
   * @returns {Promise<void>}
   */
  instructorLogin: async ({ email, password }, onSuccess) => {
    set({ errors: {}, loading: true });
    
    try {
      // Use Django API for instructor login
      const response = await apiInstructorLogin(email, password);
      
      // Fetch user data after successful login
      const { data } = await axiosInstance.get('/user');
      set({ user: data, sessionVerified: true, userRole: 'instructor' });
      
      if (onSuccess) {
        onSuccess(data); // Pass user data to onSuccess callback
      }
    } catch (e) {
      console.warn("Instructor login error:", e);
      set({ 
        errors: { 
          message: e.detail || e.message || "Login failed. Please check your credentials." 
        }
      });
    } finally {
      set({ loading: false });
    }
  },

  // ============================================================================
  // AUTHENTICATION - ADMIN
  // ============================================================================
  
  /**
   * Admin login
   * Authenticates an admin user using Django REST Framework
   * @param {Object} credentials - Login credentials
   * @param {string} credentials.email - Admin email
   * @param {string} credentials.password - Admin password
   * @param {Function} [onSuccess] - Optional callback function on successful login
   * @returns {Promise<void>}
   */
  adminLogin: async ({ email, password }, onSuccess) => {
    set({ errors: {}, loading: true });
    
    try {
      // Use Django API for admin login
      const response = await apiAdminLogin(email, password);
      
      // Add a small delay to ensure token is set
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Fetch user data after successful login
      const { data } = await axiosInstance.get('/user');
      set({ user: data, sessionVerified: true, userRole: 'admin' });
      
      if (onSuccess) {
        onSuccess(data); // Pass user data to onSuccess callback
      }
    } catch (e) {
      console.warn("Admin login error:", e);
      set({ 
        errors: { 
          message: e.detail || e.message || "Login failed. Please check your credentials." 
        }
      });
    } finally {
      set({ loading: false });
    }
  },

  // ============================================================================
  // LOGOUT
  // ============================================================================
  
  /**
   * Logout current user
   * Clears authentication tokens and user state
   * @returns {Promise<void>}
   */
  logout: async () => {
    try {
      // Use Django API logout
      await apiLogout();

      // Clear user state
      set({ user: null, sessionVerified: false, userRole: null });
    } catch (e) {
      console.warn("Error during logout: ", e);
      // Even if logout fails, clear tokens and user state
      tokenUtils.clearTokens();
      set({ user: null, sessionVerified: false, userRole: null });
    }
  },

  // ============================================================================
  // SESSION INITIALIZATION
  // ============================================================================
  
  /**
   * Initialize authentication state from localStorage
   * Called on app startup to restore user session
   * @returns {void}
   */
  initializeAuth: () => {
    const token = tokenUtils.getAccessToken();
    const userRole = tokenUtils.getUserRole();
    
    if (token && userRole) {
      set({ userRole, sessionVerified: true });
      // Optionally fetch user data
      get().getUser();
    } else if (!token) {
      // Clear everything if no token
      tokenUtils.clearTokens();
      set({ user: null, sessionVerified: false, userRole: null });
    }
  },

  // ============================================================================
  // PASSWORD RESET
  // ============================================================================
  
  /**
   * Send password reset request
   * Sends a password reset email to the specified address
   * @param {string} email - Email address to send reset link to
   * @returns {Promise<Object>} Response data from server
   * @throws {Error} If the request fails
   */
  sendResetRequest: async (email) => {
    try {
      const response = await axios.post('/forgot-password', { email });
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('An error occurred');
    }
  }
}));

export default useUserStore;
