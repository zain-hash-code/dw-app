import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

/**
 * Fetch all driving sessions for the current instructor
 * @param {Object} params - Query parameters (session_date, ordering, etc.)
 * @returns {Promise} - Promise with driving sessions data
 */
export function fetchDrivingSessions(params = {}) {
  console.log('📥 Fetching driving sessions with params:', params);
  return axios
    .get("/instructor/driving-sessions", { params })
    .then((response) => {
      console.log('✅ Driving sessions fetched:', response.data);
      // Django returns paginated data with results array
      return {
        drivingSessions: response.data.results || response.data,
        students: [], // Will be fetched separately from prerequisites
        next: response.data.next,
        previous: response.data.previous,
        count: response.data.count,
      };
    })
    .catch((error) => {
      console.error("❌ Error fetching driving sessions:", error);
      console.error("Error response:", error.response?.data);
      throw error;
    });
}

/**
 * Fetch prerequisites for creating driving sessions (instructor + students)
 * @returns {Promise} - Promise with instructor and students data
 */
export function fetchPrerequisites() {
  console.log('📥 Fetching driving session prerequisites');
  return axios
    .get("/instructor/driving-sessions/prerequisites")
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
 * Delete a driving session
 * @param {string} drivingSessionId - Driving session ID
 * @returns {Promise} - Promise with deletion confirmation
 */
export function deleteDrivingSession(drivingSessionId) {
  console.log('🗑️ Deleting driving session:', drivingSessionId);
  return axios
    .delete(`/instructor/driving-sessions/${drivingSessionId}`)
    .then((response) => {
      console.log('✅ Driving session deleted');
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error deleting driving session:", error);
      throw error;
    });
}

/**
 * Create a new driving session with pairs
 * @param {Object} drivingSessionData - Driving session data
 * @returns {Promise} - Promise with created session data
 */
export function createDrivingSession(drivingSessionData) {
  console.log('📝 Creating driving session:', drivingSessionData);
  return axios
    .post("/instructor/driving-sessions", drivingSessionData)
    .then((response) => {
      console.log('✅ Driving session created:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error creating driving session:", error);
      console.error("Error response:", error.response?.data);
      throw error;
    });
}

/**
 * Fetch a single driving session by ID
 * @param {string} id - Driving session ID
 * @returns {Promise} - Promise with session data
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
 * Update a driving session
 * @param {string} id - Driving session ID
 * @param {Object} drivingSessionData - Updated session data
 * @returns {Promise} - Promise with updated session data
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
 * Fetch driving session for editing (same as fetchDrivingSession)
 * @param {string} id - Driving session ID
 * @returns {Promise} - Promise with session data
 */
export function fetchDrivingSessionForEdit(id) {
  return fetchDrivingSession(id);
}
