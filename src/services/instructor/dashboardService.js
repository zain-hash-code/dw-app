import axios from "@/utils/axios";

export function fetchDashboardData() {
  return axios
    .get("/api/instructor/dashboard")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
