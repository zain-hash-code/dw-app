import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export const fetchStudentDocuments = async () => {
  try {
    const response = await axios.get("/api/instructor/documents");
    return response.data;
  } catch (error) {
    console.error("Error fetching student documents:", error);
    throw error;
  }
};

export const downloadStudentDocument = async (filePath) => {
  try {
    const response = await axios.get("/api/instructor/documents/download", {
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
      `/api/instructor/generate-report?month=${month}&year=${year}&preparerName=${preparerName}`,
      {
        responseType: "blob",
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error generating monthly report:", error);
    throw error;
  }
};

export const generateOneOnOneReport = async (
  studentId,
  fromDate,
  toDate,
  shouldEmailStudent
) => {
  try {
    const params = {};
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;
    if (shouldEmailStudent) params.shouldEmailStudent = shouldEmailStudent;

    const response = await axios.get(
      `/api/generate-one-on-one-report/${studentId}`,
      {
        params,
        responseType: "blob",
      }
    );
    const contentType = response.headers["content-type"];
    if (contentType && contentType.includes("application/json")) {
      const text = await response.data.text();
      const jsonResponse = JSON.parse(text);
      console.log("jsoibn", jsonResponse);
      if (jsonResponse.message === "No sessions found for the student") {
        return { error: -1, message: jsonResponse.message };
      }
    }

    return response.data;
  } catch (error) {
    console.error("Error generating One-on-One report:", error);
    throw error;
  }
};

export function fetchDocumentUrl(documentId) {
  return axios
    .get(`/api/instructor/documents/${documentId}/url`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchDualDocumentUrls(documentId1, documentId2) {
  return axios
    .get(`/api/instructor/dual-documents/${documentId1}/${documentId2}/urls`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
