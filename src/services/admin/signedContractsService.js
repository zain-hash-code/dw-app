import axios from "@/utils/axios";

export function fetchSignedContracts() {
  return axios
    .get("/api/admin/signed-contracts")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export async function downloadContract(id) {
  try {
    const response = await axios.get(`/api/admin/signed-contracts/${id}/download`);
    return response.data;
  } catch (error) {
    console.error('Error downloading contract:', error);
    throw error;
  }
}

export async function deleteContract(id) {
  try {
    const response = await axios.delete(`/api/admin/signed-contracts/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting contract:', error);
    throw error;
  }
}