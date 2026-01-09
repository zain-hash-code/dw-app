import axios from "@/utils/axios";

/**
 * Fetch all cities with optional filters
 * @param {Object} params - Query parameters (state, is_active, search, ordering)
 * @returns {Promise} - Promise resolving to cities data
 */
export function fetchCities(params = {}) {
  return axios
    .get("/cities", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Fetch a single city by ID
 * @param {string} id - City HashID
 * @returns {Promise} - Promise resolving to city data
 */
export function fetchCity(id) {
  return axios
    .get(`/cities/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Create a new city
 * @param {Object} cityData - City data (name, state, zip_codes, is_active)
 * @returns {Promise} - Promise resolving to created city data
 */
export function createCity(cityData) {
  return axios
    .post("/cities", cityData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Update an existing city
 * @param {string} id - City HashID
 * @param {Object} cityData - Updated city data
 * @returns {Promise} - Promise resolving to updated city data
 */
export function updateCity(id, cityData) {
  return axios
    .patch(`/cities/${id}`, cityData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Delete a city
 * @param {string} id - City HashID
 * @returns {Promise} - Promise resolving when city is deleted
 */
export function deleteCity(id) {
  return axios
    .delete(`/cities/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
