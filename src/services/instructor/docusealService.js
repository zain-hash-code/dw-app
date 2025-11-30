import axios from "@/utils/axios";

/**
 * DocuSeal Service for Instructors
 * 
 * This service provides all DocuSeal API integrations for instructors,
 * including contract templates, submissions, and signing workflows.
 */

// ============================================================================
// CONTRACT TEMPLATES
// ============================================================================

/**
 * Fetch all contract templates
 * @param {Object} params - Query parameters (optional)
 * @returns {Promise} - Promise with templates data
 */
export function fetchContractTemplates(params = {}) {
  console.log('📥 Fetching contract templates with params:', params);
  return axios
    .get("/contracts/templates/", { params })
    .then((response) => {
      console.log('✅ Contract templates fetched:', response.data);
      return response.data.results || response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching contract templates:", error);
      throw error;
    });
}

/**
 * Get a single contract template by ID
 * @param {string} templateId - Template ID
 * @returns {Promise} - Promise with template data
 */
export function getContractTemplate(templateId) {
  console.log('📥 Fetching contract template:', templateId);
  return axios
    .get(`/contracts/templates/${templateId}/`)
    .then((response) => {
      console.log('✅ Contract template fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching contract template:", error);
      throw error;
    });
}

/**
 * Sync templates from DocuSeal
 * This fetches all templates from DocuSeal and syncs them to Django
 * @returns {Promise} - Promise with sync results
 */
export function syncTemplatesFromDocuSeal() {
  console.log('🔄 Syncing templates from DocuSeal...');
  return axios
    .get("/contracts/templates/sync_from_docuseal/")
    .then((response) => {
      console.log('✅ Templates synced:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error syncing templates:", error);
      throw error;
    });
}

// ============================================================================
// CONTRACT SUBMISSIONS
// ============================================================================

/**
 * Send a contract for signing via DocuSeal
 * @param {Object} contractData - Contract submission data
 * @param {string} contractData.template_id - Template ID (hashid)
 * @param {string} contractData.signer_email - Signer email address
 * @param {string} contractData.signer_name - Signer full name
 * @param {string} [contractData.signer_phone] - Signer phone number (optional)
 * @param {string} [contractData.student_id] - Student ID (hashid, optional)
 * @param {boolean} [contractData.send_email=true] - Whether to send email
 * @param {Array} [contractData.fields] - Pre-filled field values
 * @param {string} [contractData.message_subject] - Email subject
 * @param {string} [contractData.message_body] - Email body
 * @returns {Promise} - Promise with submission data
 */
export function sendContractForSigning(contractData) {
  console.log('📤 Sending contract for signing:', contractData);
  return axios
    .post("/contracts/submissions/send_contract/", contractData)
    .then((response) => {
      console.log('✅ Contract sent successfully:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error sending contract:", error);
      throw error;
    });
}

/**
 * Get contract submission details
 * @param {string} submissionId - Submission ID (hashid)
 * @returns {Promise} - Promise with submission data
 */
export function getContractSubmission(submissionId) {
  console.log('📥 Fetching contract submission:', submissionId);
  return axios
    .get(`/contracts/submissions/${submissionId}/`)
    .then((response) => {
      console.log('✅ Contract submission fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching contract submission:", error);
      throw error;
    });
}

/**
 * List all contract submissions
 * @param {Object} params - Query parameters (status, student_id, instructor_id, template, etc.)
 * @returns {Promise} - Promise with submissions data
 */
export function fetchContractSubmissions(params = {}) {
  console.log('📥 Fetching contract submissions with params:', params);
  return axios
    .get("/contracts/submissions/", { params })
    .then((response) => {
      console.log('✅ Contract submissions fetched:', response.data);
      return response.data.results || response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching contract submissions:", error);
      throw error;
    });
}

/**
 * Refresh submission status from DocuSeal
 * @param {string} submissionId - Submission ID (hashid)
 * @returns {Promise} - Promise with updated submission data
 */
export function refreshSubmissionStatus(submissionId) {
  console.log('🔄 Refreshing submission status:', submissionId);
  return axios
    .get(`/contracts/submissions/${submissionId}/refresh_status/`)
    .then((response) => {
      console.log('✅ Submission status refreshed:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error refreshing submission status:", error);
      throw error;
    });
}

/**
 * Get signing URL for a submission (for embedding)
 * @param {string} submissionId - Submission ID (hashid)
 * @returns {Promise} - Promise with signing URL
 */
export function getSigningUrl(submissionId) {
  console.log('🔗 Getting signing URL for submission:', submissionId);
  return axios
    .get(`/contracts/submissions/${submissionId}/get_signing_url/`)
    .then((response) => {
      console.log('✅ Signing URL fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error getting signing URL:", error);
      throw error;
    });
}

// ============================================================================
// INSTRUCTOR-SPECIFIC CONTRACT APIS
// ============================================================================

/**
 * Send contract email to student via DocuSeal
 * Initiates contract signing by creating a DocuSeal submission and sending an email to the signer.
 * 
 * @param {Object} contractData - Contract data
 * @param {string} contractData.student_id - Student ID (hashid, required)
 * @param {string} contractData.signer_email - Signer email address (required)
 * @param {string} [contractData.contract_type] - Contract type (default: "standard")
 * @param {string} [contractData.template_id] - Template ID (hashid, optional)
 * @param {string} [contractData.signer_name] - Signer name (optional)
 * @param {string} [contractData.signer_phone] - Signer phone (optional)
 * @param {Array} [contractData.fields] - Pre-filled field values (optional)
 * @param {string} [contractData.message_subject] - Email subject (optional)
 * @param {string} [contractData.message_body] - Email body (optional)
 * @returns {Promise<Object>} - Promise with response containing:
 *   - message: Success message
 *   - contract_id: Contract hashid
 *   - submission_id: Submission hashid
 *   - signing_url: URL to embed signing widget
 * 
 * @throws {Error} 400 - No template configured
 * @throws {Error} 404 - Student not found
 * @throws {Error} 502 - DocuSeal API error
 */
export function sendContractEmailToStudent(contractData) {
  console.log('📧 Sending contract email to student via DocuSeal:', contractData);
  return axios
    .post("/instructor/students/send-contract-email", contractData)
    .then((response) => {
      console.log('✅ Contract email sent successfully:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error sending contract email:", error);
      // Map error codes to user-friendly messages
      if (error.response?.status === 400) {
        throw new Error(error.response?.data?.error || 'No template configured');
      } else if (error.response?.status === 404) {
        throw new Error(error.response?.data?.error || 'Student not found');
      } else if (error.response?.status === 502) {
        throw new Error(error.response?.data?.error || 'DocuSeal API error');
      }
      throw error;
    });
}

/**
 * List contracts for instructor's students
 * Lists all contracts for the instructor's students with pagination support.
 * 
 * @param {Object} params - Query parameters
 * @param {string} [params.student] - Filter by student ID
 * @param {string} [params.contract_type] - Filter by contract type
 * @param {string} [params.search] - Search by student name or email
 * @param {string} [params.ordering] - Sort by field (e.g., "-signed_at", "created")
 * @returns {Promise<Object>} - Promise with paginated response:
 *   - count: Total number of contracts
 *   - next: URL to next page (if any)
 *   - previous: URL to previous page (if any)
 *   - results: Array of contract objects with:
 *     - id: Contract hashid
 *     - student: Student object
 *     - signer_email: Signer email
 *     - file_path: S3 file path (empty if not yet processed)
 *     - signed_at: Signing timestamp (null if not signed)
 *     - contract_type: Contract type
 *     - signing_service: "docuseal"
 *     - download_url: Presigned download URL (if available)
 */
export function fetchInstructorContracts(params = {}) {
  console.log('📥 Fetching instructor contracts with params:', params);
  return axios
    .get("/instructor/contracts", { params })
    .then((response) => {
      console.log('✅ Instructor contracts fetched:', response.data);
      // Return full pagination object, not just results
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching instructor contracts:", error);
      throw error;
    });
}

/**
 * Get presigned download URL for a contract
 * Gets a presigned S3 URL to download the signed contract PDF.
 * 
 * @param {string} contractId - Contract ID (hashid, e.g., "ctrd_xxxxxxxxxxxxx")
 * @returns {Promise<Object>} - Promise with response containing:
 *   - contract_id: Contract hashid
 *   - download_url: Presigned S3 URL (expires in 1800 seconds / 30 minutes)
 *   - expires_in_seconds: URL expiration time
 * 
 * @throws {Error} 404 - Contract not found or file not available yet
 */
export function getContractDownloadUrl(contractId) {
  console.log('📥 Getting contract download URL:', contractId);
  return axios
    .get(`/instructor/contracts/${contractId}/download`)
    .then((response) => {
      console.log('✅ Contract download URL fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error getting contract download URL:", error);
      if (error.response?.status === 404) {
        throw new Error(error.response?.data?.error || 'Contract not found or file not available yet');
      }
      throw error;
    });
}

/**
 * Sync contract from DocuSeal (Manual)
 * Manually fetches the signed document from DocuSeal and uploads to S3.
 * Use this if the webhook didn't process correctly.
 * 
 * This will:
 * - Fetch the signed document from DocuSeal
 * - Upload it to S3
 * - Update the ContractDocument.file_path
 * - Return the download URL
 * 
 * @param {string} contractId - Contract ID (hashid)
 * @returns {Promise<Object>} - Promise with sync result containing:
 *   - message: Success message
 *   - contract_id: Contract hashid
 *   - file_path: S3 file path
 *   - download_url: Presigned S3 download URL
 * 
 * @throws {Error} 400 - Contract not signed yet
 * @throws {Error} 404 - No submission found
 * @throws {Error} 502 - DocuSeal API error
 */
export function syncContractFromDocuSeal(contractId) {
  console.log('🔄 Syncing contract from DocuSeal:', contractId);
  return axios
    .get(`/instructor/contracts/${contractId}/sync`)
    .then((response) => {
      console.log('✅ Contract synced from DocuSeal:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error syncing contract from DocuSeal:", error);
      // Map error codes to user-friendly messages
      if (error.response?.status === 400) {
        throw new Error(error.response?.data?.error || 'Contract not signed yet');
      } else if (error.response?.status === 404) {
        throw new Error(error.response?.data?.error || 'No submission found');
      } else if (error.response?.status === 502) {
        throw new Error(error.response?.data?.error || 'DocuSeal API error');
      }
      throw error;
    });
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Create contract submission data for a student
 * Helper function to format data for sendContractForSigning
 * @param {Object} options - Options object
 * @param {string} options.templateId - Template ID
 * @param {string} options.studentId - Student ID
 * @param {string} options.signerEmail - Signer email
 * @param {string} options.signerName - Signer name
 * @param {string} [options.signerPhone] - Signer phone
 * @param {boolean} [options.sendEmail=true] - Send email flag
 * @param {Object} [options.fieldValues] - Object with field names as keys and values
 * @param {string} [options.messageSubject] - Email subject
 * @param {string} [options.messageBody] - Email body
 * @returns {Object} - Formatted contract data
 */
export function createContractSubmissionData({
  templateId,
  studentId,
  signerEmail,
  signerName,
  signerPhone,
  sendEmail = true,
  fieldValues = {},
  messageSubject,
  messageBody,
}) {
  const fields = Object.entries(fieldValues).map(([name, value]) => ({
    name,
    default_value: value,
  }));

  return {
    template_id: templateId,
    student_id: studentId,
    signer_email: signerEmail,
    signer_name: signerName,
    signer_phone: signerPhone,
    send_email: sendEmail,
    fields: fields.length > 0 ? fields : undefined,
    message_subject: messageSubject,
    message_body: messageBody,
  };
}

