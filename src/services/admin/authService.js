import axios from "@/utils/axios";

export function sendForgetPasswordRequest(email) {
  return axios
    .post("/api/admin/forgot-password", { email: email })
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("An error occurred");
    });
}

export function resetPasswordRequest(data) {
  return axios
    .post("/api/admin/reset-password", data)
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("An error occurred");
    });
}

export function connectToGoogle() {
  window.location.href = `${
    import.meta.env.VITE_BACKEND_URL
  }/api/admin/auth/google`;
}

export function getAutomationStatus() {
  return axios
    .get("/api/admin/automation-status")
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("An error occurred");
    });
}

export function toggleAutomationStatus() {
  return axios
    .post("/api/admin/toggle-automation-status") // API endpoint for toggling automation status
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("An error occurred");
    });
}

export function processInstructorPayments() {
  return axios
    .post("/api/admin/process-instructor-payments")
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("An error occurred");
    });
}
