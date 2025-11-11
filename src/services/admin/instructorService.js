import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export function fetchInstructors(params) {
  return axios
    .get("/api/admin/instructors", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function deleteInstructor(instructorId) {
  return axios
    .delete(`/api/admin/instructors/${instructorId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function enableInstructor(instructorId) {
  return axios
    .post(`/api/admin/instructors/${instructorId}/activate`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function createInstructor(instructorData) {
  return axios
    .post("/api/admin/instructors", instructorData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchInstructor(id) {
  return axios
    .get(`/api/admin/instructors/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchInstructorForEdit(id) {
  return axios
    .get(`/api/admin/instructors/${id}/edit`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updateInstructor(id, instructorData) {
  return axios
    .put(`/api/admin/instructors/${id}`, instructorData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchInstructorStats(instructor_id, query) {
  return axios
    .get(`/api/admin//${instructor_id}/students?search=${query}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchInstructorPayments(instructorId) {
  return axios
    .get(`/api/admin/instructors/${instructorId}/payments`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function filterInstructorPayments(instructorId, dateRange) {
  return axios
    .post(`/api/admin/instructors/${instructorId}/filter-payments`, dateRange)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function filterInstructorStudentCount(instructorId, dateRange) {
  return axios
    .post(`/api/admin/instructors/${instructorId}/filter-students`, dateRange)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function addInstructorPayment(instructorId, paymentData) {
  return axios
    .post(`/api/admin/instructors/${instructorId}/payments`, paymentData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updateInstructorPayment(paymentId, paymentData) {
  return axios
    .put(`/api/admin/instructors/payments/${paymentId}`, paymentData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function deleteInstructorPayment(paymentId) {
  return axios
    .delete(`/api/admin/instructors/payments/${paymentId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function getInstructorsAndContractors() {
  return axios
    .get("/api/admin/instructors-and-contractors")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function filterInstructorRatePayments(instructorId, filterData) {
  return axios
    .get(`/api/admin/instructor-rate-payments/${instructorId}/filter`, {
      params: filterData,
    })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
