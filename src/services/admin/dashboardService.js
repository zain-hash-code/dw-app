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
