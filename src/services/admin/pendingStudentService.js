import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

// Fetch all pending students for the admin
export function fetchPendingStudents(params) {
  return axios
    .get("/api/admin/pending-students", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

// Fetch details of a specific pending student for the admin
export function fetchPendingStudent(id) {
  return axios
    .get(`/api/admin/pending-students/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

// Delete a specific pending student for the admin
export function deletePendingStudent(id, instructorId, isAssigning) {
  return axios
    .delete(`/api/admin/pending-students/${id}`, { data: { instructorId, isAssigning } })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function archivePendingStudent(id) {
  return axios
    .delete(`/api/admin/archive-pending-students/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function mergePendingStudents(currentStudentId, existingStudentId, isExistingStudentPending) {
  return axios
    .post(`/api/admin/merge-students`, { currentStudentId, existingStudentId, isExistingStudentPending, mergeType:'pending-students' })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
