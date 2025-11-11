import axios from "axios";
import axiosInstance from "@/utils/axios";
import { adminLogin as apiAdminLogin, instructorLogin as apiInstructorLogin } from "@/utils/api";
import { create } from "zustand";

axiosInstance.defaults.withCredentials = true;

const backendUrl = import.meta.env.VITE_BACKEND_URL;

const useUserStore = create((set, get) => ({
  // Call getUser on user
  user: null,
  errors: {},
  loading: false,
  status: null,
  sessionVerified: false,

  csrf: () => axiosInstance.get(`${backendUrl}/sanctum/csrf-cookie`),

  getUser: async () => {
    try {
      // Debug: Check if token exists
      const token = localStorage.getItem('access_token');
      
      const { data } = await axiosInstance.get(`${backendUrl}/api/v0/user`);
      set({ user: data, sessionVerified: true });
      return data;
    } catch (e) {

      set({ sessionVerified: false }); // Ensure to update session verification status on failure
    }
  },

  login: async (url, { email, password }, onSuccess) => {
    set({ errors: {}, loading: true });
    await get().csrf();
    const body = { email, password };
    try {
      const response = await axiosInstance.post(
        `${backendUrl}/${url}`,
        JSON.stringify(body)
      );
      // Fetch user data after successful login
      const { data } = await axiosInstance.get(`${backendUrl}/api/v0/user`);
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

  instructorLogin: async ({ email, password }, onSuccess) => {
    set({ errors: {}, loading: true });
    
    try {
      // Use Django API for instructor login
      const response = await apiInstructorLogin(email, password);
      
      // Fetch user data after successful login
      const { data } = await axiosInstance.get(`${backendUrl}/api/v0/user`);
      set({ user: data, sessionVerified: true });
      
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

  adminLogin: async ({ email, password }, onSuccess) => {
    set({ errors: {}, loading: true });
    
    try {
      // Use Django API for admin login
      const response = await apiAdminLogin(email, password);
      
      // Add a small delay to ensure token is set
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Fetch user data after successful login
      const { data } = await axiosInstance.get(`${backendUrl}/api/v0/user`);
      set({ user: data, sessionVerified: true });
      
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

  logout: async () => {
    try {
      // Invalidate the session on the backend
      await axiosInstance.post(`${backendUrl}/api/logout`);

      // Clear JWT tokens
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');

      // Clear user state
      set({ user: null, sessionVerified: false });
    } catch (e) {
      console.warn("Error during logout: ", e);
      // Even if logout fails, clear tokens and user state
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      set({ user: null, sessionVerified: false });
    }
  },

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
