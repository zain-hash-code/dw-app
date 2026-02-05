/**
 * Admin Document Service
 * 
 * Manages student documents (licenses, permits, certificates, etc.) from the admin perspective.
 * Provides functionality for:
 * - Fetching and filtering documents
 * - Downloading documents from cloud storage
 * - Generating monthly reports
 * - Bulk document purging
 * - Individual document deletion
 */

import axios from "@/utils/axios";

/**
 * Fetch student documents with filtering and pagination
 * 
 * @param {Object} params - Query parameters
 * @param {string} params.student - Filter by student ID
 * @param {string} params.doc_type - Filter by document type
 * @param {string} params.search - Search term
 * @param {string} params.ordering - Field to order by
 * @returns {Promise<Object>} Paginated documents data
 * @throws {Error} If the fetch operation fails
 */
export const fetchStudentDocuments = async (params = {}) => {
  try {
    const response = await axios.get("/admin/documents", { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching student documents:", error);
    throw error;
  }
};

/**
 * Download a student document from cloud storage
 * 
 * Fetches the document download URL from the API, then downloads the file
 * as a blob and triggers a browser download. Handles filename extraction
 * and cleanup of temporary resources.
 * 
 * @param {string|number} documentId - The document ID to download
 * @returns {Promise<void>} Resolves when download is initiated
 * @throws {Error} If the download fails or URL is invalid
 */
export const downloadStudentDocument = async (documentId) => {
  try {
    // Get the document download URL from the API
    const urlResponse = await axios.get(`/admin/documents/${documentId}/download`);
    const downloadUrl = urlResponse.data.download_url;
    
    if (downloadUrl) {
      // Fetch the file as a blob to ensure proper download behavior
      const fileResponse = await fetch(downloadUrl);
      
      if (!fileResponse.ok) {
        throw new Error(`Failed to fetch document: ${fileResponse.statusText}`);
      }
      
      const blob = await fileResponse.blob();
      
      // Extract filename from URL or use a default
      const urlParts = downloadUrl.split('?')[0].split('/'); // Remove query params first
      const filename = decodeURIComponent(urlParts[urlParts.length - 1]) || 'document.pdf';
      
      // Create blob URL and trigger download
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.setAttribute("download", filename);
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } else {
      throw new Error("No download URL received");
    }
  } catch (error) {
    console.error("Error downloading document:", error);
    throw error;
  }
};

/**
 * Generate a monthly report for an instructor
 * 
 * Creates a comprehensive monthly report including session statistics,
 * student progress, and payment information.
 * 
 * @param {string|number} month - Month number (1-12)
 * @param {string|number} year - Year (e.g., 2024)
 * @param {string|number} instructorId - Instructor ID
 * @returns {Promise<Object>} Report data or download URL
 * @throws {Error} If the report generation fails
 */
export const generateMonthlyReport = async (month, year, instructorId) => {
  try {
    const requestData = {
      month: parseInt(month),
      year: parseInt(year),
      instructor_id: instructorId,
    };
    
    console.log('📊 Generating monthly report with data:', requestData);
    
    const response = await axios.post('/admin/generate-report', requestData);
    
    console.log('✅ Monthly report generated:', response.data);
    
    return response.data;
  } catch (error) {
    console.error("❌ Error generating monthly report:", error);
    throw error;
  }
};

/**
 * Fetch the download URL for a specific document
 * 
 * @param {string|number} documentId - The document ID
 * @returns {Promise<Object>} Object containing download_url
 * @throws {Error} If the fetch operation fails
 */
export function fetchDocumentUrl(documentId) {
  return axios
    .get(`/admin/documents/${documentId}/download`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

/**
 * Purge documents within a date range
 * 
 * Bulk delete documents created between the specified dates.
 * Use with caution as this operation cannot be undone.
 * 
 * @param {string} from - Start date (ISO format)
 * @param {string} to - End date (ISO format)
 * @returns {Promise<Object>} Purge operation results
 * @throws {Error} If the purge operation fails
 */
export const purgeDocuments = async (from, to) => {
  return axios.delete(`/api/admin/purge-documents`, { data: { from, to } })
    .then(response => response.data)
    .catch(error => {
      throw error;
    });
};

/**
 * Delete a single student document
 * 
 * @param {string|number} documentId - The document ID to delete
 * @returns {Promise<Object>} Deletion confirmation
 * @throws {Error} If the deletion fails
 */
export const deleteStudentDocument = async (documentId) => {
  return axios.delete(`/api/admin/documents/${documentId}`)
    .then(response => response.data)
    .catch(error => {
      throw error;
    });
};
