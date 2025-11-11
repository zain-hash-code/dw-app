import axios from "@/utils/axios";

export function fetchSignedContracts() {
  return axios
    .get("/api/instructor/signed-contracts")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export async function downloadContract(id) {
  try {
    const response = await axios.get(`/api/instructor/students/${id}/download-contract`);
    return response.data;
  } catch (error) {
    console.error('Error downloading contract:', error);
    throw error;
  }
}

