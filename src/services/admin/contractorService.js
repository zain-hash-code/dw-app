import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

/**
 * Fetch paginated list of contractors
 * @param {Object} params - Query parameters (page, per_page/page_size, search)
 * @returns {Promise} Paginated contractors list in Laravel format for UI compatibility
 */
export function fetchContractors(params) {
  // Convert per_page to page_size for Django API
  const djangoParams = { ...params };
  if (djangoParams.per_page) {
    djangoParams.page_size = djangoParams.per_page;
    delete djangoParams.per_page;
  }

  return axios
    .get("/api/v0/admin/contractors", { params: djangoParams })
    .then((response) => {
      // Convert Django pagination format to Laravel format for UI compatibility
      const djangoData = response.data;
      
      // Check if response has pagination structure
      if (djangoData.results !== undefined) {
        return {
          data: djangoData.results || [],
          current_page: parseInt(djangoParams.page) || 1,
          per_page: parseInt(djangoParams.page_size) || 15,
          total: djangoData.count || 0,
          last_page: Math.ceil((djangoData.count || 0) / (parseInt(djangoParams.page_size) || 15)),
          from: djangoData.results?.length > 0 ? ((parseInt(djangoParams.page) || 1) - 1) * (parseInt(djangoParams.page_size) || 15) + 1 : 0,
          to: djangoData.results?.length > 0 ? ((parseInt(djangoParams.page) || 1) - 1) * (parseInt(djangoParams.page_size) || 15) + djangoData.results.length : 0,
          next: djangoData.next,
          previous: djangoData.previous
        };
      }
      
      // If no pagination, return as is
      return djangoData;
    })
    .catch((error) => {
      throw error;
    });
}

/**
 * Delete a contractor
 * @param {string} contractorId - Contractor UUID
 * @returns {Promise} Delete response
 */
export function deleteContractor(contractorId) {
  return axios
    .delete(`/api/v0/admin/contractors/${contractorId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Activate a contractor account
 * @param {string} contractorId - Contractor UUID
 * @returns {Promise} Activation response
 */
export function enableContractor(contractorId) {
  return axios
    .post(`/api/v0/admin/contractors/${contractorId}/activate`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Create a new contractor
 * @param {Object} contractorData - Contractor data
 * @returns {Promise} Created contractor response
 */
export function createContractor(contractorData) {
  return axios
    .post("/api/v0/admin/contractors", contractorData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch contractor details by ID
 * @param {string} id - Contractor UUID
 * @returns {Promise} Contractor details
 */
export function fetchContractor(id) {
  return axios
    .get(`/api/v0/admin/contractors/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Update contractor information
 * @param {string} id - Contractor UUID
 * @param {Object} contractorData - Updated contractor data
 * @returns {Promise} Updated contractor response
 */
export function updateContractor(id, contractorData) {
  return axios
    .patch(`/api/v0/admin/contractors/${id}`, contractorData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch contractor statistics (Legacy endpoint)
 * @param {string} contractor_id - Contractor UUID
 * @param {string} query - Search query
 * @returns {Promise} Contractor stats
 */
export function fetchContractorStats(contractor_id, query) {
  return axios
    .get(`/api/v0/admin/contractors/${contractor_id}/details?search=${query}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

// Payment-related functions

/**
 * Fetch contractor payments (Legacy endpoint)
 * @param {string} contractorId - Contractor UUID
 * @returns {Promise} Contractor payments
 */
export function fetchContractorPayments(contractorId) {
  return axios
    .get(`/api/v0/admin/contractors/${contractorId}/payments`)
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
