import axios from "@/utils/axios";

/**
 * Fetch pending students for the current instructor
 * In Django, pending students are regular students with status='PENDING'
 * @param {Object} params - Query parameters
 * @returns {Promise} - Promise with pending students data
 */
export function fetchPendingStudents(params = {}) {
  console.log('📥 Fetching pending students with params:', params);
  
  // Add status filter for pending students
  const queryParams = {
    ...params,
    status: 'Pending',
  };
  
  return axios
    .get("/instructor/students", { params: queryParams })
    .then((response) => {
      console.log('✅ Pending students fetched:', response.data);
      return {
        pending_students: response.data.results || response.data,
        next: response.data.next,
        previous: response.data.previous,
        count: response.data.count,
      };
    })
    .catch((error) => {
      console.error("❌ Error fetching pending students:", error);
      throw error;
    });
}

/**
 * Fetch details of a specific pending student
 * @param {string} id - Student ID
 * @returns {Promise} - Promise with student data
 */
export function fetchPendingStudent(id) {
  console.log('📥 Fetching pending student:', id);
  return axios
    .get(`/instructor/students/${id}`)
    .then((response) => {
      console.log('✅ Pending student fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching pending student:", error);
      throw error;
    });
}

/**
 * Transfer a pending student to active status
 * In Django, this updates the student status from Pending to Active
 * @param {string} id - Student ID
 * @returns {Promise} - Promise with updated student data
 */
export function transferPendingStudent(id) {
  console.log('📝 Transferring pending student to active:', id);
  return axios
    .patch(`/instructor/students/${id}`, {
      status: 'Active',
    })
    .then((response) => {
      console.log('✅ Student transferred to active:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error transferring student:", error);
      console.error("❌ Error response:", error.response?.data);
      throw error;
    });
}

/**
 * Archive (soft delete) a pending student
 * In Django, this sets the student status to DELETED
 * @param {string} id - Student ID
 * @returns {Promise} - Promise with deletion confirmation
 */
export function archivePendingStudent(id) {
  console.log('🗑️ Archiving pending student:', id);
  return axios
    .delete(`/instructor/students/${id}`)
    .then((response) => {
      console.log('✅ Student archived');
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error archiving student:", error);
      throw error;
    });
}
