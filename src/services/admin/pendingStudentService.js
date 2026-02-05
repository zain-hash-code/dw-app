/**
 * @fileoverview Pending Student Service for Admin
 * 
 * This service handles pending student management for administrators.
 * Pending students are prospective students who have submitted applications
 * or registrations but haven't been fully onboarded yet. Admins can review,
 * approve, merge with existing students, or archive these applications.
 * 
 * @module services/admin/pendingStudentService
 */

import axios from "@/utils/axios";

/**
 * Fetch all pending students with optional filtering and pagination
 * @param {Object} params - Query parameters for filtering and pagination
 * @param {string} [params.search] - Search term for student name or email
 * @param {string} [params.status] - Filter by status
 * @param {string} [params.ordering] - Sort field (e.g., "-created_at", "name")
 * @param {number} [params.page] - Page number for pagination
 * @param {number} [params.page_size] - Number of items per page
 * @returns {Promise<Object>} Promise resolving to paginated pending students data
 * @throws {Error} If the request fails
 */
export function fetchPendingStudents(params) {
  return axios
    .get("/api/admin/pending-students", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch details of a specific pending student
 * @param {string} id - Pending student ID
 * @returns {Promise<Object>} Promise resolving to pending student data
 * @throws {Error} If the pending student is not found or request fails
 */
export function fetchPendingStudent(id) {
  return axios
    .get(`/api/admin/pending-students/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Delete a pending student
 * Removes a pending student application from the system
 * @param {string} id - Pending student ID
 * @param {string} instructorId - Instructor ID (if assigning during deletion)
 * @param {boolean} isAssigning - Whether this deletion is part of an assignment process
 * @returns {Promise<Object>} Promise resolving to deletion confirmation
 * @throws {Error} If the deletion fails
 */
export function deletePendingStudent(id, instructorId, isAssigning) {
  return axios
    .delete(`/api/admin/pending-students/${id}`, { data: { instructorId, isAssigning } })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Archive a pending student
 * Soft deletes a pending student by moving them to archived status
 * @param {string} id - Pending student ID
 * @returns {Promise<Object>} Promise resolving to archive confirmation
 * @throws {Error} If the archiving fails
 */
export function archivePendingStudent(id) {
  return axios
    .delete(`/api/admin/archive-pending-students/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Merge a pending student with an existing student
 * Combines data from a pending student application with an existing student record
 * @param {string} currentStudentId - Current pending student ID
 * @param {string} existingStudentId - Existing student ID to merge with
 * @param {boolean} isExistingStudentPending - Whether the existing student is also pending
 * @returns {Promise<Object>} Promise resolving to merge confirmation
 * @throws {Error} If the merge fails
 */
export function mergePendingStudents(currentStudentId, existingStudentId, isExistingStudentPending) {
  return axios
    .post(`/api/admin/merge-students`, { currentStudentId, existingStudentId, isExistingStudentPending, mergeType:'pending-students' })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
