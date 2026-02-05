/**
 * @fileoverview Email Logs Service for Admin
 * 
 * This service handles email log management for administrators,
 * allowing them to view, search, and manage email communication logs
 * sent from the system. Useful for tracking email delivery, debugging
 * email issues, and maintaining communication records.
 * 
 * @module services/admin/emailLogsService
 */

import axios from "@/utils/axios";

/**
 * Fetch all email logs with optional filtering and pagination
 * @param {Object} params - Query parameters for filtering and pagination
 * @param {string} [params.search] - Search term for recipient email or subject
 * @param {string} [params.status] - Filter by email status (sent, failed, pending)
 * @param {string} [params.start_date] - Filter emails from this date
 * @param {string} [params.end_date] - Filter emails until this date
 * @param {string} [params.ordering] - Sort field (e.g., "-created_at", "recipient")
 * @param {number} [params.page] - Page number for pagination
 * @param {number} [params.page_size] - Number of items per page
 * @returns {Promise<Object>} Promise resolving to paginated email logs data
 * @throws {Error} If the request fails
 */
export function fetchEmailLogs(params) {
  return axios
    .get("/api/admin/email-logs", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Delete an email log record
 * @param {string} emailLogId - Email log ID to delete
 * @returns {Promise<Object>} Promise resolving to deletion confirmation
 * @throws {Error} If the deletion fails
 */
export function deleteEmailLog(emailLogId) {
  return axios
    .delete(`/api/admin/email-logs/${emailLogId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch a single email log by ID
 * Note: This endpoint appears to have incorrect URL (uses /students/ instead of /email-logs/)
 * @param {string} id - Email log ID
 * @returns {Promise<Object>} Promise resolving to email log data
 * @throws {Error} If the email log is not found or request fails
 * @deprecated This function may have incorrect endpoint URL
 */
export function fetchEmailLog(id) {
  return axios
    .get(`/api/admin/students/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Export email logs to a file (CSV or Excel)
 * Downloads all email logs matching current filters as a file
 * @returns {Promise<Blob>} Promise resolving to file blob for download
 * @throws {Error} If the export fails
 */
export function exportEmailLogs() {
  return axios
    .get("/api/admin/email-logs-export", {
      responseType: "blob",
    })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

