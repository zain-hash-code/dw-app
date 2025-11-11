import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export function generatePDFReport(studentId, score, shouldEmailStudent) {
  const params = {}
  if(shouldEmailStudent) params.shouldEmailStudent = shouldEmailStudent
  return axios
    .get(
      `/api/students/${studentId}/generate-report/${score}/${shouldEmailStudent}`,
      {
        params,
        responseType: "blob",
      }
    )
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function generateFinalRoadTestPDF(studentId) {
  return axios
    .get(`/api/students/${studentId}/generate-final-road-test-pdf`, {
      responseType: "blob",
    })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}


export function generateMonthlyReport(studentId) {
  return axios
    .get(`/api/admin/generate-report`, {
      responseType: "blob",
    })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
