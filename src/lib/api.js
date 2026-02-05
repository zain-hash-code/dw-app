/**
 * API Call Utility
 * 
 * Provides a simple wrapper around the Fetch API for making HTTP requests
 * to the backend. Handles JSON serialization/deserialization and error handling.
 * 
 * This is a lightweight alternative to axios for simple API calls.
 */

/* eslint-disable no-useless-catch */

const baseUrl = import.meta.env.VITE_BACKEND_URL;

/**
 * Make an API call to the backend
 * 
 * @param {string} endpoint - API endpoint path (e.g., "/api/students")
 * @param {string} method - HTTP method (GET, POST, PUT, DELETE, etc.)
 * @param {Object|null} data - Request body data (will be JSON stringified)
 * @param {Object} headers - Additional headers to include in the request
 * @returns {Promise<Object>} Parsed JSON response
 * @throws {Error} If the request fails or returns a non-OK status
 * 
 * @example
 * // GET request
 * const students = await apiCall('/api/students');
 * 
 * @example
 * // POST request with data
 * const newStudent = await apiCall('/api/students', 'POST', {
 *   first_name: 'John',
 *   last_name: 'Doe'
 * });
 */
async function apiCall(endpoint, method = "GET", data = null, headers = {}) {
  const config = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  };

  // Add request body for methods that support it
  if (data) {
    config.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${baseUrl}${endpoint}`, config);
    const json = await response.json();
    
    // Check if response was successful
    if (!response.ok) {
      throw new Error(json.message || "Something went wrong");
    }
    
    return json;
  } catch (err) {
    throw err; // Re-throw to be caught by the calling function
  }
}

export default apiCall;
