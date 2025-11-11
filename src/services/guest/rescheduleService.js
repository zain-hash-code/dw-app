import axios from "@/utils/axios";
// import axios from "axios";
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

export const fetchPackages = async () => {
    try {
        const response = await axios.get("/api/packages");
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'An error occurred while fetching packages' };
    }
}


export const fetchInstructorsAndContractors = async () => {
    try {
        const response = await axios.get("/api/instructors");
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'An error occurred while fetching instructors and contractors' };
    }
}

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
 * @param {Object} paymentData - Payment information
 * @param {string} paymentData.sourceId - The payment source ID from Square
 * @param {string} paymentData.locationId - The Square location ID
 * @param {string} paymentData.verificationToken - The SCA verification token
 * @returns {Promise<Object>} The payment result
 * @throws {Error} If the payment fails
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


export const fetchActiveInstructors = async () => {
    try {
        const response = await axios.get("/api/active-instructors");
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'An error occurred while fetching active instructors' };
    }
}

