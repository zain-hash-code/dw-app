import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export function fetchStudents(params) {
  return axios
    .get("/api/instructor/students", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function signContract(studentId) {
  return axios
    .get(`/api/instructor/students/${studentId}/sign-contract`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function deleteStudent(studentId) {
  return axios
    .delete(`/api/instructor/students/${studentId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function createStudent(studentData) {
  return axios
    .post("/api/instructor/students", studentData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchStudent(id) {
  return axios
    .get(`/api/instructor/students/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updateStudent(id, studentData) {
  return axios
    .put(`/api/instructor/students/${id}`, studentData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function downloadContract(id) {
  return axios
    .get(`/api/instructor/students/${id}/download-contract`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
export async function sendContractEmail(studentId, email, contractUrl) {
  try {
    const response = await axios.post(
      `/api/instructor/students/send-contract-email`,
      { studentId, email, contractUrl }
    );
    return response.data;
  } catch (error) {
    console.error("Error sending contract email:", error);
    throw error;
  }
}

export function sendStudentScheduleAsIcs(studentId, role = "instructor") {
  const base = role === "instructor" ? "/api/instructor" : "/api/admin";
  return axios
    .post(`${base}/students/${encodeURIComponent(studentId)}/send-schedule`)
    .then((r) => r.data);
}
