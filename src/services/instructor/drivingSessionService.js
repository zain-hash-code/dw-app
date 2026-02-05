/**
 * Driving Session Service for Instructors
 * 
 * This service handles all API calls related to behind-the-wheel driving sessions
 * for instructors. It manages CRUD operations for sessions where students practice
 * driving in pairs (one drives, one observes).
 * 
 * Key Features:
 * - Fetch, create, update, and delete driving sessions
 * - Manage student pairings within sessions
 * - Enforce business rules (7 sessions per student, 1 session per day)
 * - Handle session prerequisites (instructor info, available students)
 */

import axios from "@/utils/axios"; // Axios instance with base URL and auth headers configured

/**
 * Fetch all driving sessions for the current instructor
 * 
 * Used to display session lists, check for conflicts, and validate the
 * 1-session-per-day rule on the frontend.
 * 
 * @param {Object} params - Query parameters for filtering/sorting
 * @param {string} params.session_date - Filter by specific date (YYYY-MM-DD)
 * @param {string} params.ordering - Sort order (e.g., "-session_date")
 * @returns {Promise<Object>} Promise resolving to paginated session data
 * @returns {Array} drivingSessions - Array of session objects with pairs
 * @returns {string|null} next - URL for next page of results
 * @returns {string|null} previous - URL for previous page of results
 * @returns {number} count - Total number of sessions
 */
export function fetchDrivingSessions(params = {}) {
  console.log('📥 Fetching driving sessions with params:', params);
  return axios
    .get("/instructor/driving-sessions", { params })
    .then((response) => {
      console.log('✅ Driving sessions fetched:', response.data);
      // Django REST framework returns paginated data with results array
      return {
        drivingSessions: response.data.results || response.data, // Handle both paginated and non-paginated responses
        students: [], // Students are fetched separately via prerequisites endpoint
        next: response.data.next, // Pagination: URL to next page
        previous: response.data.previous, // Pagination: URL to previous page
        count: response.data.count, // Total count of sessions
      };
    })
    .catch((error) => {
      console.error("❌ Error fetching driving sessions:", error);
      console.error("Error response:", error.response?.data);
      throw error; // Re-throw to allow caller to handle
    });
}

/**
 * Fetch prerequisites for creating driving sessions
 * 
 * Retrieves the current instructor's information and their assigned students.
 * This data is needed before creating a session to populate dropdowns and
 * validate student assignments.
 * 
 * @returns {Promise<Object>} Promise resolving to prerequisites data
 * @returns {Object} instructor - Current instructor's profile (id, name, email)
 * @returns {Array} students - List of students assigned to this instructor
 */
export function fetchPrerequisites() {
  console.log('📥 Fetching driving session prerequisites');
  return axios
    .get("/instructor/driving-sessions/prerequisites")
    .then((response) => {
      console.log('✅ Prerequisites fetched:', response.data);
      return response.data; // Contains { instructor: {...}, students: [...] }
    })
    .catch((error) => {
      console.error("❌ Error fetching prerequisites:", error);
      throw error;
    });
}

/**
 * Delete a driving session and all its pairs
 * 
 * Permanently removes a session and all associated student pairings.
 * This action cannot be undone.
 * 
 * @param {string} drivingSessionId - UUID of the session to delete
 * @returns {Promise<Object>} Promise resolving to deletion confirmation
 */
export function deleteDrivingSession(drivingSessionId) {
  console.log('🗑️ Deleting driving session:', drivingSessionId);
  return axios
    .delete(`/instructor/driving-sessions/${drivingSessionId}`)
    .then((response) => {
      console.log('✅ Driving session deleted');
      return response.data; // Usually empty or confirmation message
    })
    .catch((error) => {
      console.error("❌ Error deleting driving session:", error);
      throw error;
    });
}

/**
 * Create a new driving session with student pairs
 * 
 * Creates a session where students are paired (driver + observer).
 * Backend validates:
 * - Students belong to instructor
 * - No time conflicts
 * - 7 session limit per student
 * 
 * Frontend validates:
 * - 1 session per student per day (24-hour rule)
 * 
 * @param {Object} drivingSessionData - Session data to create
 * @param {string} drivingSessionData.session_date - Date in YYYY-MM-DD format
 * @param {Array} drivingSessionData.pairs - Array of student pair objects
 * @param {string} drivingSessionData.pairs[].student1_id - Driver student UUID
 * @param {string} drivingSessionData.pairs[].student2_id - Observer student UUID
 * @param {string} drivingSessionData.pairs[].start_time - Start time in HH:MM:SS format
 * @param {string} drivingSessionData.pairs[].end_time - End time in HH:MM:SS format
 * @param {string} drivingSessionData.pairs[].notes - Optional notes for the pair
 * @returns {Promise<Object>} Promise resolving to created session data
 */
export function createDrivingSession(drivingSessionData) {
  console.log('📝 Creating driving session:', drivingSessionData);
  return axios
    .post("/instructor/driving-sessions", drivingSessionData)
    .then((response) => {
      console.log('✅ Driving session created:', response.data);
      return response.data; // Returns created session with generated ID
    })
    .catch((error) => {
      console.error("❌ Error creating driving session:", error);
      console.error("Error response:", error.response?.data); // Contains validation errors
      throw error;
    });
}

/**
 * Fetch a single driving session by ID
 * 
 * Retrieves detailed information about a specific session including
 * all student pairs and their time slots.
 * 
 * @param {string} id - UUID of the driving session
 * @returns {Promise<Object>} Promise resolving to session data
 * @returns {string} session_date - Date of the session
 * @returns {Array} pairs - Array of student pair objects with times
 * @returns {Object} instructor - Instructor information
 */
export function fetchDrivingSession(id) {
  console.log('📥 Fetching driving session:', id);
  return axios
    .get(`/instructor/driving-sessions/${id}`)
    .then((response) => {
      console.log('✅ Driving session fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching driving session:", error);
      throw error;
    });
}

/**
 * Update an existing driving session
 * 
 * Updates session date and recreates all student pairs.
 * The backend deletes old pairs and creates new ones in a transaction.
 * 
 * @param {string} id - UUID of the session to update
 * @param {Object} drivingSessionData - Updated session data (same format as create)
 * @returns {Promise<Object>} Promise resolving to updated session data
 */
export function updateDrivingSession(id, drivingSessionData) {
  console.log('📝 Updating driving session:', id, drivingSessionData);
  return axios
    .put(`/instructor/driving-sessions/${id}`, drivingSessionData)
    .then((response) => {
      console.log('✅ Driving session updated:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error updating driving session:", error);
      console.error("Error response:", error.response?.data);
      throw error;
    });
}

/**
 * Fetch driving session for editing
 * 
 * Alias for fetchDrivingSession - used in edit forms to make intent clear.
 * Returns the same data structure as fetchDrivingSession.
 * 
 * @param {string} id - UUID of the driving session
 * @returns {Promise<Object>} Promise resolving to session data
 */
export function fetchDrivingSessionForEdit(id) {
  return fetchDrivingSession(id); // Reuse the fetch function
}
