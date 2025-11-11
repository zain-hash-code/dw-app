import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export function fetchEmailLogs(params) {
  return axios
    .get("/api/admin/email-logs", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function deleteEmailLog(emailLogId) {
  return axios
    .delete(`/api/admin/email-logs/${emailLogId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchEmailLog(id) {
  return axios
    .get(`/api/admin/students/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function exportEmailLogs() {
  return axios
    .get("/api/admin/email-logs-export", {
      responseType: "blob",
    })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

