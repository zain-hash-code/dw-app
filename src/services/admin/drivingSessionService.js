/**
 * Admin Driving Session Service
 * 
 * Manages driving sessions from the admin perspective. Handles CRUD operations
 * for driving sessions and provides functions to fetch prerequisite data
 * (instructors and students) needed for session creation and editing.
 * 
 * Driving sessions represent scheduled behind-the-wheel training sessions
 * between instructors and students.
 */

import axios from "@/utils/axios";

/**
 * Fetch driving sessions with filtering and pagination
 * 
 * @param {Object} params - Query parameters
 * @param {string} params.instructor - Filter by instructor ID
 * @param {string} params.student - Filter by student ID
 * @param {string} params.session_date - Filter by session date
 * @param {string} params.ordering - Field to order by
 * @returns {Promise<Object>} Paginated driving sessions data
 * @throws {Error} If the fetch operation fails
 */
export function fetchDrivingSessions(params) {
  return axios
    .get("/admin/driving-sessions", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch instructors only (for filtering purposes)
 * 
 * Used on the driving sessions list page where only instructor filtering is needed.
 * 
 * @returns {Promise<Object>} Object containing instructors array
 * @throws {Error} If the fetch operation fails
 */
export function fetchInstructorsOnly() {
  return axios
    .get("/admin/instructors")
    .then((response) => ({
      instructors: response.data.results || response.data
    }))
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch prerequisites for creating/editing driving sessions
 * 
 * Retrieves both instructors and students needed for the session form.
 * Used when creating new sessions or editing existing ones.
 * 
 * @returns {Promise<Object>} Object containing instructors and students arrays
 * @throws {Error} If either fetch operation fails
 */
export function fetchPrerequisites() {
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
 * 
 * Retrieves all instructors and students assigned to a specific instructor.
 * Used when editing sessions to show only relevant students.
 * 
 * @param {string|number} instructorId - The instructor ID
 * @returns {Promise<Object>} Object containing instructors and filtered students arrays
 * @throws {Error} If either fetch operation fails
 */
export function fetchPrerequisitesForInstructor(instructorId) {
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
 * Delete a driving session
 * 
 * @param {string|number} drivingSessionId - The session ID to delete
 * @returns {Promise<Object>} Deletion confirmation
 * @throws {Error} If the deletion fails
 */
export function deleteDrivingSession(drivingSessionId) {
  return axios
    .delete(`/admin/driving-sessions/${drivingSessionId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Create a new driving session
 * 
 * @param {Object} drivingSessionData - Session information
 * @param {string} drivingSessionData.instructor_id - Instructor ID
 * @param {string} drivingSessionData.session_date - Session date
 * @param {Array} drivingSessionData.pairs - Array of student-time pairs
 * @returns {Promise<Object>} Created session data
 * @throws {Error} If the creation fails
 */
export function createDrivingSession(drivingSessionData) {
  return axios
    .post("/admin/driving-sessions", drivingSessionData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch a single driving session by ID
 * 
 * @param {string|number} id - Session ID
 * @returns {Promise<Object>} Session data
 * @throws {Error} If the fetch operation fails
 */
export function fetchDrivingSession(id) {
  return axios
    .get(`/admin/driving-sessions/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Update an existing driving session
 * 
 * @param {string|number} id - Session ID
 * @param {Object} drivingSessionData - Updated session information
 * @returns {Promise<Object>} Updated session data
 * @throws {Error} If the update fails
 */
export function updateDrivingSession(id, drivingSessionData) {
  return axios
    .put(`/admin/driving-sessions/${id}`, drivingSessionData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch driving session for editing (alias function)
 * 
 * Alias for fetchDrivingSession() to maintain compatibility with older code.
 * 
 * @param {string|number} id - Session ID
 * @returns {Promise<Object>} Session data
 */
export function fetchDrivingSessionForEdit(id) {
  return axios
    .get(`/admin/driving-sessions/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
