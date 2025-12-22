import axios from "@/utils/axios";

/**
 * Fetch all documents for the current instructor
 * @param {Object} params - Query parameters (student, doc_type, search, ordering)
 * @returns {Promise} - Promise with documents data
 */
export const fetchStudentDocuments = async (params = {}) => {
  try {
    console.log('📥 Fetching documents with params:', params);
    const response = await axios.get("/instructor/documents", { params });
    console.log('✅ Documents fetched:', response.data);
    return {
      documents: response.data.results || response.data,
      instructors: [], // Not provided by Django API
      next: response.data.next,
      previous: response.data.previous,
      count: response.data.count,
    };
  } catch (error) {
    console.error("❌ Error fetching student documents:", error);
    throw error;
  }
};

/**
 * Fetch documents for a specific student
 * @param {string} studentId - Student ID to filter documents
 * @returns {Promise} - Promise with array of documents for the student
 */
export const fetchDocumentsForStudent = async (studentId) => {
  try {
    console.log('📥 Fetching documents for student:', studentId);
    const response = await fetchStudentDocuments({ student: studentId });
    return response.documents || [];
  } catch (error) {
    console.error("❌ Error fetching documents for student:", error);
    throw error;
  }
};

/**
 * Download a document by ID
 * @param {string} documentId - Document ID
 * @returns {Promise} - Promise with download URL
 */
export const downloadStudentDocument = async (documentId) => {
  try {
    console.log('📥 Downloading document:', documentId);
    const response = await axios.get(`/instructor/documents/${documentId}/download`);
    console.log('✅ Document download URL:', response.data);
    
    // Django returns a presigned URL
    if (response.data.download_url) {
      // Fetch the file as a blob to enable proper download
      const fileResponse = await fetch(response.data.download_url);
      if (!fileResponse.ok) {
        throw new Error('Failed to fetch file for download');
      }
      
      const blob = await fileResponse.blob();
      
      // Extract filename from URL or use a default
      const url = new URL(response.data.download_url);
      const pathParts = url.pathname.split('/');
      const filename = pathParts[pathParts.length - 1] || 'document.pdf';
      
      // Create blob URL and trigger download
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up the blob URL
      setTimeout(() => {
        URL.revokeObjectURL(blobUrl);
      }, 1000);
    }
    
    return response.data;
  } catch (error) {
    console.error("❌ Error downloading document:", error);
    throw error;
  }
};

/**
 * Generate monthly report
 * @param {number} month - Month number (1-12)
 * @param {number} year - Year
 * @param {string} preparerName - Preparer name (not used in Django API)
 * @param {string} instructorId - Instructor ID (not used in Django API)
 * @returns {Promise} - Promise with report data
 */
export const generateMonthlyReport = async (month, year, preparerName, instructorId) => {
  try {
    console.log('📝 Generating monthly report:', { month, year, preparerName, instructorId });
    const response = await axios.post("/instructor/generate-report", {
      month: parseInt(month, 10),
      year: parseInt(year, 10),
    }, {
      responseType: 'json', // Explicitly request JSON response
    });
    console.log('✅ Monthly report generated:', response.data);
    
    // Don't automatically open - let the caller decide what to do
    // User should go to Documents page to view the generated report
    
    return response.data;
  } catch (error) {
    console.error("❌ Error generating monthly report:", error);
    console.error("Error response:", error.response?.data);
    throw error;
  }
};

/**
 * Generate DTS-14 + Road Test reports for a student
 * @param {string} studentId - Student ID
 * @param {string} score - Final score (good, fair, needs_improvement)
 * @param {boolean} sendEmail - Whether to email the student
 * @returns {Promise} - Promise with report data
 */
