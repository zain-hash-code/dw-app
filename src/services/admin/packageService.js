/**
 * Admin Package Service
 * 
 * Manages driving school packages (course offerings) from the admin perspective.
 * Packages define the services offered to students including hours of instruction,
 * pricing, and course details.
 * 
 * Provides CRUD operations for package management.
 */

import axios from "@/utils/axios";

/**
 * Fetch all packages with optional filtering
 * 
 * Retrieves the list of available driving school packages.
 * Extracts results array from paginated response.
 * 
 * @param {Object} params - Query parameters (search, ordering, pagination)
 * @returns {Promise<Array>} Array of package objects
 * @throws {Error} If the fetch operation fails
 */
export function fetchPackages(params) {
  return axios
    .get("/admin/packages", { params })
    .then((response) => {
      // Handle paginated response - extract results array
      return response.data.results || response.data;
    })
    .catch((error) => {
      throw error;
    });
}

/**
 * Delete a package from the system
 * 
 * @param {string|number} packageId - The package ID to delete
 * @returns {Promise<Object>} Deletion confirmation
 * @throws {Error} If the deletion fails
 */
export function deletePackage(packageId) {
  return axios
    .delete(`/admin/packages/${packageId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Create a new package
 * 
 * @param {Object} packageData - Package information
 * @param {string} packageData.name - Package name
 * @param {string} packageData.description - Package description
 * @param {number} packageData.price - Package price
 * @param {number} packageData.hours - Number of instruction hours
 * @returns {Promise<Object>} Created package data
 * @throws {Error} If the creation fails
 */
export function createPackage(packageData) {
  return axios
    .post("/admin/packages", packageData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch a single package by ID
 * 
 * @param {string|number} id - Package ID
 * @returns {Promise<Object>} Package data
 * @throws {Error} If the fetch operation fails
 */
export function fetchPackage(id) {
  return axios
    .get(`/admin/packages/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Update an existing package
 * 
 * @param {string|number} id - Package ID
 * @param {Object} packageData - Updated package information
 * @returns {Promise<Object>} Updated package data
 * @throws {Error} If the update fails
 */
export function updatePackage(id, packageData) {
  return axios
    .put(`/admin/packages/${id}`, packageData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
