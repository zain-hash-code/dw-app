import axios from "@/utils/axios";

export function fetchProfile() {
  return axios
    .get("/api/admin/profile")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updateProfile(profileData) {
  return axios
    .put("/api/admin/profile", profileData)
    .then((response) => response.data)
    .catch((error) => {
      throw error.response ? error.response : error;
    });
}
