/* eslint-disable no-useless-catch */

const baseUrl = import.meta.env.VITE_BACKEND_URL;

async function apiCall(endpoint, method = "GET", data = null, headers = {}) {
  const config = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  };

  if (data) {
    config.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${baseUrl}${endpoint}`, config);
    const json = await response.json();
    if (!response.ok) {
      throw new Error(json.message || "Something went wrong");
    }
    return json;
  } catch (err) {
    throw err; // This will be caught by the calling function
  }
}

export default apiCall;
