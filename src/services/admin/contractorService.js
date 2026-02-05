/**
 * @fileoverview Contractor Service for Admin
 * 
 * This service handles all contractor-related operations for administrators,
 * including contractor management, student assignments, payment tracking,
 * and contractor statistics. Contractors are independent instructors who
 * work with the driving school on a contract basis.
 * 
 * @module services/admin/contractorService
 */

import axios from "@/utils/axios";

// ============================================================================
// CONTRACTOR MANAGEMENT
// ============================================================================

/**
 * Fetch all contractors with optional filtering and pagination
 * @param {Object} params - Query parameters for filtering and pagination
 * @param {string} [params.search] - Search term for contractor name or email
 * @param {string} [params.status] - Filter by status (active, inactive)
 * @param {string} [params.ordering] - Sort field (e.g., "-created_at", "name")
 * @param {number} [params.page] - Page number for pagination
 * @param {number} [params.page_size] - Number of items per page
 * @returns {Promise<Object>} Promise resolving to paginated contractors data
 * @throws {Error} If the request fails
 */
export function fetchContractors(params) {
  return axios
    .get("/admin/contractors", { params })
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error fetching contractors:", error);
      throw error;
    });
}

/**
 * Delete (deactivate) a contractor
 * Soft deletes the contractor by setting their status to inactive
 * @param {string} contractorId - Contractor ID
 * @returns {Promise<Object>} Promise resolving to deletion confirmation
 * @throws {Error} If the deletion fails
 */
export function deleteContractor(contractorId) {
  return axios
    .delete(`/admin/contractors/${contractorId}`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error deleting contractor:", error);
      throw error;
    });
}

/**
 * Enable (activate) a contractor
 * Reactivates a previously deactivated contractor
 * @param {string} contractorId - Contractor ID
 * @returns {Promise<Object>} Promise resolving to updated contractor data
 * @throws {Error} If the activation fails
 */
export function enableContractor(contractorId) {
  return axios
    .put(`/admin/contractors/${contractorId}/activate`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error enabling contractor:", error);
      throw error;
    });
}

/**
 * Create a new contractor
 * @param {Object} contractorData - Contractor data
 * @param {string} contractorData.first_name - Contractor first name
 * @param {string} contractorData.last_name - Contractor last name
 * @param {string} contractorData.email - Contractor email address
 * @param {string} [contractorData.phone] - Contractor phone number
 * @param {string} [contractorData.address] - Contractor address
 * @param {string} [contractorData.city] - Contractor city
 * @param {string} [contractorData.state] - Contractor state
 * @param {string} [contractorData.zip_code] - Contractor ZIP code
 * @param {number} [contractorData.rate] - Contractor hourly rate
 * @param {string} [contractorData.notes] - Additional notes
 * @returns {Promise<Object>} Promise resolving to created contractor data
 * @throws {Error} If the creation fails
 */
export function createContractor(contractorData) {
  return axios
    .post("/admin/contractors", contractorData)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error creating contractor:", error);
      throw error;
    });
}

/**
 * Fetch a single contractor by ID
 * @param {string} id - Contractor ID
 * @returns {Promise<Object>} Promise resolving to contractor data
 * @throws {Error} If the contractor is not found or request fails
 */
