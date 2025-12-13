import axios from "@/utils/axios";

/**
 * Fetch calendar events for instructor
 * @param {Object} params - Query parameters (start_date, end_date, status, source)
 * @returns {Promise} - Promise with calendar events data
 */
export function fetchCalendarEvents(params = {}) {
  console.log('📅 Fetching calendar events with params:', params);
  console.log('📍 Request URL:', axios.defaults.baseURL + "/instructor/calendar");
  
  return axios
    .get("/instructor/calendar", { params })
    .then((response) => {
      console.log('✅ Calendar events fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching calendar events:", error);
      console.error("❌ Error response:", error.response?.data);
      console.error("❌ Error status:", error.response?.status);
      console.error("❌ Request URL:", error.config?.url);
      throw error;
    });
}

/**
 * Fetch list of schedules for instructor
 * @param {Object} params - Query parameters (status, type, search, ordering)
 * @returns {Promise} - Promise with schedules data
 */
export function fetchSchedules(params = {}) {
  console.log('📥 Fetching schedules with params:', params);
  
  return axios
    .get("/instructor/schedules", { params })
    .then((response) => {
      console.log('✅ Schedules fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching schedules:", error);
      throw error;
    });
}

/**
 * Fetch a single schedule by ID
 * @param {string} id - Schedule ID
 * @returns {Promise} - Promise with schedule data
 */
export function fetchSchedule(id) {
  console.log('📥 Fetching schedule:', id);
  
  return axios
    .get(`/instructor/schedules/${id}`)
    .then((response) => {
      console.log('✅ Schedule fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching schedule:", error);
      throw error;
    });
}

/**
 * Create a new schedule with sessions
 * @param {Object} data - Schedule data
 * @returns {Promise} - Promise with created schedule data
 */
export function createSchedule(data) {
  console.log('📝 Creating schedule:', data);
  
  return axios
    .post("/instructor/schedules", data)
    .then((response) => {
      console.log('✅ Schedule created:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error creating schedule:", error);
      throw error;
    });
}

/**
 * Update a schedule
 * @param {string} id - Schedule ID
 * @param {Object} data - Updated schedule data
 * @returns {Promise} - Promise with updated schedule data
 */
export function updateSchedule(id, data) {
  console.log('📝 Updating schedule:', id, data);
  
  return axios
    .patch(`/instructor/schedules/${id}`, data)
    .then((response) => {
      console.log('✅ Schedule updated:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error updating schedule:", error);
      throw error;
    });
}

/**
 * Delete a schedule
 * @param {string} id - Schedule ID
 * @returns {Promise} - Promise with deletion confirmation
 */
export function deleteSchedule(id) {
  console.log('🗑️ Deleting schedule:', id);
  
  return axios
    .delete(`/instructor/schedules/${id}`)
    .then((response) => {
      console.log('✅ Schedule deleted');
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error deleting schedule:", error);
      throw error;
    });
}

/**
 * Send schedule email to student and instructor
 * @param {string} id - Schedule ID
 * @returns {Promise} - Promise with email send confirmation
 */
export function sendScheduleEmail(id) {
  console.log('📧 Sending schedule email:', id);
  
  return axios
    .post(`/instructor/schedules/${id}/send-email`)
    .then((response) => {
      console.log('✅ Schedule email sent:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error sending schedule email:", error);
      throw error;
    });
}

/**
 * Update a session
 * @param {string} id - Session ID
 * @param {Object} data - Updated session data
 * @returns {Promise} - Promise with updated session data
 */
export function updateSession(id, data) {
  console.log('📝 Updating session:', id, data);
  
  return axios
    .patch(`/instructor/sessions/${id}`, data)
    .then((response) => {
      console.log('✅ Session updated:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error updating session:", error);
      throw error;
    });
}

/**
 * Delete a session
 * @param {string} id - Session ID
 * @returns {Promise} - Promise with deletion confirmation
 */
export function deleteSession(id) {
  console.log('🗑️ Deleting session:', id);
  
  return axios
    .delete(`/instructor/sessions/${id}`)
    .then((response) => {
      console.log('✅ Session deleted');
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error deleting session:", error);
      throw error;
    });
}

/**
 * Fetch students for calendar (minimal data)
 * @returns {Promise} - Promise with students data
 */
export function fetchStudentsForCalendar() {
  console.log('📥 Fetching students for calendar');
  
  return axios
    .get("/instructor/students/calendar")
    .then((response) => {
      console.log('✅ Students fetched for calendar:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching students for calendar:", error);
      throw error;
    });
}
