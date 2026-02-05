/**
 * Admin Instructor Service
 * 
 * Comprehensive service for managing instructors from the admin perspective.
 * Handles instructor CRUD operations, activation/deactivation, payment management,
 * and retrieval of instructor-related data (students, sessions, documents, statistics).
 * 
 * All functions include console logging for debugging and monitoring.
 */

import axios from "@/utils/axios";

/**
 * Fetch all instructors with optional filtering and ordering
 * 
 * @param {Object} params - Query parameters (search, ordering)
 * @param {string} params.search - Search term for filtering instructors
 * @param {string} params.ordering - Field to order by (e.g., 'name', '-created')
 * @returns {Promise<Object>} Paginated instructors data
 * @throws {Error} If the fetch operation fails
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
 * Delete an instructor from the system
 * 
 * Permanently removes an instructor. Use with caution as this may affect
 * related student assignments and session data.
 * 
 * @param {string|number} instructorId - Instructor ID
 * @returns {Promise<Object>} Deletion confirmation
 * @throws {Error} If the deletion fails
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
 * Activate an instructor account
 * 
 * Enables an instructor to log in and access the system. Activated instructors
 * can be assigned students and manage driving sessions.
 * 
 * @param {string|number} instructorId - Instructor ID
 * @returns {Promise<Object>} Activation confirmation
 * @throws {Error} If the activation fails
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
 * Deactivate an instructor account
 * 
 * Disables an instructor's access to the system. Deactivated instructors
 * cannot log in but their data is preserved.
 * 
 * @param {string|number} instructorId - Instructor ID
 * @returns {Promise<Object>} Deactivation confirmation
 * @throws {Error} If the deactivation fails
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
 * Create a new instructor in the system
 * 
 * @param {Object} instructorData - Instructor information
 * @param {string} instructorData.first_name - Instructor's first name
 * @param {string} instructorData.last_name - Instructor's last name
 * @param {string} instructorData.email - Instructor's email address
 * @param {string} instructorData.phone - Instructor's phone number
 * @param {boolean} instructorData.is_active - Whether the instructor is active
 * @returns {Promise<Object>} Created instructor data
 * @throws {Error} If the creation fails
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
 * Fetch detailed information for a single instructor
 * 
 * @param {string|number} id - Instructor ID
 * @returns {Promise<Object>} Complete instructor data
 * @throws {Error} If the fetch operation fails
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
 * Update instructor information
 * 
 * @param {string|number} id - Instructor ID
 * @param {Object} instructorData - Updated instructor information
 * @returns {Promise<Object>} Updated instructor data
 * @throws {Error} If the update fails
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
 * Fetch payment history for an instructor
 * 
 * Retrieves all payments made to an instructor with optional filtering.
 * 
 * @param {string|number} instructorId - Instructor ID
 * @param {Object} params - Query parameters (date filters, pagination)
 * @returns {Promise<Object>} Paginated payments data
 * @throws {Error} If the fetch operation fails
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
 * Create a new payment record for an instructor
 * 
 * Records a payment made to an instructor for completed sessions or other services.
 * 
 * @param {string|number} instructorId - Instructor ID
 * @param {Object} paymentData - Payment information
 * @param {number} paymentData.amount - Payment amount
 * @param {string} paymentData.payment_type - Type of payment (e.g., 'session', 'bonus')
 * @param {string} paymentData.notes - Optional payment notes
 * @returns {Promise<Object>} Created payment data
 * @throws {Error} If the creation fails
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
 * Update an existing instructor payment record
 * 
 * @param {string|number} paymentId - Payment ID
 * @param {Object} paymentData - Updated payment information
 * @returns {Promise<Object>} Updated payment data
 * @throws {Error} If the update fails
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
 * Delete an instructor payment record
 * 
 * @param {string|number} paymentId - Payment ID
 * @returns {Promise<Object>} Deletion confirmation
 * @throws {Error} If the deletion fails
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
 * Get detailed information for a specific payment
 * 
 * @param {string|number} paymentId - Payment ID
 * @returns {Promise<Object>} Payment data
 * @throws {Error} If the fetch operation fails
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
 * Get all instructors and contractors (legacy compatibility function)
 * 
 * Returns instructors data in a format compatible with older code.
 * Extracts the results array from paginated response.
 * 
 * @returns {Promise<Array>} Array of instructor objects
 * @throws {Error} If the fetch operation fails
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
 * Fetch instructor for editing (legacy compatibility function)
 * 
 * Alias for fetchInstructor() to maintain compatibility with older code.
 * 
 * @param {string|number} id - Instructor ID
 * @returns {Promise<Object>} Instructor data
 */
