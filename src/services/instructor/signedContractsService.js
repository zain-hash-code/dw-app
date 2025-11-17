import axios from "@/utils/axios";

/**
 * Fetch all signed contracts for the current instructor
 * @param {Object} params - Query parameters (student, contract_type, search, ordering)
 * @returns {Promise} - Promise with contracts data
 */
export function fetchSignedContracts(params = {}) {
  console.log('📥 Fetching signed contracts with params:', params);
  return axios
    .get("/instructor/contracts", { params })
    .then((response) => {
      console.log('✅ Signed contracts fetched:', response.data);
      return response.data.results || response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching signed contracts:", error);
      throw error;
    });
}

/**
 * Download a contract by ID
 * @param {string} id - Contract ID
 * @returns {Promise} - Promise with download URL
 */
export async function downloadContract(id) {
  try {
    console.log('📥 Downloading contract:', id);
    const response = await axios.get(`/instructor/contracts/${id}/download`);
    console.log('✅ Contract download URL:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error downloading contract:', error);
    throw error;
  }
}

/**
 * Download signed contract for a student
 * @param {string} studentId - Student ID
 * @returns {Promise} - Promise with download URL
 */
export async function downloadStudentContract(studentId) {
  try {
    console.log('📥 Downloading student contract:', studentId);
    const response = await axios.get(`/instructor/students/${studentId}/download-contract`);
    console.log('✅ Student contract download URL:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error downloading student contract:', error);
    throw error;
  }
}
