import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export function fetchDrivingSessions(params) {
  return axios
    .get("/api/admin/driving-sessions", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchPrerequisites() {
  return axios
    .get("/api/admin/driving-sessions/fetchPrerequisites")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function deleteDrivingSession(drivingSessionId) {
  return axios
    .delete(`/api/admin/driving-sessions/${drivingSessionId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function createDrivingSession(drivingSessionData) {
  return axios
    .post("/api/admin/driving-sessions", drivingSessionData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchDrivingSession(id) {
  return axios
    .get(`/api/admin/driving-sessions/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updateDrivingSession(id, drivingSessionData) {
  return axios
    .put(`/api/admin/driving-sessions/${id}`, drivingSessionData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchDrivingSessionForEdit(id) {
  return axios
    .get(`/api/admin/driving-sessions/${id}/edit`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
