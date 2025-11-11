import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export function fetchDrivingSessions(params) {
  return axios
    .get("/api/instructor/driving-sessions", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchPrerequisites() {
  return axios
    .get("/api/instructor/driving-sessions/fetchPrerequisites")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function deleteDrivingSession(drivingSessionId) {
  return axios
    .delete(`/api/instructor/driving-sessions/${drivingSessionId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function createDrivingSession(drivingSessionData) {
  return axios
    .post("/api/instructor/driving-sessions", drivingSessionData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchDrivingSession(id) {
  return axios
    .get(`/api/instructor/driving-sessions/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updateDrivingSession(id, drivingSessionData) {
  return axios
    .put(`/api/instructor/driving-sessions/${id}`, drivingSessionData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchDrivingSessionForEdit(id) {
  return axios
    .get(`/api/instructor/driving-sessions/${id}/edit`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
