import axios from "@/utils/axios";

/**
 * Fetch all signed contracts for the current instructor
 * Lists all contracts for the instructor's students with pagination support.
 * 
 * @param {Object} params - Query parameters
 * @param {string} [params.student] - Filter by student ID
 * @param {string} [params.contract_type] - Filter by contract type
 * @param {string} [params.search] - Search by student name or email
 * @param {string} [params.ordering] - Sort by field (e.g., "-signed_at", "created")
 * @returns {Promise<Array>} - Promise with array of contracts (extracted from results)
 * 
 * Note: Returns only the results array for backward compatibility.
 * Use fetchInstructorContracts from docusealService for full pagination object.
 */
/**
 * Fetch all signed contracts for the current instructor
 * Lists all contracts for the instructor's students with pagination support.
 * 
 * @param {Object} params - Query parameters
 * @param {string} [params.student] - Filter by student ID
 * @param {string} [params.contract_type] - Filter by contract type
 * @param {string} [params.search] - Search by student name or email
 * @param {string} [params.ordering] - Sort by field (e.g., "-signed_at", "created")
 * @returns {Promise<Array>} - Promise with array of contracts (extracted from results)
 * 
 * Note: Returns only the results array for backward compatibility.
 * Use fetchInstructorContracts from docusealService for full pagination object.
 */
export function fetchSignedContracts(params = {}) {
  console.log('📥 Fetching signed contracts with params:', params);
  return axios
    .get("/instructor/contracts", { params })
    .then((response) => {
      console.log('✅ Signed contracts fetched:', response.data);
      
      // For the main contracts page, return the full response
      // For student-specific calls, return just the signed array
      if (params.student) {
        // Student-specific call - return only signed contracts
        if (response.data.signed) {
          return response.data.signed;
        } else if (response.data.results) {
          return response.data.results;
        } else if (Array.isArray(response.data)) {
          return response.data;
        } else {
          return [];
        }
      } else {
        // General call - return full response for contracts page
        return response.data;
      }
    })
    .catch((error) => {
      console.error("❌ Error fetching signed contracts:", error);
      throw error;
    });
}

/**
 * Fetch signed contracts for a specific student
 * @param {string} studentId - Student ID to filter contracts
 * @returns {Promise<Array>} - Promise with array of contracts for the student
 */
export function fetchStudentContracts(studentId) {
  console.log('📥 Fetching contracts for student:', studentId);
  return fetchSignedContracts({ student: studentId });
}

/**
 * Sync contract from DocuSeal
 * Fetches signed document from DocuSeal, uploads to S3, and updates file_path
 * @param {string} id - Contract ID (hashid)
 * @returns {Promise} - Promise with sync result and download URL
 */
/**
 * Sync contract from DocuSeal
 * Fetches signed document from DocuSeal, uploads to S3, and updates file_path
 * 
 * @param {string} id - Contract ID (hashid)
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
export async function syncContract(id) {
  try {
    console.log('🔄 Syncing contract from DocuSeal:', id);
    const { syncContractFromDocuSeal } = await import('./docusealService');
    const response = await syncContractFromDocuSeal(id);
    console.log('✅ Contract synced:', response);
    return response;
  } catch (error) {
    console.error('❌ Error syncing contract:', error);
    throw error;
  }
}

/**
 * Download a contract by ID
 * Gets a presigned S3 URL to download the signed contract PDF.
 * If download fails with 404 (file not available), automatically syncs from DocuSeal first.
 * 
 * @param {string} id - Contract ID (hashid)
 * @param {boolean} autoSync - Whether to auto-sync if download fails (default: true)
 * @returns {Promise<Object>} - Promise with response containing:
 *   - contract_id: Contract hashid
 *   - download_url: Presigned S3 URL (expires in 1800 seconds / 30 minutes)
 *   - expires_in_seconds: URL expiration time
 * 
 * @throws {Error} 404 - Contract not found or file not available yet (after sync attempt if autoSync enabled)
 */
export async function downloadContract(id, autoSync = true) {
  try {
    console.log('📥 Downloading contract:', id);
    const response = await axios.get(`/instructor/contracts/${id}/download`);
    console.log('✅ Contract download URL:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error downloading contract:', error);
    
    // If error is 404 (file not available) and autoSync is enabled, try syncing first
    // This handles cases where contract is signed but webhook didn't process
    if (autoSync && error.response?.status === 404) {
      console.log('🔄 Auto-syncing contract from DocuSeal due to file not available...');
      try {
        await syncContract(id);
        // Retry download after sync
        console.log('🔄 Retrying download after sync...');
        const retryResponse = await axios.get(`/instructor/contracts/${id}/download`);
        console.log('✅ Contract download URL after sync:', retryResponse.data);
        return retryResponse.data;
      } catch (syncError) {
        console.error('❌ Error during auto-sync:', syncError);
        const syncErrorMessage = syncError.response?.data?.error || 
                                syncError.response?.data?.detail ||
                                syncError.message;
        throw new Error(`Contract download failed. Sync attempted but failed: ${syncErrorMessage}`);
      }
    }
    
    // Handle 404 error with user-friendly message
    if (error.response?.status === 404) {
      throw new Error(error.response?.data?.error || 'Contract not found or file not available yet');
    }
    
    throw error;
  }
}

/**
 * Download student's latest contract
 * Downloads the most recent signed contract for a specific student.
 * 
 * @param {string} studentId - Student ID (hashid)
 * @returns {Promise<Object>} - Promise with response containing:
 *   - contract_id: Contract hashid
 *   - download_url: Presigned S3 URL (expires in 1800 seconds / 30 minutes)
 *   - expires_in_seconds: URL expiration time
 * 
 * @throws {Error} 404 - No contract found for student
 */
export async function downloadStudentContract(studentId) {
  try {
    console.log('📥 Downloading student contract:', studentId);
    const response = await axios.get(`/instructor/students/${studentId}/download-contract`);
    console.log('✅ Student contract download URL:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error downloading student contract:', error);
    if (error.response?.status === 404) {
      throw new Error(error.response?.data?.error || 'No contract found for this student');
    }
    throw error;
  }
}
