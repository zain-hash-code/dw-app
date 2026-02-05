/**
 * Admin Student Service
 * 
 * Comprehensive service for managing students from the admin perspective.
 * Provides CRUD operations, search, filtering, and specialized functions like:
 * - Student-instructor assignment
 * - Package synchronization
 * - Contract signing and management
 * - Revenue tracking
 * - Student merging for duplicate resolution
 * - PDF report generation
 * - Data export functionality
 * 
 * All functions include console logging for debugging and monitoring.
 */

import axios from "@/utils/axios";

/**
 * Fetch students with their assigned instructor data
 * 
 * Used for admin list views that need to display instructor information
 * alongside student data.
 * 
 * @param {Object} params - Query parameters for filtering and pagination
 * @returns {Promise<Object>} Paginated student list with instructor data
 * @throws {Error} If the fetch operation fails
 */
export function fetchStudentsWithInstructors(params) {
  console.log("📥 Fetching students with instructors, params:", params);
  return axios
    .get("/admin/instructor-students", { params })
    .then((response) => {
      console.log("✅ Students with instructors fetched:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching students with instructors:", error);
      throw error;
    });
}

/**
 * Fetch students with pagination and filtering
 * 
 * Retrieves students using Django's cursor-based pagination.
 * Transforms the response to match the expected frontend format.
 * 
 * @param {Object} params - Query parameters (search, filters, pagination)
 * @returns {Promise<Object>} Paginated student data with metadata
 * @throws {Error} If the fetch operation fails
 */
export function fetchStudents(params) {
  console.log("📥 Fetching students with params:", params);
  return axios
    .get("/admin/students", { params })
    .then((response) => {
      console.log("✅ Students fetched:", response.data);
      // Transform Django cursor pagination response to match expected format
      if (response.data.results) {
        return {
          data: response.data.results,
          next: response.data.next,
          previous: response.data.previous,
          // Cursor pagination doesn't provide page numbers, use dummy values
          current_page: 1,
          last_page: response.data.next ? 2 : 1,
          per_page: response.data.results.length,
        };
      }
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching students:", error);
      throw error;
    });
}

/**
 * Fetch pending students awaiting instructor assignment
 * 
 * @param {Object} params - Query parameters for filtering and pagination
 * @returns {Promise<Object>} Paginated list of pending students
 * @throws {Error} If the fetch operation fails
 */
export function fetchPendingStudents(params) {
  console.log("📥 Fetching pending students with params:", params);
  return axios
    .get("/admin/students/pending", { params })
    .then((response) => {
      console.log("✅ Pending students fetched:", response.data);
      // Transform Django cursor pagination response
      if (response.data.results) {
        return {
          data: response.data.results,
          next: response.data.next,
          previous: response.data.previous,
          current_page: 1,
          last_page: response.data.next ? 2 : 1,
          per_page: response.data.results.length,
        };
      }
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching pending students:", error);
      throw error;
    });
}

/**
 * Delete a student from the system
 * 
 * @param {string|number} studentId - The ID of the student to delete
 * @returns {Promise<Object>} Deletion confirmation
 * @throws {Error} If the deletion fails
 */
export function deleteStudent(studentId) {
  console.log("🗑️ Deleting student:", studentId);
  return axios
    .delete(`/admin/students/${studentId}`)
    .then((response) => {
      console.log("✅ Student deleted");
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error deleting student:", error);
      throw error;
    });
}

/**
 * Check revenue status for a student
 * 
 * Verifies payment status and revenue tracking for a specific student.
 * 
 * @param {string|number} studentId - The ID of the student
 * @returns {Promise<Object>} Revenue status data
 * @throws {Error} If the check fails
 */
export function processCheckRevenueStatus(studentId) {
  console.log("💰 Checking revenue status for student:", studentId);
  return axios
    .get(`/admin/students/${studentId}/check-revenue`)
    .then((response) => {
      console.log("✅ Revenue status checked:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error checking revenue status:", error);
      throw error;
    });
}

/**
 * Synchronize student packages
 * 
 * Updates the packages associated with a student. This is used when
 * modifying a student's enrolled courses or services.
 * 
 * @param {string|number} studentId - The ID of the student
 * @param {Array} packages - Array of package IDs to assign to the student
 * @returns {Promise<Object>} Sync confirmation with updated package data
 * @throws {Error} If the sync operation fails
 */
export const syncStudentPackages = async (studentId, packages) => {
  console.log("🔄 Syncing packages for student:", studentId, packages);
  return axios
    .post(`/admin/students/${studentId}/sync-packages`, { packages })
    .then((response) => {
      console.log("✅ Packages synced:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error syncing packages:", error);
      throw error;
    });
};

/**
 * Create a new student in the system
 * 
 * @param {Object} studentData - Student information
 * @param {string} studentData.first_name - Student's first name
 * @param {string} studentData.last_name - Student's last name
 * @param {string} studentData.email - Student's email address
 * @param {string} studentData.phone - Student's phone number
 * @returns {Promise<Object>} Created student data
 * @throws {Error} If the creation fails
 */
