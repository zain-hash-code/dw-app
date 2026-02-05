/**
 * @fileoverview Reschedule Submission Service for Admin
 * 
 * This service handles reschedule request submissions for administrators.
 * Students or parents can submit reschedule requests through a public form,
 * and admins can view and manage these requests.
 * 
 * @module services/admin/rescheduleSubmission
 */

import axios from "@/utils/axios";

/**
 * Fetch all reschedule submissions
 * Retrieves all reschedule requests submitted by students or parents
 * @returns {Promise<Array>} Promise resolving to array of reschedule submissions
 * @throws {Error} If the request fails
 */
export async function fetchRescheduleSubmissions() {
  try {
    const response = await axios.get("/api/admin/reschedule-submissions");
    return response.data;
  } catch (error) {
    console.error("Error fetching reschedule submissions:", error);
    throw error;
  }
}

/**
 * Delete a reschedule submission
 * Removes a reschedule request from the system (typically after processing)
 * @param {string} id - Reschedule submission ID
 * @returns {Promise<Object>} Promise resolving to deletion confirmation
 * @throws {Error} If the deletion fails
 */
export async function deleteRescheduleSubmission(id) {
  try {
    const response = await axios.delete(`/api/admin/reschedule-submissions/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting reschedule submission:", error);
    throw error;
  }
}
