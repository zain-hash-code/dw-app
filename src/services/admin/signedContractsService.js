/**
 * @fileoverview Signed Contracts Service for Admin
 * 
 * This service handles signed contract management for administrators.
 * Admins can view all signed contracts across all students and instructors,
 * download contract documents, and manage contract records.
 * 
 * @module services/admin/signedContractsService
 */

import axios from "@/utils/axios";

/**
 * Fetch all signed contracts
 * Retrieves all signed contracts from all students and instructors
 * @returns {Promise<Array>} Promise resolving to array of signed contracts
 * @throws {Error} If the request fails
 */
export function fetchSignedContracts() {
  return axios
    .get("/api/admin/signed-contracts")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Download a signed contract document
 * Retrieves the signed contract PDF file for download
 * @param {string} id - Contract ID
 * @returns {Promise<Object>} Promise resolving to download URL or file data
 * @throws {Error} If the download fails or contract is not found
 */
export async function downloadContract(id) {
  try {
    const response = await axios.get(`/api/admin/signed-contracts/${id}/download`);
    return response.data;
  } catch (error) {
    console.error('Error downloading contract:', error);
    throw error;
  }
}

/**
 * Delete a signed contract
 * Removes a contract record from the system
 * @param {string} id - Contract ID
 * @returns {Promise<Object>} Promise resolving to deletion confirmation
 * @throws {Error} If the deletion fails
 */
export async function deleteContract(id) {
  try {
    const response = await axios.delete(`/api/admin/signed-contracts/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting contract:', error);
    throw error;
  }
}