export function createStudent(studentData) {
  console.log("📝 Creating student:", studentData);
  return axios
    .post("/admin/students", studentData)
    .then((response) => {
      console.log("✅ Student created:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error creating student:", error);
      throw error;
    });
}

/**
 * Create a new student and assign to a specific instructor
 * 
 * @param {string|number} instructorId - The ID of the instructor
 * @param {Object} studentData - Student information
 * @returns {Promise<Object>} Created student data with instructor assignment
 * @throws {Error} If the creation or assignment fails
 */
export function createStudentForInstructor(instructorId, studentData) {
  console.log("📝 Creating student for instructor:", instructorId, studentData);
  return axios
    .post(`/admin/instructors/${instructorId}/students`, studentData)
    .then((response) => {
      console.log("✅ Student created for instructor:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error creating student for instructor:", error);
      throw error;
    });
}

/**
 * Fetch detailed student information
 * 
 * Retrieves comprehensive student data including embedded session and payment
 * information. Falls back to admin endpoint if instructor endpoint fails.
 * 
 * @param {string|number} id - The student ID
 * @returns {Promise<Object>} Complete student data with related information
 * @throws {Error} If both fetch attempts fail
 */
export function fetchStudent(id) {
  console.log("📥 Fetching student:", id);
  // Use instructor endpoint as it includes embedded session and payment data
  return axios
    .get(`/instructor/students/${id}`)
    .then((response) => {
      console.log("✅ Student fetched with embedded data:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching student:", error);
      // Fallback to admin endpoint if instructor endpoint fails
      console.log("🔄 Falling back to admin endpoint...");
      return axios
        .get(`/admin/students/${id}`)
        .then((response) => {
          console.log("✅ Student fetched from admin endpoint:", response.data);
          return response.data;
        })
        .catch((adminError) => {
          console.error("❌ Error fetching from admin endpoint:", adminError);
          throw adminError;
        });
    });
}

/**
 * Update student information
 * 
 * @param {string|number} id - The student ID
 * @param {Object} studentData - Updated student information
 * @returns {Promise<Object>} Updated student data
 * @throws {Error} If the update fails
 */
export function updateStudent(id, studentData) {
  console.log("📤 Updating student:", id, studentData);
  return axios
    .put(`/admin/students/${id}`, studentData)
    .then((response) => {
      console.log("✅ Student updated:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error updating student:", error);
      throw error;
    });
}

/**
 * Generate a PDF progress report for a student
 * 
 * @param {string|number} studentId - The student ID
 * @returns {Promise<Blob>} PDF file as a blob
 * @throws {Error} If the generation fails
 */
export function generatePDFReport(studentId) {
  console.log("📄 Generating PDF report for student:", studentId);
  return axios
    .get(`/students/${studentId}/generate-report`, {
      responseType: "blob",
    })
    .then((response) => {
      console.log("✅ PDF report generated");
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error generating PDF report:", error);
      throw error;
    });
}

/**
 * Export all students data to a file
 * 
 * Generates a downloadable export (typically CSV or Excel) of all student data.
 * 
 * @returns {Promise<Blob>} Export file as a blob
 * @throws {Error} If the export fails
 */
export function exportStudents() {
  console.log("📊 Exporting students data");
  return axios
    .get("/admin/students/export", {
      responseType: "blob",
    })
    .then((response) => {
      console.log("✅ Students data exported");
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error exporting students:", error);
      throw error;
    });
}

/**
 * Fetch all students without pagination
 * 
 * Retrieves the complete list of students. Use with caution on large datasets.
 * 
 * @returns {Promise<Array>} Array of all student objects
 * @throws {Error} If the fetch fails
 */
export function fetchAllStudents() {
  console.log("📥 Fetching all students");
  return axios
    .get("/admin/students/all")
    .then((response) => {
      console.log("✅ All students fetched:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching all students:", error);
      throw error;
    });
}

/**
 * Search for students by query string
 * 
 * Performs a text search across student fields (name, email, phone, etc.)
 * 
 * @param {string} query - Search query string
 * @returns {Promise<Array>} Array of matching students
 * @throws {Error} If the search fails
 */
export function searchStudents(query) {
  console.log("🔍 Searching students with query:", query);
  return axios
    .get(`/admin/students/search/${encodeURIComponent(query)}`)
    .then((response) => {
      console.log("✅ Students search completed:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error searching students:", error);
      throw error;
    });
}

/**
 * Merge two student records
 * 
 * Combines duplicate student records into a single record. This is used
 * to resolve data duplication issues while preserving important information.
 * 
 * @param {string|number} currentStudentId - The student ID to merge from
 * @param {string|number} existingStudentId - The student ID to merge into (kept)
 * @param {string} mergeType - Type of merge operation ("default", "keep_all", etc.)
 * @returns {Promise<Object>} Merged student data
 * @throws {Error} If the merge operation fails
 */
