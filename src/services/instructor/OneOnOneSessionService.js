import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export function fetchOneOnOneSessions(params) {
  return axios
    .get("/api/instructor/one-on-one-sessions", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchPrerequisites() {
  return axios
    .get("/api/instructor/one-on-one-sessions/fetch-prerequisites")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function deleteOneOnOneSession(sessionId) {
  return axios
    .delete(`/api/instructor/one-on-one-sessions/${sessionId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function createOneOnOneSession(sessionData) {
  return axios
    .post("/api/instructor/one-on-one-sessions", sessionData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchOneOnOneSession(id) {
  return axios
    .get(`/api/instructor/one-on-one-sessions/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updateOneOnOneSession(id, sessionData) {
  return axios
    .put(`/api/instructor/one-on-one-sessions/${id}`, sessionData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