export function fetchContractor(id) {
  return axios
    .get(`/admin/contractors/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error fetching contractor:", error);
      throw error;
    });
}

/**
 * Update an existing contractor
 * @param {string} id - Contractor ID
 * @param {Object} contractorData - Updated contractor data
 * @param {string} [contractorData.first_name] - Contractor first name
 * @param {string} [contractorData.last_name] - Contractor last name
 * @param {string} [contractorData.email] - Contractor email address
 * @param {string} [contractorData.phone] - Contractor phone number
 * @param {string} [contractorData.address] - Contractor address
 * @param {number} [contractorData.rate] - Contractor hourly rate
 * @param {string} [contractorData.notes] - Additional notes
 * @returns {Promise<Object>} Promise resolving to updated contractor data
 * @throws {Error} If the update fails
 */
export function updateContractor(id, contractorData) {
  return axios
    .put(`/admin/contractors/${id}`, contractorData)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error updating contractor:", error);
      throw error;
    });
}

// ============================================================================
// CONTRACTOR STATISTICS
// ============================================================================

/**
 * Fetch contractor statistics and metrics
 * Provides aggregate data about all contractors including total count,
 * active contractors, total students assigned, and payment summaries
 * @returns {Promise<Object>} Promise resolving to contractor statistics
 * @throws {Error} If the request fails
 */
export function fetchContractorStats() {
  return axios
    .get(`/admin/contractors/stats`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error fetching contractor stats:", error);
      throw error;
    });
}

// ============================================================================
// CONTRACTOR STUDENT MANAGEMENT
// ============================================================================

/**
 * Fetch students assigned to a specific contractor
 * @param {string} contractorId - Contractor ID
 * @param {Object} [params={}] - Query parameters for filtering and pagination
 * @param {string} [params.search] - Search term for student name or email
 * @param {string} [params.status] - Filter by student status
 * @param {string} [params.ordering] - Sort field
 * @param {number} [params.page] - Page number for pagination
 * @param {number} [params.page_size] - Number of items per page
 * @returns {Promise<Object>} Promise resolving to paginated students data
 * @throws {Error} If the request fails
 */
export function fetchContractorStudents(contractorId, params = {}) {
  return axios
    .get(`/admin/contractors/${contractorId}/students`, { params })
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error fetching contractor students:", error);
      throw error;
    });
}

/**
 * Assign a student to a contractor
 * @param {string} contractorId - Contractor ID
 * @param {Object} studentData - Student assignment data
 * @param {string} studentData.student_id - Student ID to assign
 * @param {string} [studentData.notes] - Assignment notes
 * @param {string} [studentData.start_date] - Assignment start date
 * @returns {Promise<Object>} Promise resolving to assignment confirmation
 * @throws {Error} If the assignment fails
 */
export function assignStudentToContractor(contractorId, studentData) {
  return axios
    .post(`/admin/contractors/${contractorId}/students`, studentData)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error assigning student to contractor:", error);
      throw error;
    });
}

/**
 * Fetch details of a specific student assigned to a contractor
 * @param {string} contractorId - Contractor ID
 * @param {string} studentId - Student ID
 * @returns {Promise<Object>} Promise resolving to student data
 * @throws {Error} If the student is not found or request fails
 */
export function fetchContractorStudent(contractorId, studentId) {
  return axios
    .get(`/admin/contractors/${contractorId}/students/${studentId}`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error fetching contractor student:", error);
      throw error;
    });
}

/**
 * Update a student's assignment details for a contractor
 * @param {string} contractorId - Contractor ID
 * @param {string} studentId - Student ID
 * @param {Object} studentData - Updated student assignment data
 * @param {string} [studentData.notes] - Updated assignment notes
 * @param {string} [studentData.status] - Updated assignment status
 * @returns {Promise<Object>} Promise resolving to updated student data
 * @throws {Error} If the update fails
 */
export function updateContractorStudent(contractorId, studentId, studentData) {
  return axios
    .put(`/admin/contractors/${contractorId}/students/${studentId}`, studentData)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error updating contractor student:", error);
      throw error;
    });
}

/**
 * Unassign a student from a contractor
 * Removes the student assignment but does not delete the student
 * @param {string} contractorId - Contractor ID
 * @param {string} studentId - Student ID
 * @returns {Promise<Object>} Promise resolving to unassignment confirmation
 * @throws {Error} If the unassignment fails
 */
export function unassignStudentFromContractor(contractorId, studentId) {
  return axios
    .delete(`/admin/contractors/${contractorId}/students/${studentId}`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error unassigning student from contractor:", error);
      throw error;
    });
}

// ============================================================================
// CONTRACTOR PAYMENT MANAGEMENT
// ============================================================================

/**
 * Fetch all payments for a specific contractor
 * @param {string} contractorId - Contractor ID
 * @param {Object} [params={}] - Query parameters for filtering and pagination
 * @param {string} [params.start_date] - Filter payments from this date
 * @param {string} [params.end_date] - Filter payments until this date
 * @param {string} [params.status] - Filter by payment status
 * @param {string} [params.ordering] - Sort field
 * @param {number} [params.page] - Page number for pagination
 * @returns {Promise<Object>} Promise resolving to paginated payments data
 * @throws {Error} If the request fails
 */
export function fetchContractorPayments(contractorId, params = {}) {
  return axios
    .get(`/admin/contractors/${contractorId}/payments`, { params })
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error fetching contractor payments:", error);
      throw error;
    });
}

/**
 * Add a new payment for a contractor
 * @param {string} contractorId - Contractor ID
 * @param {Object} paymentData - Payment data
 * @param {number} paymentData.amount - Payment amount
 * @param {string} paymentData.date - Payment date (YYYY-MM-DD)
 * @param {string} [paymentData.description] - Payment description
 * @param {string} [paymentData.payment_method] - Payment method
 * @param {string} [paymentData.notes] - Additional notes
 * @returns {Promise<Object>} Promise resolving to created payment data
 * @throws {Error} If the creation fails
 */
export function addContractorPayment(contractorId, paymentData) {
  return axios
    .post(`/admin/contractors/${contractorId}/payments`, paymentData)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error adding contractor payment:", error);
      throw error;
    });
}

/**
 * Fetch a single contractor payment by ID
 * @param {string} paymentId - Payment ID
 * @returns {Promise<Object>} Promise resolving to payment data
 * @throws {Error} If the payment is not found or request fails
 */
export function fetchContractorPayment(paymentId) {
  return axios
    .get(`/admin/contractors/payments/${paymentId}`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error fetching contractor payment:", error);
      throw error;
    });
}

/**
 * Update an existing contractor payment
 * @param {string} paymentId - Payment ID
 * @param {Object} paymentData - Updated payment data
 * @param {number} [paymentData.amount] - Payment amount
 * @param {string} [paymentData.date] - Payment date (YYYY-MM-DD)
 * @param {string} [paymentData.description] - Payment description
 * @param {string} [paymentData.payment_method] - Payment method
 * @param {string} [paymentData.notes] - Additional notes
 * @returns {Promise<Object>} Promise resolving to updated payment data
 * @throws {Error} If the update fails
 */
export function updateContractorPayment(paymentId, paymentData) {
  return axios
    .put(`/admin/contractors/payments/${paymentId}`, paymentData)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error updating contractor payment:", error);
      throw error;
    });
}

/**
 * Delete a contractor payment
 * @param {string} paymentId - Payment ID
 * @returns {Promise<Object>} Promise resolving to deletion confirmation
 * @throws {Error} If the deletion fails
 */
export function deleteContractorPayment(paymentId) {
  return axios
    .delete(`/admin/contractors/payments/${paymentId}`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("❌ Error deleting contractor payment:", error);
      throw error;
    });
}
