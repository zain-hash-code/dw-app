import axiosInstance from "@/utils/axios";

/**
 * Fetch licenses for the current instructor
 * @param {Object} filters - Query parameters (search, page, per_page, etc.)
 * @returns {Promise} - Promise with licenses data
 */
export const fetchLicenses = async (filters = {}) => {
    try {
        console.log('📥 Fetching licenses with filters:', filters);
        
        // Build query parameters
        const queryParams = new URLSearchParams();

        if (filters.search) {
            queryParams.append('search', filters.search);
        }

        if (filters.instructor_id) {
            queryParams.append('instructor_id', filters.instructor_id);
        }

        if (filters.page) {
            queryParams.append('page', filters.page);
        }

        if (filters.per_page) {
            queryParams.append('page_size', filters.per_page); // Django uses page_size
        }

        const queryString = queryParams.toString();
        const url = `/instructor/licenses${queryString ? `?${queryString}` : ''}`;

        const response = await axiosInstance.get(url);
        console.log('✅ Licenses fetched:', response.data);
        
        // Django returns paginated data
        return {
            data: response.data.results || response.data,
            current_page: filters.page || 1,
            per_page: filters.per_page || 10,
            last_page: response.data.next ? (filters.page || 1) + 1 : (filters.page || 1),
            total: response.data.count || 0,
        };
    } catch (error) {
        console.error("❌ Error fetching licenses:", error);
        throw error;
    }
};

/**
 * Create a new license
 * @param {Object} licenseData - License data
 * @returns {Promise} - Promise with created license data
 */
export const createLicense = async (licenseData) => {
    try {
        console.log('📝 Creating license:', licenseData);
        const response = await axiosInstance.post(`/instructor/licenses`, licenseData);
        console.log('✅ License created:', response.data);
        return response.data;
    } catch (error) {
        console.error("❌ Error creating license:", error);
        throw error;
    }
};

/**
 * Update a license
 * @param {string} id - License ID
 * @param {Object} licenseData - Updated license data
 * @returns {Promise} - Promise with updated license data
 */
export const updateLicense = async (id, licenseData) => {
    try {
        console.log('📝 Updating license:', id, licenseData);
        const response = await axiosInstance.put(`/instructor/licenses/${id}`, licenseData);
        console.log('✅ License updated:', response.data);
        return response.data;
    } catch (error) {
        console.error("❌ Error updating license:", error);
        throw error;
    }
};

/**
 * Update license status
 * @param {string} id - License ID
 * @param {string} status - New status
 * @returns {Promise} - Promise with updated license data
 */
export const updateLicenseStatus = async (id, status) => {
    try {
        console.log('📝 Updating license status:', id, status);
        const response = await axiosInstance.patch(`/instructor/licenses/${id}/status`, { status });
        console.log('✅ License status updated:', response.data);
        return response.data;
    } catch (error) {
        console.error("❌ Error updating license status:", error);
        throw error;
    }
};

/**
 * Delete a license
 * @param {string} id - License ID
 * @returns {Promise} - Promise with deletion confirmation
 */
export const deleteLicense = async (id) => {
    try {
        console.log('🗑️ Deleting license:', id);
        const response = await axiosInstance.delete(`/instructor/licenses/${id}`);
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
 * @returns {Promise} - Promise with license data
 */
export const getLicense = async (id) => {
    try {
        console.log('📥 Fetching license:', id);
        const response = await axiosInstance.get(`/instructor/licenses/${id}`);
        console.log('✅ License fetched:', response.data);
        return response.data;
    } catch (error) {
        console.error("❌ Error fetching license:", error);
        throw error;
    }
};

/**
 * Get active licenses for the current instructor
 * @returns {Promise} - Promise with active licenses data
 */
export const getActiveLicenses = async () => {
    try {
        console.log('📥 Fetching active licenses');
        const response = await axiosInstance.get(`/instructor/licenses/active`);
        console.log('✅ Active licenses fetched:', response.data);
        return response.data;
    } catch (error) {
        console.error("❌ Error fetching active licenses:", error);
        throw error;
    }
};
