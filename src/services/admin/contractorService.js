import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export function fetchContractors(params) {
  return axios
    .get("/api/admin/contractors", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function deleteContractor(contractorId) {
  return axios
    .delete(`/api/admin/contractors/${contractorId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function enableContractor(contractorId) {
  return axios
    .post(`/api/admin/contractors/${contractorId}/activate`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function createContractor(contractorData) {
  return axios
    .post("/api/admin/contractors", contractorData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchContractor(id) {
  return axios
    .get(`/api/admin/contractors/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updateContractor(id, contractorData) {
  return axios
    .put(`/api/admin/contractors/${id}`, contractorData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchContractorStats(contractor_id, query) {
  return axios
    .get(`/api/admin/contractors/${contractor_id}/details?search=${query}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

// Payment-related functions

export function fetchContractorPayments(contractorId) {
  return axios
    .get(`/api/admin/contractors/${contractorId}/payments`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function addContractorPayment(contractorId, paymentData) {
  return axios
    .post(`/api/admin/contractors/${contractorId}/payments`, paymentData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updateContractorPayment(paymentId, paymentData) {
  return axios
    .put(`/api/admin/contractors/payments/${paymentId}`, paymentData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function deleteContractorPayment(paymentId) {
  return axios
    .delete(`/api/admin/contractors/payments/${paymentId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
