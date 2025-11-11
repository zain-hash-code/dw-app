import axios from "@/utils/axios";
export const verifyContractRequest = async (formData) => {
    try {
        const response = await axios.post('/api/contract-request', formData);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'An error occurred while submitting the request' };
    }
};

export const getCities = async () => {
    try {
        const response = await axios.get('/api/cities');
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'An error occurred while fetching cities' };
    }
};

