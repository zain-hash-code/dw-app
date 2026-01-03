import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export function fetchDrivingSessions(params) {
  return axios
    .get("/admin/driving-sessions", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchInstructorsOnly() {
  // For admin driving sessions page, we only need instructors for filtering
  return axios
    .get("/admin/instructors")
    .then((response) => ({
      instructors: response.data.results || response.data
    }))
    .catch((error) => {
      throw error;
    });
}

export function fetchPrerequisites() {
  // For admin create/edit forms, we need both instructors and students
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
  // For admin edit forms, we only need instructors and students assigned to specific instructor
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

export function deleteDrivingSession(drivingSessionId) {
  return axios
    .delete(`/admin/driving-sessions/${drivingSessionId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function createDrivingSession(drivingSessionData) {
  return axios
    .post("/admin/driving-sessions", drivingSessionData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchDrivingSession(id) {
  return axios
    .get(`/admin/driving-sessions/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updateDrivingSession(id, drivingSessionData) {
  return axios
    .put(`/admin/driving-sessions/${id}`, drivingSessionData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchDrivingSessionForEdit(id) {
  return axios
    .get(`/admin/driving-sessions/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
