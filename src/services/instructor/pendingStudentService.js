import axios from "@/utils/axios";

export function fetchPendingStudents(params) {
  return axios
    .get("/api/instructor/pending-students", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

// Fetch details of a specific pending student assigned to the authenticated instructor
export function fetchPendingStudent(id) {
  return axios
    .get(`/api/instructor/pending-students/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

// Transfer a pending student to the students table
export function transferPendingStudent(id) {
  return axios
    .delete(`/api/instructor/pending-students/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function archivePendingStudent(id) {
  return axios
    .delete(`/api/instructor/archive-pending-students/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}