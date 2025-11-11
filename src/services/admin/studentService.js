import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export function fetchStudents(params) {
  return axios
    .get("/api/admin/students", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function deleteStudent(studentId) {
  return axios
    .delete(`/api/admin/students/${studentId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function processCheckRevenueStatus(studentId) {
  return axios
    .get(`/api/admin/students/${studentId}/check-revenue-status`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export const syncStudentPackages = async (studentId, packageIds) => {
  return axios
    .post(`/api/admin/students/${studentId}/sync-packages`, { packageIds })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
};

export function createStudent(studentData) {
  return axios
    .post("/api/admin/students", studentData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchStudent(id) {
  return axios
    .get(`/api/admin/students/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updateStudent(id, studentData) {
  return axios
    .put(`/api/admin/students/${id}`, studentData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function generatePDFReport(studentId) {
  return axios
    .get(`/api/students/${studentId}/generate-report`, {
      responseType: "blob",
    })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function exportStudents() {
  return axios
    .get("/api/admin/students-export", {
      responseType: "blob",
    })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchAllStudents() {
  return axios
    .get("/api/admin/students/all")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function searchStudents(query) {
  return axios
    .get(`/api/admin/search-students/${query}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function mergeStudents(currentStudentId, existingStudentId) {
  return axios
    .post(`/api/admin/merge-students`, {
      currentStudentId,
      existingStudentId,
      mergeType: "students",
    })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function getBothStudents() {
  return axios
    .get("/api/admin/get-both-students")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export async function signContract(studentId) {
  try {
    const response = await axios.get(
      `/api/admin/students/${studentId}/sign-contract`
    );
    return response.data;
  } catch (error) {
    console.error("Error signing contract:", error);
    throw error;
  }
}
export async function sendContractEmail(studentId, email, contractUrl) {
  try {
    const response = await axios.post(
      `/api/admin/students/send-contract-email`,
      { studentId, email, contractUrl }
    );
    return response.data;
  } catch (error) {
    console.error("Error sending contract email:", error);
    throw error;
  }
}

export function sendStudentScheduleAsIcs(studentId, role = "admin") {
  const base = role === "instructor" ? "/api/instructor" : "/api/admin";
  return axios
    .post(`${base}/students/${encodeURIComponent(studentId)}/send-schedule`)
    .then((r) => r.data);
}