export const generateDTSReport = async (studentId, score, sendEmail = false) => {
  try {
    console.log('📝 Generating DTS-14 + Road Test report:', { studentId, score, sendEmail });
    const response = await axios.get(
      `/students/${studentId}/generate-report/${score}/${sendEmail}`,
      {
        responseType: 'json', // Explicitly request JSON response
      }
    );
    console.log('✅ DTS-14 + Road Test report generated:', response.data);
    
    // Don't automatically open - let the caller decide what to do
    // User should go to Documents page to view the generated report
    
    return response.data;
  } catch (error) {
    console.error("❌ Error generating DTS-14 + Road Test report:", error);
    throw error;
  }
};

/**
 * Generate one-on-one report for a student
 * @param {string} studentId - Student ID
 * @param {string} fromDate - Start date (optional)
 * @param {string} toDate - End date (optional)
 * @param {boolean} shouldEmailStudent - Whether to email the student
 * @returns {Promise} - Promise with report data
 */
export const generateOneOnOneReport = async (
  studentId,
  fromDate,
  toDate,
  shouldEmailStudent = false
) => {
  try {
    const params = {};
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;
    if (shouldEmailStudent) params.shouldEmailStudent = shouldEmailStudent;

    console.log('📝 Generating one-on-one report:', { studentId, params });
    const response = await axios.get(
      `/generate-one-on-one-report/${studentId}`,
      { 
        params,
        responseType: 'json', // Explicitly request JSON response
      }
    );
    
    console.log('✅ One-on-one report generated:', response.data);
    
    // Don't automatically open - let the caller decide what to do
    // User should go to Documents page to view the generated report
    
    return response.data;
  } catch (error) {
    console.error("❌ Error generating One-on-One report:", error);
    throw error;
  }
};

/**
 * Fetch document download URL
 * @param {string} documentId - Document ID
 * @returns {Promise} - Promise with download URL
 */
export function fetchDocumentUrl(documentId) {
  console.log('📥 Fetching document URL:', documentId);
  return axios
    .get(`/instructor/documents/${documentId}/download`)
    .then((response) => {
      console.log('✅ Document URL fetched:', response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Error fetching document URL:", error);
      throw error;
    });
}

/**
 * Fetch dual document URLs
 * @param {string} documentId1 - First document ID
 * @param {string} documentId2 - Second document ID
 * @returns {Promise} - Promise with both download URLs
 */
export function fetchDualDocumentUrls(documentId1, documentId2) {
  console.log('📥 Fetching dual document URLs:', documentId1, documentId2);
  return axios
    .get(`/instructor/documents/${documentId1}/${documentId2}/dual-urls`)
    .then((response) => {
      console.log('✅ Dual document URLs fetched:', response.data);
      return {
        url1: response.data.document1_url,
        url2: response.data.document2_url,
      };
    })
    .catch((error) => {
      console.error("❌ Error fetching dual document URLs:", error);
      throw error;
    });
}

/**
 * Upload a document for a student
 * @param {string} studentId - Student ID
 * @param {string} docType - Document type (Permit, License, Insurance, Registration, Other)
 * @param {File} file - File to upload
 * @returns {Promise} - Promise with upload result
 */
export const uploadDocument = async (studentId, docType, file) => {
  try {
    console.log('📤 Uploading document:', { studentId, docType, fileName: file.name });
    
    // Step 1: Request presigned upload URL
    const presignedResponse = await axios.post("/instructor/documents/presigned-upload", {
      student_id: studentId,
      doc_type: docType,
      file_name: file.name,
      content_type: file.type || "application/pdf",
    });
    
    console.log('✅ Presigned URL received:', presignedResponse.data);
    
    const { upload_url, id } = presignedResponse.data;
    
    // Step 2: Upload file directly to S3 using presigned URL
    await axios.put(upload_url, file, {
      headers: {
        'Content-Type': file.type || "application/pdf",
      },
      // Don't send auth headers to S3
      transformRequest: [(data, headers) => {
        delete headers.Authorization;
        return data;
      }],
    });
    
    console.log('✅ Document uploaded successfully');
    
    return { id, message: "Document uploaded successfully" };
  } catch (error) {
    console.error("❌ Error uploading document:", error);
    console.error("Error response:", error.response?.data);
    throw error;
  }
};
