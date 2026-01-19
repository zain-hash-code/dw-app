import axios from "@/utils/axios";

export function fetchPackages(params) {
  return axios
    .get("/instructor/packages", { params })
    .then((response) => {
      // Handle paginated response - extract results array
      return response.data.results || response.data;
    })
    .catch((error) => {
      throw error;
    });
}
