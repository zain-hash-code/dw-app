import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

/**
 * Fetch all pending students for the admin
 * @param {Object} params - Query parameters (page, per_page/page_size, search)
 * @returns {Promise} Pending students list in Laravel format for UI compatibility
 */
export function fetchPendingStudents(params) {
  // Convert per_page to page_size for Django API
  const djangoParams = { ...params };
  if (djangoParams.per_page) {
    djangoParams.page_size = djangoParams.per_page;
    delete djangoParams.per_page;
  }

  return axios
    .get("/api/v0/admin/pending-students", { params: djangoParams })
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
      
      // If no pagination, return as is (for backward compatibility)
      return djangoData;
    })
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch details of a specific pending student for the admin
 * @param {string} id - Pending student ID
 * @returns {Promise} Pending student details
 */
export function fetchPendingStudent(id) {
  return axios
    .get(`/api/v0/admin/pending-students/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Delete a specific pending student for the admin
 * @param {string} id - Pending student ID
 * @param {string} instructorId - Instructor ID for assignment
 * @param {boolean} isAssigning - Whether this is an assignment operation
 * @returns {Promise} Delete response
 */
export function deletePendingStudent(id, instructorId, isAssigning) {
  return axios
    .delete(`/api/v0/admin/pending-students/${id}`, { data: { instructorId, isAssigning } })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Archive a pending student
 * @param {string} id - Pending student ID
 * @returns {Promise} Archive response
 */
export function archivePendingStudent(id) {
  return axios
    .delete(`/api/v0/admin/archive-pending-students/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Merge pending students
 * @param {string} currentStudentId - Primary student ID
 * @param {string} existingStudentId - Secondary student ID
 * @param {boolean} isExistingStudentPending - Whether existing student is pending
 * @returns {Promise} Merge response
 */
export function mergePendingStudents(currentStudentId, existingStudentId, isExistingStudentPending) {
  return axios
    .post(`/api/v0/admin/merge-students`, { 
      primary_student_id: currentStudentId, 
      secondary_student_id: existingStudentId, 
      is_existing_pending: isExistingStudentPending 
    })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
