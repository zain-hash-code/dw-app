import axios from "@/utils/axios";

/**
 * Fetch all instructors with optional filtering and ordering
 * @param {Object} params - Query parameters (search, ordering)
 * @returns {Promise} - Promise with instructors data
 */
export function fetchInstructors(params = {}) {
  console.log('📥 Fetching instructors with params:', params);
  return axios
    .get("/admin/instructors", { params })
    .then((response) => {
      console.log('✅ Instructors fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error fetching instructors:', error);
      throw error;
    });
}

/**
 * Delete an instructor
 * @param {string} instructorId - Instructor ID
 * @returns {Promise} - Promise with deletion result
 */
export function deleteInstructor(instructorId) {
  console.log('🗑️ Deleting instructor:', instructorId);
  return axios
    .delete(`/admin/instructors/${instructorId}`)
    .then((response) => {
      console.log('✅ Instructor deleted');
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error deleting instructor:', error);
      throw error;
    });
}

/**
 * Activate an instructor
 * @param {string} instructorId - Instructor ID
 * @returns {Promise} - Promise with activation result
 */
export function enableInstructor(instructorId) {
  console.log('✅ Activating instructor:', instructorId);
  return axios
    .put(`/admin/instructors/${instructorId}/activate`)
    .then((response) => {
      console.log('✅ Instructor activated');
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error activating instructor:', error);
      throw error;
    });
}

/**
 * Deactivate an instructor
 * @param {string} instructorId - Instructor ID
 * @returns {Promise} - Promise with deactivation result
 */
export function disableInstructor(instructorId) {
  console.log('⛔ Deactivating instructor:', instructorId);
  return axios
    .put(`/admin/instructors/${instructorId}/deactivate`)
    .then((response) => {
      console.log('✅ Instructor deactivated');
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error deactivating instructor:', error);
      throw error;
    });
}

/**
 * Create a new instructor
 * @param {Object} instructorData - Instructor data
 * @returns {Promise} - Promise with created instructor
 */
export function createInstructor(instructorData) {
  console.log('📤 Creating instructor:', instructorData);
  return axios
    .post("/admin/instructors", instructorData)
    .then((response) => {
      console.log('✅ Instructor created:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error creating instructor:', error);
      throw error;
    });
}

/**
 * Fetch a single instructor by ID
 * @param {string} id - Instructor ID
 * @returns {Promise} - Promise with instructor data
 */
export function fetchInstructor(id) {
  console.log('📥 Fetching instructor:', id);
  return axios
    .get(`/admin/instructors/${id}`)
    .then((response) => {
      console.log('✅ Instructor fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error fetching instructor:', error);
      throw error;
    });
}

/**
 * Update an instructor
 * @param {string} id - Instructor ID
 * @param {Object} instructorData - Updated instructor data
 * @returns {Promise} - Promise with updated instructor
 */
export function updateInstructor(id, instructorData) {
  console.log('📤 Updating instructor:', id, instructorData);
  return axios
    .put(`/admin/instructors/${id}`, instructorData)
    .then((response) => {
      console.log('✅ Instructor updated:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error updating instructor:', error);
      throw error;
    });
}

/**
 * Fetch instructor payments
 * @param {string} instructorId - Instructor ID
 * @param {Object} params - Query parameters
 * @returns {Promise} - Promise with payments data
 */
export function fetchInstructorPayments(instructorId, params = {}) {
  console.log('📥 Fetching instructor payments:', instructorId, params);
  return axios
    .get(`/admin/instructors/${instructorId}/payments`, { params })
    .then((response) => {
      console.log('✅ Instructor payments fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error fetching instructor payments:', error);
      throw error;
    });
}

/**
 * Create instructor payment
 * @param {string} instructorId - Instructor ID
 * @param {Object} paymentData - Payment data (amount, payment_type, notes)
 * @returns {Promise} - Promise with created payment
 */
export function addInstructorPayment(instructorId, paymentData) {
  console.log('📤 Creating instructor payment:', instructorId, paymentData);
  return axios
    .post(`/admin/instructors/${instructorId}/payments`, paymentData)
    .then((response) => {
      console.log('✅ Instructor payment created:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error creating instructor payment:', error);
      throw error;
    });
}

/**
 * Update instructor payment
 * @param {string} paymentId - Payment ID
 * @param {Object} paymentData - Updated payment data
 * @returns {Promise} - Promise with updated payment
 */
export function updateInstructorPayment(paymentId, paymentData) {
  console.log('📤 Updating instructor payment:', paymentId, paymentData);
  return axios
    .put(`/admin/instructors/payments/${paymentId}`, paymentData)
    .then((response) => {
      console.log('✅ Instructor payment updated:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error updating instructor payment:', error);
      throw error;
    });
}

/**
 * Delete instructor payment
 * @param {string} paymentId - Payment ID
 * @returns {Promise} - Promise with deletion result
 */
export function deleteInstructorPayment(paymentId) {
  console.log('🗑️ Deleting instructor payment:', paymentId);
  return axios
    .delete(`/admin/instructors/payments/${paymentId}`)
    .then((response) => {
      console.log('✅ Instructor payment deleted');
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error deleting instructor payment:', error);
      throw error;
    });
}

