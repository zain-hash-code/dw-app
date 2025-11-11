import axiosInstance from "@/utils/axios";

export const fetchLicenses = async (filters = {}) => {
    try {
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
            queryParams.append('per_page', filters.per_page);
        }

        const queryString = queryParams.toString();
        const url = `/api/admin/licenses${queryString ? `?${queryString}` : ''}`;

        const response = await axiosInstance.get(url);
        return response.data || response
    } catch (error) {
        console.error("Error fetching licenses:", error);
        throw error;
    }
};

export const createLicense = async (licenseData) => {
    try {
        const response = await axiosInstance.post(`/api/admin/licenses`, licenseData);
        return response.data;
    } catch (error) {
        console.error("Error creating license:", error);
        throw error;
    }
};

export const updateLicense = async (id, licenseData) => {
    try {
        const response = await axiosInstance.put(`/api/admin/licenses/${id}`, licenseData);
        return response.data;
    } catch (error) {
        console.error("Error updating license:", error);
        throw error;
    }
};

export const updateLicenseStatus = async (id, status) => {
    try {
        const response = await axiosInstance.patch(`/api/admin/licenses/${id}/status`, { status });
        return response.data;
    } catch (error) {
        console.error("Error updating license status:", error);
        throw error;
    }
};

export const deleteLicense = async (id) => {
    try {
        const response = await axiosInstance.delete(`/api/admin/licenses/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error deleting license:", error);
        throw error;
    }
};

export const getLicense = async (id) => {
    try {
        const response = await axiosInstance.get(`/api/admin/licenses/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching license:", error);
        throw error;
    }
};


export const getInstructorLicenses = async (instructor_id, filters = {}) => {
    try {
        const response = await axiosInstance.get(`/api/admin/licenses/instructor/${instructor_id}`, { params: filters });
        return response.data || response.data;
    } catch (error) {
        console.error("Error fetching instructor licenses:", error);
        throw error;
    }
};


export const deleteLicenseRange = async (id, data) => {
    try {
        const response = await axiosInstance.delete(`/api/admin/licenses/range/${id}`, { data });
        return response.data;
    } catch (error) {
        console.error("Error deleting license range:", error);
        throw error;
    }
};


export const getLicenseBatches = async () => {
    try {
        const response = await axiosInstance.get(`/api/admin/license-batches`);
        return response.data;
    } catch (error) {
        console.error("Error fetching license batches:", error);
        throw error;
    }
};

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

export const getLicenseGroups = async (id) => {
    try {
        const response = await axiosInstance.get(`/api/admin/licenses-groups/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching license groups:", error);
        throw error;
    }
};

export const deleteBatch = async (id) => {
    try {
        const response = await axiosInstance.delete(`/api/admin/license-batches/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error deleting batch:", error);
        throw error;
    }
};

export const getLicenseBundles = async () => {
    try {
        const response = await axiosInstance.get('/api/admin/license-bundles');
        return response.data;
    } catch (error) {
        console.error("Error fetching license bundles:", error);
        throw error;
    }
};

export const createLicenseBundle = async (data) => {
    try {
        const response = await axiosInstance.post('/api/admin/license-bundles', data);
        return response.data;
    } catch (error) {
        console.error("Error creating license bundle:", error);
        throw error;
    }
};

export const deleteLicenseBundle = async (id) => {
    try {
        const response = await axiosInstance.delete(`/api/admin/license-bundles/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error deleting license bundle:", error);
        throw error;
    }
};



