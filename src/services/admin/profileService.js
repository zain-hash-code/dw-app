/**
 * Admin Profile Service
 * 
 * Manages the admin user's profile information including personal details,
 * contact information, and account settings.
 */

import axios from "@/utils/axios";

/**
 * Fetch the current admin user's profile
 * 
 * @returns {Promise<Object>} Admin profile data
 * @throws {Error} If the fetch operation fails
 */
export function fetchProfile() {
  return axios
    .get("/api/admin/profile")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Update the admin user's profile
 * 
 * @param {Object} profileData - Updated profile information
 * @param {string} profileData.first_name - First name
 * @param {string} profileData.last_name - Last name
 * @param {string} profileData.email - Email address
 * @param {string} profileData.phone - Phone number
 * @returns {Promise<Object>} Updated profile data
 * @throws {Error} If the update fails
 */
export function updateProfile(profileData) {
  return axios
    .put("/api/admin/profile", profileData)
    .then((response) => response.data)
    .catch((error) => {
      throw error.response ? error.response : error;
    });
}
