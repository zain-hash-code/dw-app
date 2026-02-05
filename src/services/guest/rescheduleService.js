/**
 * @fileoverview Reschedule Service for Guest Users
 * 
 * This service handles reschedule request submissions from public users
 * (students, parents, or guardians) who need to reschedule their driving
 * sessions. It also handles payment processing through Square for
 * reschedule fees.
 * 
 * @module services/guest/rescheduleService
 */

import axios from "@/utils/axios";

/**
 * Submit a reschedule request
 * Allows public users to submit a request to reschedule their driving session
 * @param {Object} formData - Reschedule request data
 * @param {string} formData.firstName - Student first name
 * @param {string} formData.lastName - Student last name
 * @param {string} formData.email - Contact email address
 * @param {string} formData.phone - Contact phone number
 * @param {string} formData.packageName - Package name or type
 * @param {string} formData.instructorId - Instructor ID
 * @param {string} formData.preferredDate - Preferred new session date (YYYY-MM-DD)
 * @param {string} formData.preferredStartTime - Preferred start time (HH:MM)
 * @param {string} formData.preferredEndTime - Preferred end time (HH:MM)
 * @returns {Promise<Object>} Promise resolving to submission confirmation
 * @throws {Error} If the submission fails
 */
export const submitRescheduleRequest = async (formData) => {
    try {
        const response = await axios.post('/api/reschedule-request', {
            first_name: formData.firstName,
            last_name: formData.lastName,
            email: formData.email,
            phone: formData.phone,
            package_name: formData.packageName,
            instructor_id: formData.instructorId,
            session_date: formData.preferredDate,
            session_start_time: formData.preferredStartTime,
            session_end_time: formData.preferredEndTime
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'An error occurred while submitting the request' };
    }
};

/**
 * Fetch all available packages
 * Retrieves list of available driving lesson packages for display to public users
 * @returns {Promise<Array>} Promise resolving to array of packages
 * @throws {Error} If the request fails
 */
export const fetchPackages = async () => {
    try {
        const response = await axios.get("/api/packages");
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'An error occurred while fetching packages' };
    }
}
/**
 * Fetch all instructors and contractors
 * Retrieves list of available instructors for selection in reschedule form
 * @returns {Promise<Array>} Promise resolving to array of instructors and contractors
 * @throws {Error} If the request fails
 */
export const fetchInstructorsAndContractors = async () => {
    try {
        const response = await axios.get("/api/instructors");
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'An error occurred while fetching instructors and contractors' };
    }
}

/**
 * Verify a reschedule request using token
 * Validates a reschedule request token (typically from email link)
 * @param {string} token - Verification token from email
 * @returns {Promise<Object>} Promise resolving to reschedule request details
 * @throws {Error} If the token is invalid or expired
 */
export const verifyRescheduleRequest = async (token) => {
    try {
        const response = await axios.get(`/api/verify-reschedule-request/${token}`);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'An error occurred while verifying the reschedule request' };
    }
}

/**
 * Process a payment through Square
 * Handles payment processing for reschedule fees using Square payment gateway
 * @param {Object} paymentData - Payment information
 * @param {string} paymentData.sourceId - The payment source ID from Square
 * @param {string} paymentData.locationId - The Square location ID
 * @param {string} paymentData.verificationToken - The SCA verification token
 * @param {number} paymentData.amount - Payment amount in cents
 * @param {string} paymentData.form_token - Form verification token
 * @returns {Promise<Object>} Promise resolving to payment result with success status
 * @throws {Error} If the payment fails or processing error occurs
 */
export const processPayment = async (paymentData) => {
    try {
        const response = await axios.post('/api/process-payment', {
            sourceId: paymentData.sourceId,
            locationId: paymentData.locationId,
            verificationToken: paymentData.verificationToken,
            idempotencyKey: window.crypto.randomUUID(),
            amount: paymentData.amount,
            form_token: paymentData.form_token
        });

        if (!response.data.success) {
            throw new Error(response.data.message || 'Payment processing failed');
        }

        return response.data;
    } catch (error) {
        // Handle specific error cases
        if (error.response) {
            // The request was made and the server responded with a status code
            // that falls out of the range of 2xx
            throw new Error(error.response.data.message || 'Payment processing failed');
        } else if (error.request) {
            // The request was made but no response was received
            throw new Error('No response received from payment server');
        } else {
            // Something happened in setting up the request that triggered an Error
            throw new Error(error.message || 'Error processing payment');
        }
    }
};
/**
 * Fetch only active instructors
 * Retrieves list of currently active instructors for public display
 * @returns {Promise<Array>} Promise resolving to array of active instructors
 * @throws {Error} If the request fails
 */
export const fetchActiveInstructors = async () => {
    try {
        const response = await axios.get("/api/active-instructors");
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'An error occurred while fetching active instructors' };
    }
}

