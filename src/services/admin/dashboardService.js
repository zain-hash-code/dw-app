/**
 * Admin Dashboard Service
 * 
 * Provides data aggregation and statistics for the admin dashboard.
 * Includes metrics like student counts, instructor stats, revenue data,
 * and recent activity feeds.
 */

import axios from "@/utils/axios";

/**
 * Fetch comprehensive dashboard data
 * 
 * Retrieves aggregated statistics and metrics for the admin dashboard.
 * Currently returns placeholder data - uncomment the API call when backend is ready.
 * 
 * @param {string} month - Optional month filter (format: "YYYY-MM")
 * @param {string} fromDate - Optional start date for date range filter
 * @param {string} toDate - Optional end date for date range filter
 * @returns {Promise<Object>} Dashboard data including counts and recent activity
 */
export function fetchDashboardData(month = "", fromDate = "", toDate = "") {
  // TODO: Uncomment when backend endpoint is available
  // This endpoint might not exist yet in the backend
  return Promise.resolve({
    total_students: 0,
    total_instructors: 0,
    total_package_price: "0.00",
    last_4_driving_sessions: [],
    recently_added_students: []
  });
  
  // Uncomment this when the admin dashboard endpoint is available:
  // return axios
  //   .get(`/admin/dashboard/${month}`, { params: { fromDate, toDate } })
  //   .then((response) => response.data)
  //   .catch((error) => {
  //     throw error;
  //   });
}

/**
 * Fetch instructor statistics
 * 
 * Retrieves aggregated statistics about instructors including session counts,
 * student assignments, and performance metrics.
 * 
 * @returns {Promise<Object>} Instructor statistics data
 * @throws {Error} If the fetch operation fails
 */
export function fetchInstructorStats() {
  return axios
    .get(`/admin/instructors/stats`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("Failed to fetch instructor stats:", error);
      throw error;
    });
}

/**
 * Fetch recent driving sessions for dashboard display
 * 
 * Retrieves the most recent driving sessions ordered by date.
 * Transforms the response to include instructor names and session details.
 * 
 * @param {number} limit - Maximum number of sessions to return (default: 4)
 * @returns {Promise<Array>} Array of recent driving session objects
 */
export function fetchRecentDrivingSessions(limit = 4) {
  return axios
    .get(`/admin/driving-sessions`, { 
      params: { 
        ordering: '-session_date,-created' // Most recent first
      } 
    })
    .then((response) => {
      // Transform the response to match the expected format
      const sessions = response.data.results || response.data || [];
      const limitedSessions = sessions.slice(0, limit);
      
      return limitedSessions.map(session => ({
        id: session.id,
        instructor: {
          name: session.instructor_email || 'Unknown Instructor'
        },
        session_date: session.session_date,
        session_start_time: session.pairs && session.pairs.length > 0 
          ? session.pairs[0].start_time 
          : 'N/A',
        pairs: session.pairs || []
      }));
    })
    .catch((error) => {
      console.error("Failed to fetch recent driving sessions:", error);
      return []; // Return empty array on error to prevent UI crashes
    });
}

/**
 * Fetch recently added students for dashboard display
 * 
 * Retrieves the most recently created student records.
 * Currently returns empty array - uncomment when backend endpoint is available.
 * 
 * @param {number} limit - Maximum number of students to return (default: 5)
 * @returns {Promise<Array>} Array of recent student objects
 */
export function fetchRecentStudents(limit = 5) {
  // TODO: Uncomment when backend endpoint is available
  return Promise.resolve([]);
  
  // Uncomment when the endpoint is available:
  // return axios
  //   .get(`/admin/students`, { 
  //     params: { 
  //       ordering: '-created',
  //       limit: limit
  //     } 
  //   })
  //   .then((response) => {
  //     const students = response.data.results || response.data || [];
  //     return students;
  //   })
  //   .catch((error) => {
  //     console.error("Failed to fetch recent students:", error);
  //     return [];
  //   });
}