export async function mergeStudents(
  currentStudentId,
  existingStudentId,
  mergeType = "default",
) {
  try {
    console.log(
      "🔄 Merging students:",
      currentStudentId,
      "→",
      existingStudentId,
      "type:",
      mergeType,
    );
    const response = await axios.post("/admin/students/merge", {
      currentStudentId,
      existingStudentId,
      mergeType,
    });
    console.log("✅ Students merged:", response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Error merging students:", error);
    throw error;
  }
}

/**
 * Get both active and deleted students
 * 
 * Retrieves all students including soft-deleted records. Useful for
 * data recovery or audit purposes.
 * 
 * @returns {Promise<Array>} Array of all students including deleted ones
 * @throws {Error} If the fetch fails
 */
export function getBothStudents() {
  console.log("📥 Fetching both active and deleted students");
  return axios
    .get("/admin/students/both")
    .then((response) => {
      console.log("✅ Both students fetched:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching both students:", error);
      throw error;
    });
}

/**
 * Initiate contract signing process for a student
 * 
 * Creates a DocuSeal contract signing request and returns the signing URL.
 * The contract is sent via email to the specified signer.
 * 
 * @param {string|number} studentId - The student ID
 * @param {string} signerEmail - Email address of the person signing the contract
 * @returns {Promise<Object>} Contract data including signing_url, contract_id, submission_id
 * @throws {Error} If the contract creation fails
 */
export async function signContract(studentId, signerEmail) {
  try {
    console.log(
      "✍️ Signing contract for student:",
      studentId,
      "email:",
      signerEmail,
    );
    // Use admin-specific DocuSeal API endpoint
    const response = await axios.post("/admin/students/send-contract-email", {
      student_id: studentId,
      signer_email: signerEmail,
    });
    console.log("✅ Contract signed - Full response:", response.data);
    console.log("✅ Signing URL:", response.data.signing_url);
    console.log("✅ Contract ID:", response.data.contract_id);
    console.log("✅ Submission ID:", response.data.submission_id);

    // Return response data directly - backend returns signing_url
    return response.data;
  } catch (error) {
    console.error("❌ Error signing contract:", error);
    console.error("❌ Error response:", error.response?.data);
    throw error;
  }
}

/**
 * Send contract email to student
 * 
 * Sends an email with the contract signing link to the student.
 * 
 * @param {string|number} studentId - The student ID
 * @param {string} signerEmail - Email address to send the contract to
 * @param {string} contractUrl - The contract signing URL (optional, generated if not provided)
 * @returns {Promise<Object>} Email send confirmation
 * @throws {Error} If the email send fails
 */
export async function sendContractEmail(studentId, signerEmail, contractUrl) {
  try {
    console.log("📧 Sending contract email to student:", studentId);
    // Use admin-specific DocuSeal API endpoint
    const response = await axios.post("/admin/students/send-contract-email", {
      student_id: studentId,
      signer_email: signerEmail,
    });
    console.log("✅ Contract email sent:", response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Error sending contract email:", error);
    throw error;
  }
}

/**
 * Assign a student to an instructor
 * 
 * Creates the instructor-student relationship and updates all related
 * scheduling and session data.
 * 
 * @param {string|number} studentId - The student ID
 * @param {string|number} instructorId - The instructor ID
 * @returns {Promise<Object>} Assignment confirmation
 * @throws {Error} If the assignment fails
 */
export async function assignStudentToInstructor(studentId, instructorId) {
  try {
    console.log("👨‍🏫 Assigning student to instructor:", studentId, instructorId);
    const response = await axios.post(
      `/admin/students/${studentId}/assign/${instructorId}`,
    );
    console.log("✅ Student assigned:", response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Error assigning student:", error);
    throw error;
  }
}

/**
 * Send student's schedule as an ICS calendar file
 * 
 * Generates and emails an ICS file containing the student's driving session
 * schedule that can be imported into calendar applications.
 * 
 * @param {string|number} studentId - The student ID
 * @param {string} role - The role making the request ("admin" or "instructor")
 * @returns {Promise<Object>} Send confirmation
 * @throws {Error} If the send operation fails
 */
export function sendStudentScheduleAsIcs(studentId, role = "admin") {
  console.log("📅 Sending schedule to student:", studentId, "as", role);
  const base = role === "instructor" ? "/instructor" : "/admin";
  return axios
    .post(`${base}/students/${encodeURIComponent(studentId)}/send-schedule`)
    .then((response) => {
      console.log("✅ Schedule sent:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error sending schedule:", error);
      throw error;
    });
}

/**
 * Fetch students formatted for calendar view
 * 
 * Retrieves student data optimized for calendar display, including
 * schedule and session information.
 * 
 * @returns {Promise<Array>} Array of students with calendar-relevant data
 * @throws {Error} If the fetch fails
 */
export function fetchStudentsForCalendar() {
  console.log("📅 Fetching students for calendar view");
  return axios
    .get("/admin/students/calendar")
    .then((response) => {
      console.log("✅ Calendar students fetched:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching calendar students:", error);
      throw error;
    });
}
