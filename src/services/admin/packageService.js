import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

/**
 * Fetch packages list
 * @param {Object} params - Query parameters
 * @returns {Promise} Packages list
 */
export function fetchPackages(params) {
  return axios
    .get("/api/v0/admin/packages", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Delete a package
 * @param {string} packageId - Package UUID
 * @returns {Promise} Delete response
 */
export function deletePackage(packageId) {
  return axios
    .delete(`/api/v0/admin/packages/${packageId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}


/**
 * Enable/activate a package
 * @param {string} packageId - Package UUID
 * @returns {Promise} Activation response
 */
export function enablePackage(packageId) {
  return axios
    .post(`/api/v0/admin/packages/${packageId}/activate`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Create a new package
 * @param {Object} packageData - Package data
 * @returns {Promise} Created package response
 */
export function createPackage(packageData) {
  return axios
    .post("/api/v0/admin/packages", packageData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch package details by ID
 * @param {string} id - Package UUID
 * @returns {Promise} Package details
 */
export function fetchPackage(id) {
  return axios
    .get(`/api/v0/admin/packages/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Update package information
 * @param {string} id - Package UUID
 * @param {Object} packageData - Updated package data
 * @returns {Promise} Updated package response
 */
export function updatePackage(id, packageData) {
  return axios
    .patch(`/api/v0/admin/packages/${id}`, packageData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch instructor statistics (Legacy function - should be moved to instructorService)
 * @param {string} instructor_id - Instructor UUID
 * @param {string} query - Search query
 * @returns {Promise} Instructor stats
 */
export function fetchInstructorStats(instructor_id, query) {
  return axios
    .get(`/api/v0/admin/instructors/${instructor_id}/students?search=${query}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
