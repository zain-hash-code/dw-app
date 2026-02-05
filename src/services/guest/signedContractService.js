/**
 * @fileoverview Signed Contract Service for Guest Users
 * 
 * This service handles contract verification and city data retrieval
 * for public users who are signing contracts or submitting contract
 * requests through public forms.
 * 
 * @module services/guest/signedContractService
 */

import axios from "@/utils/axios";

/**
 * Verify and submit a contract request
 * Allows public users to submit contract information for verification
 * @param {Object} formData - Contract request data
 * @param {string} formData.first_name - Student first name
 * @param {string} formData.last_name - Student last name
 * @param {string} formData.email - Contact email address
 * @param {string} formData.phone - Contact phone number
 * @param {string} [formData.address] - Student address
 * @param {string} [formData.city] - Student city
 * @param {string} [formData.state] - Student state
 * @param {string} [formData.zip_code] - Student ZIP code
 * @returns {Promise<Object>} Promise resolving to verification result
 * @throws {Error} If the verification or submission fails
 */
export const verifyContractRequest = async (formData) => {
    try {
        const response = await axios.post('/api/contract-request', formData);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'An error occurred while submitting the request' };
    }
};

/**
 * Get all available cities
 * Retrieves list of cities where services are available for public display
 * @returns {Promise<Array>} Promise resolving to array of city objects
 * @throws {Error} If the request fails
 */
export const getCities = async () => {
    try {
        const response = await axios.get('/api/cities');
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'An error occurred while fetching cities' };
    }
};

