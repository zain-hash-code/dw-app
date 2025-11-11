import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

/**
 * Map Django student fields to Laravel format for UI compatibility
 * @param {Object} student - Django student object
 * @returns {Object} Laravel-formatted student object
 */
const mapStudentFields = (student) => {
  return {
    ...student,
    instructor_id: student.instructor, // Map instructor to instructor_id
    // Add any other field mappings needed
  };
};

/**
 * Fetch paginated list of students
 * @param {Object} params - Query parameters (page, per_page/page_size, search, instructor)
 * @returns {Promise} Paginated student list in Laravel format for UI compatibility
 */
export function fetchStudents(params) {
  // Convert per_page to page_size for Django API
  const djangoParams = { ...params };
  if (djangoParams.per_page) {
    djangoParams.page_size = djangoParams.per_page;
    delete djangoParams.per_page;
  }

  return axios
    .get("/api/v0/admin/students", { params: djangoParams })
    .then((response) => {
      // Convert Django pagination format to Laravel format for UI compatibility
      const djangoData = response.data;
      return {
        data: (djangoData.results || []).map(mapStudentFields),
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
 * Delete a student
 * @param {string} studentId - Student UUID
 * @returns {Promise} Success response
 */
export function deleteStudent(studentId) {
  return axios
    .delete(`/api/v0/admin/students/${studentId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Check student revenue status
 * @param {string} studentId - Student UUID
 * @returns {Promise} Revenue status response
 */
export function processCheckRevenueStatus(studentId) {
  return axios
    .get(`/api/v0/admin/students/${studentId}/check-revenue-status`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Sync student packages
 * @param {string} studentId - Student UUID
 * @param {Array} packageIds - Array of package IDs
 * @returns {Promise} Sync response
 */
export const syncStudentPackages = async (studentId, packageIds) => {
  return axios
    .post(`/api/v0/admin/students/${studentId}/sync-packages`, { packages: packageIds })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
};

/**
 * Create a new student
 * @param {Object} studentData - Student data object
 * @returns {Promise} Created student response
 */
export function createStudent(studentData) {
  // Convert instructor_id to instructor for Django API
  const djangoData = { ...studentData };
  if (djangoData.instructor_id) {
    djangoData.instructor = djangoData.instructor_id;
    delete djangoData.instructor_id;
  }

  return axios
    .post("/api/v0/admin/students", djangoData)
    .then((response) => mapStudentFields(response.data))
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch student details by ID
 * @param {string} id - Student UUID
 * @returns {Promise} Student details
 */
export function fetchStudent(id) {
  return axios
    .get(`/api/v0/admin/students/${id}`)
    .then((response) => mapStudentFields(response.data))
    .catch((error) => {
      throw error;
    });
}

/**
 * Update student information
 * @param {string} id - Student UUID
 * @param {Object} studentData - Updated student data
 * @returns {Promise} Updated student response
 */
export function updateStudent(id, studentData) {
  // Convert instructor_id to instructor for Django API
  const djangoData = { ...studentData };
  if (djangoData.instructor_id) {
    djangoData.instructor = djangoData.instructor_id;
    delete djangoData.instructor_id;
  }

  return axios
    .patch(`/api/v0/admin/students/${id}`, djangoData)
    .then((response) => mapStudentFields(response.data))
    .catch((error) => {
      throw error;
    });
}

/**
 * Generate PDF report for student (Legacy endpoint - may need backend implementation)
 * @param {string} studentId - Student UUID
 * @returns {Promise} PDF blob
 */
export function generatePDFReport(studentId) {
  return axios
    .get(`/api/v0/students/${studentId}/generate-report`, {
      responseType: "blob",
    })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Export students data as CSV
 * @returns {Promise} CSV blob
 */
export function exportStudents() {
  return axios
    .get("/api/v0/admin/students-export", {
      responseType: "blob",
    })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch all students without pagination
 * @returns {Promise} All students list
 */
export function fetchAllStudents() {
  return axios
    .get("/api/v0/admin/students/all")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Search students by query
 * @param {string} query - Search query
 * @returns {Promise} Search results
 */
export function searchStudents(query) {
  return axios
    .get(`/api/v0/admin/search-students/${query}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Merge two student records
 * @param {string} currentStudentId - Primary student UUID
 * @param {string} existingStudentId - Secondary student UUID
 * @returns {Promise} Merge response
 */
export function mergeStudents(currentStudentId, existingStudentId) {
  return axios
    .post(`/api/v0/admin/merge-students`, {
      primary_student_id: currentStudentId,
      secondary_student_id: existingStudentId,
    })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Get both student records for comparison
 * @returns {Promise} Both students data
 */
export function getBothStudents() {
  return axios
    .get("/api/v0/admin/get-both-students")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Sign contract for student (Legacy endpoint - may need backend implementation)
 * @param {string} studentId - Student UUID
 * @returns {Promise} Contract signing response
 */
export async function signContract(studentId) {
  try {
    const response = await axios.get(
      `/api/v0/admin/students/${studentId}/sign-contract`
    );
    return response.data;
  } catch (error) {
    console.error("Error signing contract:", error);
    throw error;
  }
}
/**
 * Send contract email to student
 * @param {string} studentId - Student UUID
 * @param {string} email - Student email (optional, for legacy compatibility)
 * @param {string} contractUrl - Contract URL (optional, for legacy compatibility)
 * @returns {Promise} Email sending response
 */
export async function sendContractEmail(studentId, email, contractUrl) {
  try {
    const response = await axios.post(
      `/api/v0/admin/students/send-contract-email`,
      { student_id: studentId }
    );
    return response.data;
  } catch (error) {
    console.error("Error sending contract email:", error);
    throw error;
  }
}

/**
 * Send student schedule as ICS file
 * @param {string} studentId - Student UUID
 * @param {string} role - User role (admin or instructor)
 * @returns {Promise} Schedule sending response
 */
export function sendStudentScheduleAsIcs(studentId, role = "admin") {
  const base = role === "instructor" ? "/api/v0/instructor" : "/api/v0/admin";
  return axios
    .post(`${base}/students/${encodeURIComponent(studentId)}/send-schedule`)
    .then((r) => r.data);
}

/**
 * Get students calendar data
 * @returns {Promise} Students calendar data
 */
export function fetchStudentsCalendar() {
  return axios
    .get("/api/v0/admin/students/calendar")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
