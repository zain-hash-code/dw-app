import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export async function fetchRescheduleSubmissions() {
  try {
    const response = await axios.get("/api/admin/reschedule-submissions");
    return response.data;
  } catch (error) {
    console.error("Error fetching reschedule submissions:", error);
    throw error;
  }
}

export async function deleteRescheduleSubmission(id) {
  try {
    const response = await axios.delete(`/api/admin/reschedule-submissions/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting reschedule submission:", error);
    throw error;
  }
}
