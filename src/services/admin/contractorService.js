import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export function fetchContractors(params) {
  return axios
    .get("/admin/contractors", { params })
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error fetching contractors:", error);
      throw error;
    });
}

export function deleteContractor(contractorId) {
  return axios
    .delete(`/admin/contractors/${contractorId}`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error deleting contractor:", error);
      throw error;
    });
}

export function enableContractor(contractorId) {
  return axios
    .put(`/admin/contractors/${contractorId}/activate`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error enabling contractor:", error);
      throw error;
    });
}

export function createContractor(contractorData) {
  return axios
    .post("/admin/contractors", contractorData)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error creating contractor:", error);
      throw error;
    });
}

export function fetchContractor(id) {
  return axios
    .get(`/admin/contractors/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error fetching contractor:", error);
      throw error;
    });
}

export function updateContractor(id, contractorData) {
  return axios
    .put(`/admin/contractors/${id}`, contractorData)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error updating contractor:", error);
      throw error;
    });
}

// Contractor Stats API
export function fetchContractorStats() {
  return axios
    .get(`/admin/contractors/stats`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error fetching contractor stats:", error);
      throw error;
    });
}

// Contractor Students API
export function fetchContractorStudents(contractorId, params = {}) {
  return axios
    .get(`/admin/contractors/${contractorId}/students`, { params })
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error fetching contractor students:", error);
      throw error;
    });
}

export function assignStudentToContractor(contractorId, studentData) {
  return axios
    .post(`/admin/contractors/${contractorId}/students`, studentData)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error assigning student to contractor:", error);
      throw error;
    });
}

export function fetchContractorStudent(contractorId, studentId) {
  return axios
    .get(`/admin/contractors/${contractorId}/students/${studentId}`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error fetching contractor student:", error);
      throw error;
    });
}

export function updateContractorStudent(contractorId, studentId, studentData) {
  return axios
    .put(`/admin/contractors/${contractorId}/students/${studentId}`, studentData)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error updating contractor student:", error);
      throw error;
    });
}

export function unassignStudentFromContractor(contractorId, studentId) {
  return axios
    .delete(`/admin/contractors/${contractorId}/students/${studentId}`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error unassigning student from contractor:", error);
      throw error;
    });
}

// Payment-related functions
export function fetchContractorPayments(contractorId, params = {}) {
  return axios
    .get(`/admin/contractors/${contractorId}/payments`, { params })
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error fetching contractor payments:", error);
      throw error;
    });
}

export function addContractorPayment(contractorId, paymentData) {
  return axios
    .post(`/admin/contractors/${contractorId}/payments`, paymentData)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error adding contractor payment:", error);
      throw error;
    });
}

export function fetchContractorPayment(paymentId) {
  return axios
    .get(`/admin/contractors/payments/${paymentId}`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error fetching contractor payment:", error);
      throw error;
    });
}

export function updateContractorPayment(paymentId, paymentData) {
  return axios
    .put(`/admin/contractors/payments/${paymentId}`, paymentData)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error updating contractor payment:", error);
      throw error;
    });
}

export function deleteContractorPayment(paymentId) {
  return axios
    .delete(`/admin/contractors/payments/${paymentId}`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error deleting contractor payment:", error);
      throw error;
    });
}
