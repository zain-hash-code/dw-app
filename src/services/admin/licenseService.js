/**
 * @fileoverview License Service for Admin
 * 
 * This service handles comprehensive license management for administrators,
 * including license CRUD operations, batch management, license bundles,
 * and instructor license assignments. Licenses are used to track driving
 * permits and certifications for students and instructors.
 * 
 * @module services/admin/licenseService
 */

import axiosInstance from "@/utils/axios";

// ============================================================================
// LICENSE MANAGEMENT
// ============================================================================

/**
 * Fetch all licenses with optional filtering and pagination
 * @param {Object} [filters={}] - Query parameters for filtering and pagination
 * @param {string} [filters.search] - Search term for license number or holder name
 * @param {string} [filters.ordering] - Sort field (e.g., "-created_at", "license_number")
 * @param {number} [filters.page] - Page number for pagination
 * @param {number} [filters.page_size] - Number of items per page
 * @returns {Promise<Object>} Promise resolving to paginated licenses data
 * @throws {Error} If the request fails
 */
export const fetchLicenses = async (filters = {}) => {
    try {
        console.log('📥 Fetching licenses with filters:', filters);
        
        // Build query parameters
        const queryParams = new URLSearchParams();

        if (filters.search) {
            queryParams.append('search', filters.search);
        }

        if (filters.ordering) {
            queryParams.append('ordering', filters.ordering);
        }

        const queryString = queryParams.toString();
        const url = `/admin/licenses${queryString ? `?${queryString}` : ''}`;

        const response = await axiosInstance.get(url);
        console.log('✅ Licenses fetched:', response.data);
        return response.data;
    } catch (error) {
        console.error("❌ Error fetching licenses:", error);
        throw error;
    }
};

/**
 * Fetch only active licenses
 * Retrieves licenses that are currently active and valid
 * @returns {Promise<Array>} Promise resolving to array of active licenses
 * @throws {Error} If the request fails
 */
export const fetchActiveLicenses = async () => {
    try {
        console.log('📥 Fetching active licenses');
        const response = await axiosInstance.get(`/admin/licenses/active`);
        console.log('✅ Active licenses fetched:', response.data);
        return response.data;
    } catch (error) {
        console.error("❌ Error fetching active licenses:", error);
        throw error;
    }
};

/**
 * Create a new license
 * @param {Object} licenseData - License data
 * @param {string} licenseData.license_number - License number
 * @param {string} licenseData.license_type - License type (permit, full, commercial, etc.)
 * @param {string} [licenseData.holder_name] - Name of license holder
 * @param {string} [licenseData.issue_date] - License issue date (YYYY-MM-DD)
 * @param {string} [licenseData.expiry_date] - License expiry date (YYYY-MM-DD)
 * @param {string} [licenseData.status] - License status (active, expired, suspended)
 * @param {string} [licenseData.instructor_id] - Instructor ID if assigning to instructor
 * @param {string} [licenseData.notes] - Additional notes
 * @returns {Promise<Object>} Promise resolving to created license data
 * @throws {Error} If the creation fails
 */
export const createLicense = async (licenseData) => {
    try {
        console.log('📝 Creating license:', licenseData);
        const response = await axiosInstance.post(`/admin/licenses`, licenseData);
        console.log('✅ License created:', response.data);
        return response.data;
    } catch (error) {
        console.error("❌ Error creating license:", error);
        throw error;
    }
};

/**
 * Update an existing license
 * @param {string} id - License ID
 * @param {Object} licenseData - Updated license data
 * @param {string} [licenseData.license_number] - License number
 * @param {string} [licenseData.license_type] - License type
 * @param {string} [licenseData.holder_name] - Name of license holder
 * @param {string} [licenseData.issue_date] - License issue date (YYYY-MM-DD)
 * @param {string} [licenseData.expiry_date] - License expiry date (YYYY-MM-DD)
 * @param {string} [licenseData.status] - License status
 * @param {string} [licenseData.notes] - Additional notes
 * @returns {Promise<Object>} Promise resolving to updated license data
 * @throws {Error} If the update fails
 */
export const updateLicense = async (id, licenseData) => {
    try {
        console.log('📤 Updating license:', id, licenseData);
        const response = await axiosInstance.put(`/admin/licenses/${id}`, licenseData);
        console.log('✅ License updated:', response.data);
        return response.data;
    } catch (error) {
        console.error("❌ Error updating license:", error);
        throw error;
    }
};

