/**
 * @fileoverview Fluentform Log Service for Admin
 * 
 * This service handles Fluentform submission log management for administrators.
 * Fluentform is a WordPress form builder, and this service allows viewing
 * and managing form submissions that have been synced to the system.
 * 
 * @module services/admin/fluentformLogService
 */

import axios from "@/utils/axios";

/**
 * Fetch all Fluentform submission logs
 * Retrieves all form submissions from Fluentform that have been logged in the system
 * @returns {Promise<Array>} Promise resolving to array of Fluentform log entries
 * @throws {Error} If the request fails
 */
export function fetchFluentformLogs() {
  return axios
    .get("/api/admin/fluentform-logs")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch a single Fluentform log entry by ID
 * Retrieves detailed information about a specific form submission
 * @param {string} id - Fluentform log ID
 * @returns {Promise<Object>} Promise resolving to Fluentform log data
 * @throws {Error} If the log entry is not found or request fails
 */
export function fetchFluentformLog(id) {
  return axios
    .get(`/api/admin/fluentform-logs/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

