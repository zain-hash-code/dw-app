import axios from "@/utils/axios";

export function fetchProfile() {
  return axios
    .get("/instructor/profile")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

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
 * @param {string} contentType - Content type of the file (e.g., "image/png")
 * @returns {Promise<{upload_url: string, file_path: string}>}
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
 * This gets a presigned URL to view/download the signature image
 * Note: signature_view_url is automatically included in profile responses,
 * so this endpoint is only needed if you need a fresh URL.
 * @returns {Promise<{view_url: string, file_path: string, expires_in_seconds: number}>}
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
 * Uses native fetch API to avoid axios interceptors adding Authorization headers
 * @param {string} uploadUrl - Presigned S3 upload URL
 * @param {File|Blob} file - File or Blob to upload
 * @param {string} contentType - Exact content type that was used when requesting the presigned URL (must match exactly)
 * @returns {Promise<void>}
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
