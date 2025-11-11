import axios from "@/utils/axios";

/**
 * Fetch dashboard statistics data
 * @param {string} month - Month filter
 * @param {string} fromDate - Start date filter
 * @param {string} toDate - End date filter
 * @returns {Promise} Dashboard data
 */
export function fetchDashboardData(month = "", fromDate = "", toDate = "") {
  return axios
    .get(`/api/v0/admin/dashboard/${month}`, { params: { fromDate, toDate } })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
