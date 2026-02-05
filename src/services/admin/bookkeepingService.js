/**
 * @fileoverview Bookkeeping Service for Admin
 * 
 * This service handles all bookkeeping-related operations for administrators,
 * including revenue management, payment tracking, financial reporting, and
 * dashboard analytics. It provides comprehensive financial management capabilities
 * for tracking income, expenses, and generating financial reports.
 * 
 * @module services/admin/bookkeepingService
 */

import axios from "@/utils/axios";

// ============================================================================
// REVENUE MANAGEMENT
// ============================================================================

/**
 * Fetch all revenues with optional filtering and pagination
 * @param {Object} params - Query parameters for filtering and pagination
 * @param {string} [params.search] - Search term for revenue description
 * @param {string} [params.start_date] - Filter revenues from this date (YYYY-MM-DD)
 * @param {string} [params.end_date] - Filter revenues until this date (YYYY-MM-DD)
 * @param {string} [params.category] - Filter by revenue category
 * @param {string} [params.ordering] - Sort field (e.g., "-created_at", "amount")
 * @param {number} [params.page] - Page number for pagination
 * @param {number} [params.page_size] - Number of items per page
 * @returns {Promise<Object>} Promise resolving to paginated revenues data
 * @throws {Error} If the request fails
 */
export function fetchRevenues(params) {
  return axios
    .get("/api/admin/revenues", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Delete a revenue record
 * @param {string} revenueId - Revenue ID to delete
 * @returns {Promise<Object>} Promise resolving to deletion confirmation
 * @throws {Error} If the deletion fails
 */
export function deleteRevenue(revenueId) {
  return axios
    .delete(`/api/admin/revenues/${revenueId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Create a new revenue record
 * @param {Object} revenueData - Revenue data
 * @param {string} revenueData.description - Revenue description
 * @param {number} revenueData.amount - Revenue amount
 * @param {string} revenueData.date - Revenue date (YYYY-MM-DD)
 * @param {string} [revenueData.category] - Revenue category
 * @param {string} [revenueData.notes] - Additional notes
 * @returns {Promise<Object>} Promise resolving to created revenue data
 * @throws {Error} If the creation fails
 */
export function createRevenue(revenueData) {
  return axios
    .post("/api/admin/revenues", revenueData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch a single revenue record by ID
 * @param {string} id - Revenue ID
 * @returns {Promise<Object>} Promise resolving to revenue data
 * @throws {Error} If the revenue is not found or request fails
 */
export function fetchRevenue(id) {
  return axios
    .get(`/api/admin/revenues/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Update an existing revenue record
 * @param {string} id - Revenue ID
 * @param {Object} revenueData - Updated revenue data
 * @param {string} [revenueData.description] - Revenue description
 * @param {number} [revenueData.amount] - Revenue amount
 * @param {string} [revenueData.date] - Revenue date (YYYY-MM-DD)
 * @param {string} [revenueData.category] - Revenue category
 * @param {string} [revenueData.notes] - Additional notes
 * @returns {Promise<Object>} Promise resolving to updated revenue data
 * @throws {Error} If the update fails
 */
export function updateRevenue(id, revenueData) {
  return axios
    .put(`/api/admin/revenues/${id}`, revenueData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

// ============================================================================
// PAYMENT MANAGEMENT
// ============================================================================

/**
 * Fetch all payment records
 * @returns {Promise<Array>} Promise resolving to array of payment records
 * @throws {Error} If the request fails
 */
export function fetchAllPayments() {
  return axios
    .get("/api/admin/payments")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Create a new payment record
 * @param {Object} paymentData - Payment data
 * @param {string} paymentData.description - Payment description
 * @param {number} paymentData.amount - Payment amount
 * @param {string} paymentData.date - Payment date (YYYY-MM-DD)
 * @param {string} [paymentData.category] - Payment category
 * @param {string} [paymentData.payment_method] - Payment method (cash, check, card, etc.)
 * @param {string} [paymentData.notes] - Additional notes
 * @returns {Promise<Object>} Promise resolving to created payment data
 * @throws {Error} If the creation fails
 */
export function createPayment(paymentData) {
  return axios
    .post("/api/admin/payments/save", paymentData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Update an existing payment record
 * @param {string} paymentId - Payment ID
 * @param {Object} paymentData - Updated payment data
 * @param {string} [paymentData.description] - Payment description
 * @param {number} [paymentData.amount] - Payment amount
 * @param {string} [paymentData.date] - Payment date (YYYY-MM-DD)
 * @param {string} [paymentData.category] - Payment category
 * @param {string} [paymentData.payment_method] - Payment method
 * @param {string} [paymentData.notes] - Additional notes
 * @returns {Promise<Object>} Promise resolving to updated payment data
 * @throws {Error} If the update fails
 */
export function updatePaymentById(paymentId, paymentData) {
  return axios
    .put(`/api/admin/payments/update/${paymentId}`, paymentData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Delete a payment record
 * @param {string} paymentId - Payment ID to delete
 * @returns {Promise<void>} Promise resolving when payment is deleted
 * @throws {Error} If the deletion fails
 */
export const deletePaymentById = async (paymentId) => {
  await axios.delete(`/api/admin/payments/delete/${paymentId}`);
};

// ============================================================================
// FINANCIAL ANALYTICS & REPORTING
// ============================================================================

/**
 * Fetch bookkeeping overview data for dashboard
 * Includes summary statistics like total revenue, total expenses, net income, etc.
 * @returns {Promise<Object>} Promise resolving to overview data with financial metrics
 * @throws {Error} If the request fails
 */
export function fetchOverviewData() {
  return axios
    .get("/api/admin/bookkeeping/overview")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch summary data for dashboard cards and charts
 * Provides aggregated financial data for visualization
 * @returns {Promise<Object>} Promise resolving to summary data for charts
 * @throws {Error} If the request fails
 */
export function fetchCardChartData() {
  return axios
    .get("/api/admin/bookkeeping/summary")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch revenue comparison data for period-over-period analysis
 * Compares current period revenue with previous periods
 * @returns {Promise<Object>} Promise resolving to revenue comparison data
 * @throws {Error} If the request fails
 */
export function fetchRevenueComparison() {
  return axios
    .get("/api/admin/bookkeeping/revenue-comparison")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Generate and download income/loss report as PDF
 * Creates a comprehensive financial report for the specified date range
 * and automatically triggers a download in the browser
 * @param {string} startDate - Report start date (YYYY-MM-DD)
 * @param {string} endDate - Report end date (YYYY-MM-DD)
 * @returns {Promise<void>} Promise resolving when report is downloaded
 * @throws {Error} If report generation fails
 */
export function generateReport(startDate, endDate) {
  return axios
    .post("/api/admin/revenue/report", { start_date: startDate, end_date: endDate }, {
      responseType: 'blob', // Important: This tells axios to expect binary data
    })
    .then((response) => {
      // Create a Blob from the PDF Stream
      const file = new Blob([response.data], { type: 'application/pdf' });
      // Create a link element, hide it, direct it towards the blob, and then trigger a click
      const fileURL = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = fileURL;
      link.download = 'income_loss_report.pdf';
      link.click();
      // Clean up by revoking the object URL
      URL.revokeObjectURL(fileURL);
    })
    .catch((error) => {
      throw error;
    });
}