/**
 * Delete a license
 * @param {string} id - License ID to delete
 * @returns {Promise<Object>} Promise resolving to deletion confirmation
 * @throws {Error} If the deletion fails
 */
export const deleteLicense = async (id) => {
    try {
        console.log('🗑️ Deleting license:', id);
        const response = await axiosInstance.delete(`/admin/licenses/${id}`);
        console.log('✅ License deleted');
        return response.data;
    } catch (error) {
        console.error("❌ Error deleting license:", error);
        throw error;
    }
};

/**
 * Get a single license by ID
 * @param {string} id - License ID
 * @returns {Promise<Object>} Promise resolving to license data
 * @throws {Error} If the license is not found or request fails
 */
export const getLicense = async (id) => {
    try {
        console.log('📥 Fetching license:', id);
        const response = await axiosInstance.get(`/admin/licenses/${id}`);
        console.log('✅ License fetched:', response.data);
        return response.data;
    } catch (error) {
        console.error("❌ Error fetching license:", error);
        throw error;
    }
};

/**
 * Get all licenses for a specific instructor
 * @param {string} instructor_id - Instructor ID
 * @param {Object} [filters={}] - Query parameters for filtering
 * @param {string} [filters.status] - Filter by license status
 * @param {string} [filters.license_type] - Filter by license type
 * @returns {Promise<Object>} Promise resolving to instructor's licenses
 * @throws {Error} If the request fails
 */
export const getInstructorLicenses = async (instructor_id, filters = {}) => {
    try {
        console.log('📥 Fetching licenses for instructor:', instructor_id, 'with filters:', filters);
        const response = await axiosInstance.get(`/admin/instructors/${instructor_id}/licenses`, { params: filters });
        console.log('✅ Instructor licenses fetched:', response.data);
        return response.data;
    } catch (error) {
        console.error("❌ Error fetching instructor licenses:", error);
        throw error;
    }
};

/**
 * Update license status
 * Changes the status of a license (e.g., active, expired, suspended)
 * @param {string} id - License ID
 * @param {string} status - New status value
 * @returns {Promise<Object>} Promise resolving to updated license data
 * @throws {Error} If the update fails
 */
export const updateLicenseStatus = async (id, status) => {
    try {
        console.log('📝 Updating license status:', id, status);
        const response = await axiosInstance.patch(`/admin/licenses/${id}/status`, { status });
        console.log('✅ License status updated:', response.data);
        return response.data;
    } catch (error) {
        console.error("❌ Error updating license status:", error);
        throw error;
    }
};

// ============================================================================
// LICENSE BATCH MANAGEMENT
// ============================================================================

/**
 * Delete a range of licenses from a batch
 * Removes multiple licenses that were created as part of a batch
 * @param {string} id - Batch ID or range ID
 * @param {Object} data - Deletion criteria
 * @param {string} [data.start_number] - Starting license number in range
 * @param {string} [data.end_number] - Ending license number in range
 * @returns {Promise<Object>} Promise resolving to deletion confirmation
 * @throws {Error} If the deletion fails
 */
export const deleteLicenseRange = async (id, data) => {
    try {
        const response = await axiosInstance.delete(`/api/admin/licenses/range/${id}`, { data });
        return response.data;
    } catch (error) {
        console.error("Error deleting license range:", error);
        throw error;
    }
};
/**
 * Get all license batches
 * Retrieves all batches of licenses that were created together
 * @returns {Promise<Array>} Promise resolving to array of license batches
 * @throws {Error} If the request fails
 */
export const getLicenseBatches = async () => {
    try {
        const response = await axiosInstance.get(`/api/admin/license-batches`);
        return response.data;
    } catch (error) {
        console.error("Error fetching license batches:", error);
        throw error;
    }
};

/**
 * Fetch licenses within a specific batch with filtering
 * @param {string} id - Batch ID
 * @param {Object} [filters={}] - Query parameters for filtering
 * @param {string} [filters.search] - Search term
 * @param {number} [filters.page] - Page number
 * @param {number} [filters.per_page] - Items per page
 * @param {string} [filters.year] - Filter by year
 * @param {string} [filters.instructor] - Filter by instructor ID
 * @returns {Promise<Object>} Promise resolving to paginated batch data
 * @throws {Error} If the request fails
 */
