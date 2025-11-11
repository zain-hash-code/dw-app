import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

/**
 * Fetch student documents list
 * @returns {Promise} Student documents list
 */
export const fetchStudentDocuments = async () => {
  try {
    const response = await axios.get("/api/v0/admin/documents");
    return response.data;
  } catch (error) {
    console.error("Error fetching student documents:", error);
    throw error;
  }
};

/**
 * Download a student document
 * @param {string} filePath - File path to download
 * @returns {Promise} Download response
 */
export const downloadStudentDocument = async (filePath) => {
  try {
    const response = await axios.get("/api/v0/admin/documents/download", {
      params: { path: filePath },
      responseType: "blob", // Important for file download
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filePath.split("/").pop());
    document.body.appendChild(link);
    link.click();
  } catch (error) {
    console.error("Error downloading document:", error);
    throw error;
  }
};

export const generateMonthlyReport = async (month, year, preparerName) => {
  try {
    const response = await axios.get(
      `/api/admin/generate-report?month=${month}&year=${year}&preparerName=${preparerName}`,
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
    .get(`/api/admin/documents/${documentId}/url`)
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
