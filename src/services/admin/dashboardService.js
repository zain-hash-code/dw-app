import axios from "@/utils/axios";

export function fetchDashboardData(month = "", fromDate = "", toDate = "") {
  return axios
    .get(`/api/admin/dashboard/${month}`, { params: { fromDate, toDate } })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
