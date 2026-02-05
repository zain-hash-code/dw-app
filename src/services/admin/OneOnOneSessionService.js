/**
 * @fileoverview One-on-One Session Service for Admin
 * 
 * This service handles one-on-one session management for administrators.
 * One-on-one sessions are individual instruction sessions between an
 * instructor and a single student, typically for focused skill development
 * or remedial training.
 * 
 * @module services/admin/OneOnOneSessionService
 */

import axios from "@/utils/axios";

/**
 * Fetch all one-on-one sessions with optional filtering and pagination
 * @param {Object} params - Query parameters for filtering and pagination
 * @param {string} [params.search] - Search term for student or instructor name
 * @param {string} [params.instructor] - Filter by instructor ID
 * @param {string} [params.student] - Filter by student ID
 * @param {string} [params.session_date] - Filter by session date (YYYY-MM-DD)
 * @param {string} [params.status] - Filter by session status
 * @param {string} [params.ordering] - Sort field (e.g., "-session_date", "student_name")
 * @param {number} [params.page] - Page number for pagination
 * @returns {Promise<Object>} Promise resolving to paginated sessions data
 * @throws {Error} If the request fails
 */
export function fetchOneOnOneSessions(params) {
  return axios
    .get("/admin/one-on-one-sessions", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch prerequisites for creating one-on-one sessions
 * Retrieves lists of all instructors and students for session creation
 * @returns {Promise<Object>} Promise resolving to object with instructors and students arrays
 * @throws {Error} If the request fails
 */
export function fetchPrerequisites() {
  // Fetch instructors and all students for admin
  return Promise.all([
    axios.get("/admin/instructors"),
    axios.get("/admin/students")
  ])
    .then(([instructorsResponse, studentsResponse]) => {
      return {
        instructors: instructorsResponse.data.results || instructorsResponse.data,
        students: studentsResponse.data.results || studentsResponse.data
      };
    })
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch prerequisites for a specific instructor
 * Retrieves all instructors and students assigned to a specific instructor
 * @param {string} instructorId - Instructor ID
 * @returns {Promise<Object>} Promise resolving to object with instructors and students arrays
 * @throws {Error} If the request fails
 */
export function fetchPrerequisitesForInstructor(instructorId) {
  // Fetch instructors and students for specific instructor
  return Promise.all([
    axios.get("/admin/instructors"),
    axios.get(`/admin/instructors/${instructorId}/students`)
  ])
    .then(([instructorsResponse, studentsResponse]) => {
      return {
        instructors: instructorsResponse.data.results || instructorsResponse.data,
        students: studentsResponse.data.results || studentsResponse.data
      };
    })
    .catch((error) => {
      throw error;
    });
}

/**
 * Delete a one-on-one session
 * @param {string} sessionId - Session ID to delete
 * @returns {Promise<Object>} Promise resolving to deletion confirmation
 * @throws {Error} If the deletion fails
 */
export function deleteOneOnOneSession(sessionId) {
  return axios
    .delete(`/admin/one-on-one-sessions/${sessionId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Create a new one-on-one session
 * @param {Object} sessionData - Session data
 * @param {string} sessionData.instructor_id - Instructor ID
 * @param {string} sessionData.student_id - Student ID
 * @param {string} sessionData.session_date - Session date (YYYY-MM-DD)
 * @param {string} sessionData.start_time - Session start time (HH:MM)
 * @param {string} sessionData.end_time - Session end time (HH:MM)
 * @param {string} [sessionData.location] - Session location
 * @param {string} [sessionData.notes] - Session notes
 * @param {string} [sessionData.status] - Session status (scheduled, completed, cancelled)
 * @returns {Promise<Object>} Promise resolving to created session data
 * @throws {Error} If the creation fails
 */
export function createOneOnOneSession(sessionData) {
  return axios
    .post("/admin/one-on-one-sessions", sessionData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch a single one-on-one session by ID
 * @param {string} id - Session ID
 * @returns {Promise<Object>} Promise resolving to session data
 * @throws {Error} If the session is not found or request fails
 */
export function fetchOneOnOneSession(id) {
  return axios
    .get(`/admin/one-on-one-sessions/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Update an existing one-on-one session
 * @param {string} id - Session ID
 * @param {Object} sessionData - Updated session data
 * @param {string} [sessionData.session_date] - Session date (YYYY-MM-DD)
 * @param {string} [sessionData.start_time] - Session start time (HH:MM)
 * @param {string} [sessionData.end_time] - Session end time (HH:MM)
 * @param {string} [sessionData.location] - Session location
 * @param {string} [sessionData.notes] - Session notes
 * @param {string} [sessionData.status] - Session status
 * @returns {Promise<Object>} Promise resolving to updated session data
 * @throws {Error} If the update fails
 */
export function updateOneOnOneSession(id, sessionData) {
  return axios
    .put(`/admin/one-on-one-sessions/${id}`, sessionData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

