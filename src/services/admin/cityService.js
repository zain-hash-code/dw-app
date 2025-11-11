import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export function fetchCities() {
  return axios
    .get("/api/admin/cities")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchCity(id) {
  return axios
    .get(`/api/admin/cities/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function createCity(cityData) {
  return axios
    .post("/api/admin/cities", cityData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updateCity(id, cityData) {
  return axios
    .put(`/api/admin/cities/${id}`, cityData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function deleteCity(id) {
  return axios
    .delete(`/api/admin/cities/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
