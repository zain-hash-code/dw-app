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
        const url = `/api/instructor/licenses${queryString ? `?${queryString}` : ''}`;

        const response = await axiosInstance.get(url);
        return response.data || response.data;
    } catch (error) {
        console.error("Error fetching licenses:", error);
        throw error;
    }
};

export const createLicense = async (licenseData) => {
    try {
        const response = await axiosInstance.post(`/api/instructor/licenses`, licenseData);
        return response.data;
    } catch (error) {
        console.error("Error creating license:", error);
        throw error;
    }
};

export const updateLicense = async (id, licenseData) => {
    try {
        const response = await axiosInstance.put(`/api/instructor/licenses/${id}`, licenseData);
        return response.data;
    } catch (error) {
        console.error("Error updating license:", error);
        throw error;
    }
};

export const updateLicenseStatus = async (id, status) => {
    try {
        const response = await axiosInstance.patch(`/api/instructor/licenses/${id}/status`, { status });
        return response.data;
    } catch (error) {
        console.error("Error updating license status:", error);
        throw error;
    }
};

export const deleteLicense = async (id) => {
    try {
        const response = await axiosInstance.delete(`/api/instructor/licenses/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error deleting license:", error);
        throw error;
    }
};

export const getLicense = async (id) => {
    try {
        const response = await axiosInstance.get(`/api/instructor/licenses/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching license:", error);
        throw error;
    }
};

export const getActiveLicenses = async () => {
    try {
        const response = await axiosInstance.get(`/api/instructor/active-licenses`);
        return response.data;
    } catch (error) {
        console.error("Error fetching active licenses:", error);
        throw error;
    }
};