export const fetchLicenseBatches = async (id, filters = {}) => {
    try {
        // Build query parameters
        const queryParams = new URLSearchParams();

        if (filters.search) {
            queryParams.append('search', filters.search);
        }

        if (filters.page) {
            queryParams.append('page', filters.page);
        }

        if (filters.per_page) {
            queryParams.append('per_page', filters.per_page);
        }

        if (filters.year) {
            queryParams.append('year', filters.year);
        }

        if (filters.instructor) {
            queryParams.append('instructor', filters.instructor);
        }

        const queryString = queryParams.toString();
        const url = `/api/admin/license-batches/${id}${queryString ? `?${queryString}` : ''}`;

        const response = await axiosInstance.get(url);
        return response.data;
    } catch (error) {
        console.error("Error fetching license batches:", error);
        throw error;
    }
};

/**
 * Get all licenses in a specific batch
 * @param {string} batchId - Batch ID
 * @param {Object} [filters={}] - Query parameters for pagination
 * @param {number} [filters.page] - Page number
 * @param {number} [filters.per_page] - Items per page
 * @returns {Promise<Object>} Promise resolving to paginated licenses in batch
 * @throws {Error} If the request fails
 */
export const getLicensesByBatch = async (batchId, filters = {}) => {
    try {
        // Build query parameters
        const queryParams = new URLSearchParams();

        if (filters.page) {
            queryParams.append('page', filters.page);
        }

        if (filters.per_page) {
            queryParams.append('per_page', filters.per_page);
        }

        const queryString = queryParams.toString();
        const url = `/api/admin/license-batches/${batchId}/licenses${queryString ? `?${queryString}` : ''}`;

        const response = await axiosInstance.get(url);
        return response.data;
    } catch (error) {
        console.error("Error fetching licenses for batch:", error);
        throw error;
    }
};

/**
 * Get license groups for a specific license
 * Retrieves grouping information for licenses (e.g., by instructor, type, etc.)
 * @param {string} id - License ID
 * @returns {Promise<Object>} Promise resolving to license group data
 * @throws {Error} If the request fails
 */
export const getLicenseGroups = async (id) => {
    try {
        const response = await axiosInstance.get(`/api/admin/licenses-groups/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching license groups:", error);
        throw error;
    }
};

/**
 * Delete a license batch
 * Removes an entire batch of licenses
 * @param {string} id - Batch ID to delete
 * @returns {Promise<Object>} Promise resolving to deletion confirmation
 * @throws {Error} If the deletion fails
 */
export const deleteBatch = async (id) => {
    try {
        const response = await axiosInstance.delete(`/api/admin/license-batches/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error deleting batch:", error);
        throw error;
    }
};

// ============================================================================
// LICENSE BUNDLE MANAGEMENT
// ============================================================================

/**
 * Get all license bundles
 * Bundles are predefined packages of licenses that can be assigned together
 * @returns {Promise<Array>} Promise resolving to array of license bundles
 * @throws {Error} If the request fails
 */
export const getLicenseBundles = async () => {
    try {
        const response = await axiosInstance.get('/api/admin/license-bundles');
        return response.data;
    } catch (error) {
        console.error("Error fetching license bundles:", error);
        throw error;
    }
};

/**
 * Create a new license bundle
 * @param {Object} data - Bundle data
 * @param {string} data.name - Bundle name
 * @param {string} [data.description] - Bundle description
 * @param {Array<string>} data.license_ids - Array of license IDs to include in bundle
 * @returns {Promise<Object>} Promise resolving to created bundle data
 * @throws {Error} If the creation fails
 */
export const createLicenseBundle = async (data) => {
    try {
        const response = await axiosInstance.post('/api/admin/license-bundles', data);
        return response.data;
    } catch (error) {
        console.error("Error creating license bundle:", error);
        throw error;
    }
};

/**
 * Delete a license bundle
 * @param {string} id - Bundle ID to delete
 * @returns {Promise<Object>} Promise resolving to deletion confirmation
 * @throws {Error} If the deletion fails
 */
export const deleteLicenseBundle = async (id) => {
    try {
        const response = await axiosInstance.delete(`/api/admin/license-bundles/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error deleting license bundle:", error);
        throw error;
    }
};



