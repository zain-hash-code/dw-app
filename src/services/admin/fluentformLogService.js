import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export function fetchFluentformLogs() {
  return axios
    .get("/api/admin/fluentform-logs")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchFluentformLog(id) {
  return axios
    .get(`/api/admin/fluentform-logs/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

