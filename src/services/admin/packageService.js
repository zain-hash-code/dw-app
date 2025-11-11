import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export function fetchPackages(params) {
  return axios
    .get("/api/admin/packages", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function deletePackage(packageId) {
  return axios
    .delete(`/api/admin/packages/${packageId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}


export function enablePackage(packageId) {
  return axios
    .post(`/api/admin/packages/${packageId}/activate`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function createPackage(packageData) {
  return axios
    .post("/api/admin/packages", packageData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchPackage(id) {
  return axios
    .get(`/api/admin/packages/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updatePackage(id, packageData) {
  return axios
    .put(`/api/admin/packages/${id}`, packageData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchInstructorStats(instructor_id,query){
  return axios
    .get(`/api/admin//${instructor_id}/students?search=${query}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
