/**
 * @fileoverview Profile Service for Instructor
 * 
 * This service handles instructor profile management, including viewing
 * and updating profile information, managing instructor signatures for
 * documents, and handling profile-related file uploads to S3.
 * 
 * @module services/instructor/profileService
 */

import axios from "@/utils/axios";

/**
 * Fetch the current instructor's profile
 * @returns {Promise<Object>} Promise resolving to instructor profile data
 * @throws {Error} If the request fails
 */
export function fetchProfile() {
  return axios
    .get("/instructor/profile")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Update the current instructor's profile
 * @param {Object} profileData - Updated profile data
 * @param {string} [profileData.first_name] - Instructor first name
 * @param {string} [profileData.last_name] - Instructor last name
 * @param {string} [profileData.email] - Instructor email
 * @param {string} [profileData.phone] - Instructor phone number
 * @param {string} [profileData.address] - Instructor address
 * @param {string} [profileData.city] - Instructor city
 * @param {string} [profileData.state] - Instructor state
 * @param {string} [profileData.zip_code] - Instructor ZIP code
 * @param {string} [profileData.bio] - Instructor biography
 * @returns {Promise<Object>} Promise resolving to updated profile data
 * @throws {Error} If the update fails
 */
export function updateProfile(profileData) {
  return axios
    .patch("/instructor/profile", profileData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Get presigned upload URL for instructor signature
 * Requests a presigned S3 URL for uploading a signature image
 * @param {string} contentType - Content type of the file (e.g., "image/png", "image/jpeg")
 * @returns {Promise<Object>} Promise resolving to object with upload_url and file_path
 * @throws {Error} If the request fails
 */
export function getSignatureUploadUrl(contentType) {
  return axios
    .post("/instructor/profile/signature/upload-url", {
      content_type: contentType,
    })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Get presigned view URL for instructor signature
 * Retrieves a presigned S3 URL to view or download the instructor's signature image.
 * Note: signature_view_url is automatically included in profile responses,
 * so this endpoint is only needed if you need a fresh URL.
 * @returns {Promise<Object>} Promise resolving to object with view_url, file_path, and expires_in_seconds
 * @throws {Error} If no signature exists (404) or request fails
 */
export function getSignatureViewUrl() {
  return axios
    .get("/instructor/profile/signature/view-url")
    .then((response) => {
      console.log("📥 Signature view URL response:", response.data);
      // Response format: { view_url: "...", file_path: "...", expires_in_seconds: 1800 }
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching signature view URL:", error);
      console.error("Error response:", error.response?.data);
      // 404 means no signature exists
      if (error.response?.status === 404) {
        throw new Error("No signature found for this instructor");
      }
      throw error;
    });
}

/**
 * Upload signature file directly to S3 using presigned URL
 * Uses native fetch API to avoid axios interceptors adding Authorization headers.
 * This is a two-step process: first get presigned URL, then upload to S3.
 * @param {string} uploadUrl - Presigned S3 upload URL from getSignatureUploadUrl()
 * @param {File|Blob} file - File or Blob to upload
 * @param {string} contentType - Exact content type that was used when requesting the presigned URL (must match exactly)
 * @returns {Promise<void>} Promise resolving when upload is complete
 * @throws {Error} If upload fails (403/400 for invalid/expired URL, or other S3 errors)
 */
export function uploadSignatureToS3(uploadUrl, file, contentType) {
  return fetch(uploadUrl, {
    method: "PUT", // Must be PUT!
    headers: {
      "Content-Type": contentType, // Must match exactly what was sent to get presigned URL
    },
    body: file, // Raw file/blob, no JSON encoding
  })
    .then((response) => {
      if (!response.ok) {
        // Handle S3 errors
        if (response.status === 403 || response.status === 400) {
          throw new Error(
            "Presigned URL invalid or expired. Please try uploading again."
          );
        }
        throw new Error(`S3 upload failed: ${response.status} ${response.statusText}`);
      }
      console.log("✅ Signature uploaded to S3 successfully");
    })
    .catch((error) => {
      console.error("❌ Error uploading signature to S3:", error);
      throw error;
    });
}
