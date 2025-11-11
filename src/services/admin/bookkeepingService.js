import axios from "@/utils/axios"; // Ensure correct path to your axiosInstance

export function fetchRevenues(params) {
  return axios
    .get("/api/admin/revenues", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function deleteRevenue(revenueId) {
  return axios
    .delete(`/api/admin/revenues/${revenueId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function createRevenue(revenueData) {
  return axios
    .post("/api/admin/revenues", revenueData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchRevenue(id) {
  return axios
    .get(`/api/admin/revenues/${id}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updateRevenue(id, revenueData) {
  return axios
    .put(`/api/admin/revenues/${id}`, revenueData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchAllPayments() {
  return axios
    .get("/api/admin/payments")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function createPayment(paymentData) {
  return axios
    .post("/api/admin/payments/save", paymentData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function updatePaymentById(paymentId, paymentData) {
  return axios
    .put(`/api/admin/payments/update/${paymentId}`, paymentData)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export const deletePaymentById = async (paymentId) => {
  await axios.delete(`/api/admin/payments/delete/${paymentId}`);
};

export function fetchOverviewData() {
  return axios
    .get("/api/admin/bookkeeping/overview")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchCardChartData() {
  return axios
    .get("/api/admin/bookkeeping/summary")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function fetchRevenueComparison() {
  return axios
    .get("/api/admin/bookkeeping/revenue-comparison")
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

export function generateReport(startDate, endDate) {
  return axios
    .post("/api/admin/revenue/report", { start_date: startDate, end_date: endDate }, {
      responseType: 'blob', // Important: This tells axios to expect binary data
    })
    .then((response) => {
      // Create a Blob from the PDF Stream
      const file = new Blob([response.data], { type: 'application/pdf' });
      // Create a link element, hide it, direct it towards the blob, and then trigger a click
      const fileURL = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = fileURL;
      link.download = 'income_loss_report.pdf';
      link.click();
      // Clean up by revoking the object URL
      URL.revokeObjectURL(fileURL);
    })
    .catch((error) => {
      throw error;
    });
}