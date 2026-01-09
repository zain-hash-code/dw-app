import axios from "@/utils/axios";

export function fetchOneOnOneSessions(params) {
  return axios
    .get("/admin/one-on-one-sessions", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchPrerequisites() {
  // Fetch instructors and all students for admin
  return Promise.all([
    axios.get("/admin/instructors"),
    axios.get("/admin/students")
  ])
    .then(([instructorsResponse, studentsResponse]) => {
      return {
        instructors: instructorsResponse.data.results || instructorsResponse.data,
        students: studentsResponse.data.results || studentsResponse.data
      };
    })
    .catch((error) => {
      throw error;
    });
}

export function fetchPrerequisitesForInstructor(instructorId) {
  // Fetch instructors and students for specific instructor
  return Promise.all([
    axios.get("/admin/instructors"),
    axios.get(`/admin/instructors/${instructorId}/students`)
  ])
    .then(([instructorsResponse, studentsResponse]) => {
      return {
        instructors: instructorsResponse.data.results || instructorsResponse.data,
        students: studentsResponse.data.results || studentsResponse.data
      };
    })
    .catch((error) => {
      throw error;
    });
}

export function deleteOneOnOneSession(sessionId) {
  return axios
    .delete(`/admin/one-on-one-sessions/${sessionId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function createOneOnOneSession(sessionData) {
  return axios
    .post("/admin/one-on-one-sessions", sessionData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchOneOnOneSession(id) {
  return axios
    .get(`/admin/one-on-one-sessions/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updateOneOnOneSession(id, sessionData) {
  return axios
    .put(`/admin/one-on-one-sessions/${id}`, sessionData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

