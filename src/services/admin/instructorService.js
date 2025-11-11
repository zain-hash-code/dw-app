import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

/**
 * Fetch paginated list of instructors
 * @param {Object} params - Query parameters (page, per_page/page_size, search)
 * @returns {Promise} Paginated instructors list in Laravel format for UI compatibility
 */
export function fetchInstructors(params) {
  // Convert per_page to page_size for Django API
  const djangoParams = { ...params };
  if (djangoParams.per_page) {
    djangoParams.page_size = djangoParams.per_page;
    delete djangoParams.per_page;
  }

  return axios
    .get("/api/v0/admin/instructors", { params: djangoParams })
    .then((response) => {
      // Convert Django pagination format to Laravel format for UI compatibility
      const djangoData = response.data;
      return {
        data: djangoData.results || [],
        current_page: parseInt(djangoParams.page) || 1,
        per_page: parseInt(djangoParams.page_size) || 15,
        total: djangoData.count || 0,
        last_page: Math.ceil((djangoData.count || 0) / (parseInt(djangoParams.page_size) || 15)),
        from: djangoData.results?.length > 0 ? ((parseInt(djangoParams.page) || 1) - 1) * (parseInt(djangoParams.page_size) || 15) + 1 : 0,
        to: djangoData.results?.length > 0 ? ((parseInt(djangoParams.page) || 1) - 1) * (parseInt(djangoParams.page_size) || 15) + djangoData.results.length : 0,
        // Keep original Django pagination for reference
        next: djangoData.next,
        previous: djangoData.previous
      };
    })
    .catch((error) => {
      throw error;
    });
}

/**
 * Delete an instructor
 * @param {string} instructorId - Instructor UUID
 * @returns {Promise} Delete response
 */
export function deleteInstructor(instructorId) {
  return axios
    .delete(`/api/v0/admin/instructors/${instructorId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Activate an instructor account
 * @param {string} instructorId - Instructor UUID
 * @returns {Promise} Activation response
 */
export function enableInstructor(instructorId) {
  return axios
    .post(`/api/v0/admin/instructors/${instructorId}/activate`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Create a new instructor
 * @param {Object} instructorData - Instructor data object
 * @returns {Promise} Created instructor response
 */
export function createInstructor(instructorData) {
  return axios
    .post("/api/v0/admin/instructors", instructorData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch instructor details by ID
 * @param {string} id - Instructor UUID
 * @returns {Promise} Instructor details
 */
export function fetchInstructor(id) {
  return axios
    .get(`/api/v0/admin/instructors/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch instructor for editing (Legacy endpoint - use fetchInstructor instead)
 * @param {string} id - Instructor UUID
 * @returns {Promise} Instructor edit data
 */
export function fetchInstructorForEdit(id) {
  return axios
    .get(`/api/v0/admin/instructors/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Update instructor information
 * @param {string} id - Instructor UUID
 * @param {Object} instructorData - Updated instructor data
 * @returns {Promise} Updated instructor response
 */
export function updateInstructor(id, instructorData) {
  return axios
    .patch(`/api/v0/admin/instructors/${id}`, instructorData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch instructor statistics (Legacy endpoint - may need backend implementation)
 * @param {string} instructor_id - Instructor UUID
 * @param {string} query - Search query
 * @returns {Promise} Instructor stats
 */
export function fetchInstructorStats(instructor_id, query) {
  return axios
    .get(`/api/v0/admin/instructors/${instructor_id}/students?search=${query}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch instructor payments
 * @param {string} instructorId - Instructor UUID
 * @returns {Promise} Instructor payments list
 */
export function fetchInstructorPayments(instructorId) {
  return axios
    .get(`/api/v0/admin/instructors/${instructorId}/payments`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Filter instructor payments by date range (Legacy endpoint)
 * @param {string} instructorId - Instructor UUID
 * @param {Object} dateRange - Date range filter
 * @returns {Promise} Filtered payments
 */
export function filterInstructorPayments(instructorId, dateRange) {
  return axios
    .post(`/api/v0/admin/instructors/${instructorId}/filter-payments`, dateRange)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Filter instructor student count by date range (Legacy endpoint)
 * @param {string} instructorId - Instructor UUID
 * @param {Object} dateRange - Date range filter
 * @returns {Promise} Filtered student count
 */
export function filterInstructorStudentCount(instructorId, dateRange) {
  return axios
    .post(`/api/v0/admin/instructors/${instructorId}/filter-students`, dateRange)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Add instructor payment
 * @param {string} instructorId - Instructor UUID
 * @param {Object} paymentData - Payment data
 * @returns {Promise} Created payment response
 */
export function addInstructorPayment(instructorId, paymentData) {
  return axios
    .post(`/api/v0/admin/instructors/${instructorId}/payments`, paymentData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Update instructor payment
 * @param {string} paymentId - Payment UUID
 * @param {Object} paymentData - Updated payment data
 * @returns {Promise} Updated payment response
 */
export function updateInstructorPayment(paymentId, paymentData) {
  return axios
    .patch(`/api/v0/admin/instructors/payments/${paymentId}`, paymentData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Delete instructor payment
 * @param {string} paymentId - Payment UUID
 * @returns {Promise} Delete response
 */
export function deleteInstructorPayment(paymentId) {
  return axios
    .delete(`/api/v0/admin/instructors/payments/${paymentId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Get instructors and contractors list (Legacy endpoint)
 * @returns {Promise} Instructors and contractors list
 */
export function getInstructorsAndContractors() {
  return axios
    .get("/api/v0/admin/instructors-and-contractors")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Filter instructor rate payments (Legacy endpoint)
 * @param {string} instructorId - Instructor UUID
 * @param {Object} filterData - Filter parameters
 * @returns {Promise} Filtered rate payments
 */
export function filterInstructorRatePayments(instructorId, filterData) {
  return axios
    .get(`/api/v0/admin/instructor-rate-payments/${instructorId}/filter`, {
      params: filterData,
    })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Get instructors calendar data
 * @returns {Promise} Instructors calendar data
 */
export function fetchInstructorsCalendar() {
  return axios
    .get("/api/v0/admin/instructors/calendar")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
