import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export const fetchStudentDocuments = async (params = {}) => {
  try {
    const response = await axios.get("/admin/documents", { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching student documents:", error);
    throw error;
  }
};

export const downloadStudentDocument = async (documentId) => {
  try {
    // Get the document download URL and metadata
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
      const urlParts = downloadUrl.split('/');
      const filename = urlParts[urlParts.length - 1] || 'document';
      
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

export const generateMonthlyReport = async (month, year, preparerName, selectedInstructor = null) => {
  try {
    const params = new URLSearchParams({
      month,
      year,
      preparerName
    });
    
    if (selectedInstructor) {
      params.append('instructor', selectedInstructor);
    }
    
    const response = await axios.get(
      `/admin/generate-report?${params.toString()}`,
      {
        responseType: "blob",
      }
    );

    // Check if the response is a blob or an error
    // if (response.headers["content-type"] === "application/pdf") {
      return response.data; // Return the blob data if it's a PDF
    // } else {
      // throw new Error("Unexpected response type");
    // }
  } catch (error) {
    console.error("Error generating monthly report:", error);
    throw error;
  }
};

export function fetchDocumentUrl(documentId) {
  return axios
    .get(`/admin/documents/${documentId}/download`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export const purgeDocuments = async (from, to) => {
  return axios.delete(`/api/admin/purge-documents`, { data: { from, to } })
    .then(response => response.data)
    .catch(error => {
      throw error;
    });
};

export const deleteStudentDocument = async (documentId) => {
  return axios.delete(`/api/admin/documents/${documentId}`)
    .then(response => response.data)
    .catch(error => {
      throw error;
    });
};
