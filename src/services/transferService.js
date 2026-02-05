/**
 * Student Transfer Service
 * 
 * Manages the process of transferring students between instructors.
 * This includes fetching student data, retrieving available instructors,
 * and processing the transfer request.
 */

import apiCall from "../lib/api.js";

/**
 * Get student details for transfer process
 * 
 * Retrieves all necessary student information needed to facilitate
 * a transfer to a different instructor.
 * 
 * @param {string|number} studentId - The ID of the student to transfer
 * @returns {Promise<Object>} Student transfer data including current instructor info
 * @throws {Error} If the student data cannot be fetched
 */
export const getStudentTransferData = async (studentId) => {
  try {
    const response = await apiCall(`/api/student/${studentId}/transfer-data`);
    return response;
  } catch (error) {
    throw new Error(`Failed to fetch student data: ${error.message}`);
  }
};

/**
 * Get all available instructors
 * 
 * Retrieves a list of all instructors in the system that a student
 * could potentially be transferred to.
 * 
 * @returns {Promise<Array>} List of instructor objects
 * @throws {Error} If the instructors list cannot be fetched
 */
export const getAllInstructors = async () => {
  try {
    const response = await apiCall("/api/instructors");
    return response;
  } catch (error) {
    throw new Error(`Failed to fetch instructors: ${error.message}`);
  }
};

/**
 * Process a student transfer to a new instructor
 * 
 * Submits the transfer request to move a student from their current
 * instructor to a new one. This updates all related records and schedules.
 * 
 * @param {string|number} studentId - The ID of the student to transfer
 * @param {Object} transferData - Transfer details including new instructor ID
 * @param {string|number} transferData.newInstructorId - ID of the instructor to transfer to
 * @returns {Promise<Object>} Transfer confirmation response
 * @throws {Error} If the transfer process fails
 */
export const processStudentTransfer = async (studentId, transferData) => {
  try {
    const response = await apiCall(
      `/api/student/${studentId}/transfer`,
      "POST",
      transferData
    );
    return response;
  } catch (error) {
    throw new Error(`Failed to process transfer: ${error.message}`);
  }
};
