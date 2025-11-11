import apiCall from "../lib/api.js";

// Get student details for transfer
export const getStudentTransferData = async (studentId) => {
  try {
    const response = await apiCall(`/api/student/${studentId}/transfer-data`);
    return response;
  } catch (error) {
    throw new Error(`Failed to fetch student data: ${error.message}`);
  }
};

// Get all instructors
export const getAllInstructors = async () => {
  try {
    const response = await apiCall("/api/instructors");
    return response;
  } catch (error) {
    throw new Error(`Failed to fetch instructors: ${error.message}`);
  }
};

// Process student transfer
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