/**
 * Get payment details
 * @param {string} paymentId - Payment ID
 * @returns {Promise} - Promise with payment data
 */
export function fetchInstructorPayment(paymentId) {
  console.log('📥 Fetching instructor payment:', paymentId);
  return axios
    .get(`/admin/instructors/payments/${paymentId}`)
    .then((response) => {
      console.log('✅ Instructor payment fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error fetching instructor payment:', error);
      throw error;
    });
}

/**
 * Get instructors and contractors (legacy function for compatibility)
 * @returns {Promise} - Promise with instructors data
 */
export function getInstructorsAndContractors() {
  console.log('📥 Fetching instructors and contractors (legacy)');
  return axios
    .get("/admin/instructors")
    .then((response) => {
      console.log('✅ Instructors and contractors fetched:', response.data);
      // Return results array for compatibility with old code
      return response.data.results || response.data;
    })
    .catch((error) => {
      console.error('❌ Error fetching instructors and contractors:', error);
      throw error;
    });
}

/**
 * Fetch instructor for editing (legacy function for compatibility)
 * Uses the same endpoint as fetchInstructor
 * @param {string} id - Instructor ID
 * @returns {Promise} - Promise with instructor data
 */
export function fetchInstructorForEdit(id) {
  console.log('📥 Fetching instructor for edit:', id);
  return fetchInstructor(id);
}

/**
 * Filter instructor payments by date range (legacy function)
 * Note: This endpoint may not exist in Django backend yet
 * @param {string} instructorId - Instructor ID
 * @param {Object} dateRange - Date range filter
 * @returns {Promise} - Promise with filtered payments
 */
export function filterInstructorPayments(instructorId, dateRange) {
  console.log('📥 Filtering instructor payments:', instructorId, dateRange);
  // For now, just fetch all payments - filtering can be done client-side
  return fetchInstructorPayments(instructorId);
}

/**
 * Filter instructor student count by date range (legacy function)
 * Note: This endpoint may not exist in Django backend yet
 * @param {string} instructorId - Instructor ID
 * @param {Object} dateRange - Date range filter
 * @returns {Promise} - Promise with student count data
 */
export function filterInstructorStudentCount(instructorId, dateRange) {
  console.log('📥 Filtering instructor student count:', instructorId, dateRange);
  console.warn('filterInstructorStudentCount: This endpoint may not be available in Django backend');
  // Return empty data for now
  return Promise.resolve({ count: 0, students: [] });
}

/**
 * Filter instructor rate payments (legacy function)
 * Note: This endpoint may not exist in Django backend yet
 * @param {string} instructorId - Instructor ID
 * @param {Object} filterData - Filter parameters
 * @returns {Promise} - Promise with rate payment data
 */
export function filterInstructorRatePayments(instructorId, filterData) {
  console.log('📥 Filtering instructor rate payments:', instructorId, filterData);
  console.warn('filterInstructorRatePayments: This endpoint may not be available in Django backend');
  // Return empty data for now
  return Promise.resolve({ payments: [] });
}

/**
 * Fetch students for a specific instructor (admin view)
 * @param {string} instructorId - Instructor ID
 * @param {Object} params - Query parameters (search, ordering)
 * @returns {Promise} - Promise with students data
 */
export function fetchInstructorStudents(instructorId, params = {}) {
  console.log('📥 Fetching students for instructor:', instructorId, params);
  return axios
    .get(`/admin/instructors/${instructorId}/students`, { params })
    .then((response) => {
      console.log('✅ Instructor students fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error fetching instructor students:', error);
      throw error;
    });
}
/**
 * Fetch instructor statistics
 * @returns {Promise} - Promise with instructor stats data
 */
export function fetchInstructorStats() {
  console.log('📥 Fetching instructor statistics');
  return axios
    .get("/admin/instructors/stats")
    .then((response) => {
      console.log('✅ Instructor stats fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error fetching instructor stats:', error);
      throw error;
    });
}

/**
 * Fetch documents for a specific instructor's students
 * @param {string} instructorId - Instructor ID
 * @param {Object} params - Query parameters (student, doc_type, search, ordering)
 * @returns {Promise} - Promise with documents data
 */
export function fetchInstructorDocuments(instructorId, params = {}) {
  console.log('📥 Fetching documents for instructor:', instructorId, params);
  return axios
    .get(`/admin/instructors/${instructorId}/documents`, { params })
    .then((response) => {
      console.log('✅ Instructor documents fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error fetching instructor documents:', error);
      throw error;
    });
}

/**
 * Fetch driving sessions for a specific instructor
 * @param {string} instructorId - Instructor ID
 * @param {Object} params - Query parameters (session_date, ordering)
 * @returns {Promise} - Promise with driving sessions data
 */
export function fetchInstructorDrivingSessions(instructorId, params = {}) {
  console.log('📥 Fetching driving sessions for instructor:', instructorId, params);
  return axios
    .get(`/admin/instructors/${instructorId}/driving-sessions`, { params })
    .then((response) => {
      console.log('✅ Instructor driving sessions fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error('❌ Error fetching instructor driving sessions:', error);
      throw error;
    });
}