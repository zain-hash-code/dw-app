/**
 * @fileoverview Package Service for Instructor
 * 
 * This service handles package management for instructors.
 * Packages are predefined bundles of driving lessons or services
 * that students can purchase. Instructors can view available packages
 * to help students select appropriate training options.
 * 
 * @module services/instructor/packageService
 */

import axios from "@/utils/axios";

/**
 * Fetch all available packages with optional filtering
 * @param {Object} params - Query parameters for filtering
 * @param {string} [params.search] - Search term for package name or description
 * @param {string} [params.status] - Filter by package status (active, inactive)
 * @param {string} [params.package_type] - Filter by package type
 * @param {string} [params.ordering] - Sort field
 * @returns {Promise<Array>} Promise resolving to array of packages
 * @throws {Error} If the request fails
 */
export function fetchPackages(params) {
  return axios
    .get("/instructor/packages", { params })
    .then((response) => {
      // Handle paginated response - extract results array
      return response.data.results || response.data;
    })
    .catch((error) => {
      throw error;
    });
}
