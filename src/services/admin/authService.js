/**
 * Admin Authentication Service
 * 
 * Handles authentication-related operations for admin users including:
 * - Password reset requests and processing
 * - Google OAuth integration
 * - System automation status management
 * - Instructor payment processing
 */

import axios from "@/utils/axios";

/**
 * Send a password reset request email to an admin user
 * 
 * @param {string} email - The admin user's email address
 * @returns {Promise<Object>} Response data confirming email sent
 * @throws {Error} If the request fails or email is invalid
 */
export function sendForgetPasswordRequest(email) {
  return axios
    .post("/api/admin/forgot-password", { email: email })
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("An error occurred");
    });
}

/**
 * Reset admin password using a reset token
 * 
 * @param {Object} data - Password reset data
 * @param {string} data.token - The password reset token from email
 * @param {string} data.password - The new password
 * @returns {Promise<Object>} Response data confirming password reset
 * @throws {Error} If the token is invalid or password reset fails
 */
export function resetPasswordRequest(data) {
  return axios
    .post("/api/admin/reset-password", data)
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("An error occurred");
    });
}

/**
 * Redirect to Google OAuth authentication flow
 * 
 * Initiates the Google OAuth process for admin authentication.
 * This will redirect the browser to Google's login page.
 * 
 * @returns {void} Redirects the browser
 */
export function connectToGoogle() {
  window.location.href = `${
    import.meta.env.VITE_BACKEND_URL
  }/api/admin/auth/google`;
}

/**
 * Get the current automation status
 * 
 * Retrieves whether automated processes (like email notifications,
 * schedule generation, etc.) are currently enabled or disabled.
 * 
 * @returns {Promise<Object>} Automation status data
 * @throws {Error} If the status cannot be retrieved
 */
export function getAutomationStatus() {
  return axios
    .get("/api/admin/automation-status")
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("An error occurred");
    });
}

/**
 * Toggle the automation status on/off
 * 
 * Enables or disables automated system processes. This is typically used
 * during maintenance or when manual control is needed.
 * 
 * @returns {Promise<Object>} Updated automation status
 * @throws {Error} If the toggle operation fails
 */
export function toggleAutomationStatus() {
  return axios
    .post("/api/admin/toggle-automation-status")
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("An error occurred");
    });
}

/**
 * Process pending instructor payments
 * 
 * Triggers the batch processing of instructor payments for completed
 * sessions. This is typically run on a schedule or manually by admins.
 * 
 * @returns {Promise<Object>} Payment processing results
 * @throws {Error} If the payment processing fails
 */
export function processInstructorPayments() {
  return axios
    .post("/api/admin/process-instructor-payments")
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("An error occurred");
    });
}
