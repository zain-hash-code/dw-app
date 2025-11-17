import axios from "@/utils/axios";

/**
 * Fetch all one-on-one sessions for the current instructor
 * @param {Object} params - Query parameters (session_date, student, ordering, etc.)
 * @returns {Promise} - Promise with one-on-one sessions data
 */
export function fetchOneOnOneSessions(params = {}) {
  console.log('📥 Fetching one-on-one sessions with params:', params);
  return axios
    .get("/instructor/one-on-one-sessions", { params })
    .then((response) => {
      console.log('✅ One-on-one sessions fetched:', response.data);
      // Django returns paginated data with results array
      return {
        oneOnOneSessions: response.data.results || response.data,
        students: [], // Will be fetched separately from prerequisites
        next: response.data.next,
        previous: response.data.previous,
        count: response.data.count,
      };
    })
    .catch((error) => {
      console.error("❌ Error fetching one-on-one sessions:", error);
      console.error("Error response:", error.response?.data);
      throw error;
    });
}

/**
 * Fetch prerequisites for creating one-on-one sessions (instructor + students)
 * @returns {Promise} - Promise with instructor and students data
 */
export function fetchPrerequisites() {
  console.log('📥 Fetching one-on-one session prerequisites');
  return axios
    .get("/instructor/one-on-one-sessions/prerequisites")
    .then((response) => {
      console.log('✅ Prerequisites fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching prerequisites:", error);
      throw error;
    });
}

/**
 * Delete a one-on-one session
 * @param {string} sessionId - One-on-one session ID
 * @returns {Promise} - Promise with deletion confirmation
 */
export function deleteOneOnOneSession(sessionId) {
  console.log('🗑️ Deleting one-on-one session:', sessionId);
  return axios
    .delete(`/instructor/one-on-one-sessions/${sessionId}`)
    .then((response) => {
      console.log('✅ One-on-one session deleted');
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error deleting one-on-one session:", error);
      throw error;
    });
}

/**
 * Create a new one-on-one session
 * @param {Object} sessionData - One-on-one session data
 * @returns {Promise} - Promise with created session data
 */
export function createOneOnOneSession(sessionData) {
  console.log('📝 Creating one-on-one session:', sessionData);
  return axios
    .post("/instructor/one-on-one-sessions", sessionData)
    .then((response) => {
      console.log('✅ One-on-one session created:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error creating one-on-one session:", error);
      console.error("Error response:", error.response?.data);
      throw error;
    });
}

/**
 * Fetch a single one-on-one session by ID
 * @param {string} id - One-on-one session ID
 * @returns {Promise} - Promise with session data
 */
export function fetchOneOnOneSession(id) {
  console.log('📥 Fetching one-on-one session:', id);
  return axios
    .get(`/instructor/one-on-one-sessions/${id}`)
    .then((response) => {
      console.log('✅ One-on-one session fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching one-on-one session:", error);
      throw error;
    });
}

/**
 * Update a one-on-one session
 * @param {string} id - One-on-one session ID
 * @param {Object} sessionData - Updated session data
 * @returns {Promise} - Promise with updated session data
 */
export function updateOneOnOneSession(id, sessionData) {
  console.log('📝 Updating one-on-one session:', id, sessionData);
  return axios
    .put(`/instructor/one-on-one-sessions/${id}`, sessionData)
    .then((response) => {
      console.log('✅ One-on-one session updated:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error updating one-on-one session:", error);
      console.error("Error response:", error.response?.data);
      throw error;
    });
}
