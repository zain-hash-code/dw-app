import axios from "@/utils/axios";

export function fetchProfile() {
  return axios
    .get("/instructor/profile")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updateProfile(profileData) {
  return axios
    .put("/instructor/profile", profileData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
