import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

/**
 * Fetch all students for the current instructor
 * @param {Object} params - Query parameters (search, ordering, page_size, etc.)
 * @returns {Promise} - Promise with students data
 */
export function fetchStudents(params = {}) {
  return axios
    .get("/instructor/students", { params })
    .then((response) => {
      // Django returns paginated data with results array
      return {
        data: response.data.results || response.data,
        next: response.data.next,
        previous: response.data.previous,
        count: response.data.count,
        // For compatibility with existing frontend code
        current_page: params.page || 1,
        per_page: params.page_size || 25,
        last_page: response.data.next ? (params.page || 1) + 1 : (params.page || 1)
      };
    })
    .catch((error) => {
      console.error("Error fetching students:", error);
      throw error;
    });
}

/**
 * Initiate contract signing for a student via DocuSeal
 * @param {string} studentId - Student ID
 * @param {string} signerEmail - Signer email address
 * @param {Object} [options] - Additional options
 * @param {string} [options.templateId] - Template ID (optional)
 * @param {string} [options.signerName] - Signer name (optional)
 * @param {string} [options.signerPhone] - Signer phone (optional)
 * @param {string} [options.contractType] - Contract type (default: "standard")
 * @returns {Promise} - Promise with contract submission data including signing_url
 */
export async function signContract(studentId, signerEmail, options = {}) {
  try {
    const { sendContractEmailToStudent } = await import('./docusealService');
    const response = await sendContractEmailToStudent({
      student_id: studentId,
      signer_email: signerEmail,
      contract_type: options.contractType || "standard",
      template_id: options.templateId,
      signer_name: options.signerName,
      signer_phone: options.signerPhone,
    });
    
    // Return in format compatible with old code (embed_src -> signing_url)
    return {
      ...response,
      embed_src: response.signing_url, // For backward compatibility
    };
  } catch (error) {
    console.error("Error signing contract:", error);
    throw error;
  }
}

/**
 * Delete a student (soft delete)
 * @param {string} studentId - Student ID
 * @returns {Promise} - Promise with deletion confirmation
 */
export function deleteStudent(studentId) {
  return axios
    .delete(`/instructor/students/${studentId}`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("Error deleting student:", error);
      throw error;
    });
}

/**
 * Create a new student
 * @param {Object} studentData - Student data
 * @returns {Promise} - Promise with created student data
 */
export function createStudent(studentData) {
  return axios
    .post("/instructor/students", studentData)
    .then((response) => response.data)
    .catch((error) => {
      console.error("Error creating student:", error);
      throw error;
    });
}

/**
 * Fetch a single student by ID
 * @param {string} id - Student ID
 * @returns {Promise} - Promise with student data
 */
export function fetchStudent(id) {
  console.log('📥 Fetching student with ID:', id);
  return axios
    .get(`/instructor/students/${id}`)
    .then((response) => {
      console.log('✅ Student fetched successfully:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching student:", error);
      console.error("Error response:", error.response?.data);
      console.error("Error status:", error.response?.status);
      throw error;
    });
}

/**
 * Update a student
 * @param {string} id - Student ID
 * @param {Object} studentData - Updated student data
 * @returns {Promise} - Promise with updated student data
 */
export function updateStudent(id, studentData) {
  return axios
    .put(`/instructor/students/${id}`, studentData)
    .then((response) => response.data)
    .catch((error) => {
      console.error("Error updating student:", error);
      throw error;
    });
}

/**
 * Download signed contract for a student
 * @param {string} id - Student ID
 * @returns {Promise} - Promise with contract download URL
 */
export function downloadContract(id) {
  return axios
    .get(`/instructor/students/${id}/download-contract`)
    .then((response) => response.data)
    .catch((error) => {
      console.error("Error downloading contract:", error);
      throw error;
    });
}

/**
 * Send contract email to student via DocuSeal
 * @param {string} studentId - Student ID
 * @param {string} email - Student email (signer email)
 * @param {string} [contractUrl] - Contract URL (deprecated, not used with DocuSeal)
 * @param {Object} [options] - Additional options
 * @param {string} [options.templateId] - Template ID (optional)
 * @param {string} [options.signerName] - Signer name (optional)
 * @param {string} [options.signerPhone] - Signer phone (optional)
 * @param {string} [options.contractType] - Contract type (default: "standard")
 * @returns {Promise} - Promise with email sending confirmation
 */
export async function sendContractEmail(studentId, email, contractUrl, options = {}) {
  try {
    const { sendContractEmailToStudent } = await import('./docusealService');
    return sendContractEmailToStudent({
      student_id: studentId,
      signer_email: email,
      contract_type: options.contractType || "standard",
      template_id: options.templateId,
      signer_name: options.signerName,
      signer_phone: options.signerPhone,
    });
  } catch (error) {
    console.error("Error sending contract email:", error);
    throw error;
  }
}

/**
 * Send student schedule as ICS file via email
 * @param {string} studentId - Student ID
 * @param {string} role - User role (instructor or admin)
 * @returns {Promise} - Promise with schedule sending confirmation
 */
export function sendStudentScheduleAsIcs(studentId, role = "instructor") {
  console.log('📧 Sending student schedule email:', { studentId, role });
  console.log('📍 Request URL:', axios.defaults.baseURL + `/instructor/students/${studentId}/send-schedule`);
  
  const base = role === "instructor" ? "/instructor" : "/admin";
  const url = `${base}/students/${encodeURIComponent(studentId)}/send-schedule`;
  
  return axios
    .post(url)
    .then((response) => {
      console.log('✅ Schedule email sent successfully:', response.data);
      console.log('📊 Events count:', response.data.events_count || 'N/A');
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error sending student schedule:", error);
      console.error("❌ Error response:", error.response?.data);
      console.error("❌ Error status:", error.response?.status);
      console.error("❌ Request URL:", error.config?.url);
      console.error("❌ Request method:", error.config?.method);
      
      // Extract detailed error message
      const errorMessage = error.response?.data?.detail || 
                          error.response?.data?.message || 
                          error.response?.data?.email?.[0] ||
                          error.response?.data?.schedules?.[0] ||
                          error.message || 
                          "Failed to send schedule email";
      
      console.error("❌ Error message:", errorMessage);
      throw error;
    });
}

/**
 * Fetch students for calendar view
 * @returns {Promise} - Promise with students data for calendar
 */
export function fetchStudentsForCalendar() {
  return axios
    .get("/instructor/students/calendar")
    .then((response) => response.data)
    .catch((error) => {
      console.error("Error fetching students for calendar:", error);
      throw error;
    });
}

/**
 * Transfer student to another instructor or admin
 * @param {string} studentId - Student ID
 * @param {Object} transferData - Transfer data (transfer_type, instructor_id, notes)
 * @returns {Promise} - Promise with transfer confirmation
 */
export function transferStudent(studentId, transferData) {
  return axios
    .post(`/instructor/students/${studentId}/transfer`, transferData)
    .then((response) => response.data)
    .catch((error) => {
      console.error("Error transferring student:", error);
      throw error;
    });
}