export function fetchInstructorForEdit(id) {
  console.log('📥 Fetching instructor for edit:', id);
  return fetchInstructor(id);
}

/**
 * Filter instructor payments by date range (legacy function)
 * 
 * Note: Backend endpoint may not support date filtering yet.
 * Currently fetches all payments - filtering should be done client-side.
 * 
 * @param {string|number} instructorId - Instructor ID
 * @param {Object} dateRange - Date range filter (not currently used)
 * @returns {Promise<Object>} All payments for the instructor
 */
export function filterInstructorPayments(instructorId, dateRange) {
  console.log('📥 Filtering instructor payments:', instructorId, dateRange);
  // For now, just fetch all payments - filtering can be done client-side
  return fetchInstructorPayments(instructorId);
}

/**
 * Filter instructor student count by date range (legacy function)
 * 
 * Note: This endpoint does not exist in the Django backend yet.
 * Returns placeholder data.
 * 
 * @param {string|number} instructorId - Instructor ID
 * @param {Object} dateRange - Date range filter
 * @returns {Promise<Object>} Placeholder student count data
 */
export function filterInstructorStudentCount(instructorId, dateRange) {
  console.log('📥 Filtering instructor student count:', instructorId, dateRange);
  console.warn('filterInstructorStudentCount: This endpoint may not be available in Django backend');
  // Return empty data for now
  return Promise.resolve({ count: 0, students: [] });
}

/**
 * Filter instructor rate payments (legacy function)
 * 
 * Note: This endpoint does not exist in the Django backend yet.
 * Returns placeholder data.
 * 
 * @param {string|number} instructorId - Instructor ID
 * @param {Object} filterData - Filter parameters
 * @returns {Promise<Object>} Placeholder rate payment data
 */
export function filterInstructorRatePayments(instructorId, filterData) {
  console.log('📥 Filtering instructor rate payments:', instructorId, filterData);
  console.warn('filterInstructorRatePayments: This endpoint may not be available in Django backend');
  // Return empty data for now
  return Promise.resolve({ payments: [] });
}

/**
 * Fetch all students assigned to a specific instructor
 * 
 * @param {string|number} instructorId - Instructor ID
 * @param {Object} params - Query parameters (search, ordering, pagination)
 * @returns {Promise<Object>} Paginated students data
 * @throws {Error} If the fetch operation fails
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
 * Fetch system-wide instructor statistics
 * 
 * Retrieves aggregated statistics about all instructors including
 * session counts, student assignments, and performance metrics.
 * 
 * @returns {Promise<Object>} Instructor statistics data
 * @throws {Error} If the fetch operation fails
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
 * Fetch documents for students assigned to a specific instructor
 * 
 * Retrieves student documents (licenses, permits, etc.) filtered by instructor.
 * 
 * @param {string|number} instructorId - Instructor ID
 * @param {Object} params - Query parameters (student, doc_type, search, ordering)
 * @returns {Promise<Object>} Paginated documents data
 * @throws {Error} If the fetch operation fails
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
 * Fetch driving sessions conducted by a specific instructor
 * 
 * @param {string|number} instructorId - Instructor ID
 * @param {Object} params - Query parameters (session_date, ordering, pagination)
 * @returns {Promise<Object>} Paginated driving sessions data
 * @throws {Error} If the fetch operation fails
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