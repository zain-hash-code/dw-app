import axios from "@/utils/axios";

export function fetchPackages(params) {
  return axios
    .get("/admin/packages", { params })
    .then((response) => {
      // Handle paginated response - extract results array
      return response.data.results || response.data;
    })
    .catch((error) => {
      throw error;
    });
}

export function deletePackage(packageId) {
  return axios
    .delete(`/admin/packages/${packageId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function createPackage(packageData) {
  return axios
    .post("/admin/packages", packageData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchPackage(id) {
  return axios
    .get(`/admin/packages/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updatePackage(id, packageData) {
  return axios
    .put(`/admin/packages/${id}`, packageData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
