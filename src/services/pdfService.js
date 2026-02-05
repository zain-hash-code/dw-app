/**
 * PDF Generation Service
 * 
 * Handles generation of various PDF reports for students including:
 * - Student progress reports with scores
 * - Final road test certificates
 * - Monthly administrative reports
 * 
 * All PDF generation is handled server-side and returns blob data
 * that can be downloaded or displayed in the browser.
 */

import axios from "@/utils/axios";

/**
 * Generate a PDF progress report for a student
 * 
 * @param {string|number} studentId - The ID of the student
 * @param {number} score - The student's test score
 * @param {boolean} shouldEmailStudent - Whether to email the report to the student
 * @returns {Promise<Blob>} PDF file as a blob
 * @throws {Error} If the PDF generation fails
 */
export function generatePDFReport(studentId, score, shouldEmailStudent) {
  const params = {}
  if(shouldEmailStudent) params.shouldEmailStudent = shouldEmailStudent
  return axios
    .get(
      `/api/students/${studentId}/generate-report/${score}/${shouldEmailStudent}`,
      {
        params,
        responseType: "blob", // Important: tells axios to expect binary data
      }
    )
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Generate a final road test PDF certificate for a student
 * 
 * @param {string|number} studentId - The ID of the student
 * @returns {Promise<Blob>} PDF certificate as a blob
 * @throws {Error} If the PDF generation fails
 */
export function generateFinalRoadTestPDF(studentId) {
  return axios
    .get(`/api/students/${studentId}/generate-final-road-test-pdf`, {
      responseType: "blob",
    })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Generate a monthly administrative report
 * 
 * Creates a comprehensive monthly report with statistics and data
 * for administrative review.
 * 
 * @param {string|number} studentId - The ID of the student (parameter name may be misleading)
 * @returns {Promise<Blob>} PDF report as a blob
 * @throws {Error} If the PDF generation fails
 */
export function generateMonthlyReport(studentId) {
  return axios
    .get(`/api/admin/generate-report`, {
      responseType: "blob",
    })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
