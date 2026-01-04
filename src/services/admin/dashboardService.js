import axios from "@/utils/axios";

export function fetchDashboardData(month = "", fromDate = "", toDate = "") {
  // Note: This endpoint might not exist yet in the backend
  // For now, we'll return a promise that resolves with empty data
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

export function fetchInstructorStats() {
  return axios
    .get(`/admin/instructors/stats`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("Failed to fetch instructor stats:", error);
      throw error;
    });
}

// Fetch recent driving sessions for dashboard
export function fetchRecentDrivingSessions(limit = 4) {
  return axios
    .get(`/admin/driving-sessions`, { 
      params: { 
        ordering: '-session_date,-created'
      } 
    })
    .then((response) => {
      // Transform the response to match the expected format
      const sessions = response.data.results || response.data || [];
      // Ensure we only take the specified limit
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
      return []; // Return empty array on error
    });
}

// Fetch recent students for dashboard (placeholder - update when endpoint is available)
export function fetchRecentStudents(limit = 5) {
  // This endpoint might not exist yet, return empty array for now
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
