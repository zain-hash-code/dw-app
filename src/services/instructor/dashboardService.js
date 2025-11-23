import axios from "@/utils/axios";

export function fetchDashboardData(dateFilter = null) {
  const params = {};
  if (dateFilter && dateFilter !== "all") {
    params.date_filter = dateFilter; // "week", "month", "year"
  }
  
  return axios
    .get("/instructor/dashboard", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
