import axios from "@/utils/axios";

export function connectToGoogle() {
  window.location.href = `${
    import.meta.env.VITE_BACKEND_URL
  }/auth/google/redirect`;
}

export function disconnectGoogle() {
  return axios
    .post("/api/admin/google/disconnect")
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("Failed to disconnect Google account");
    });
}

export function getGoogleTokenStatus() {
  return axios
    .get("/api/admin/google/token-status")
    .then((r) => r.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("Token check failed");
    });
}

export function listCalendars() {
  return axios
    .get("/api/admin/google/calendars")
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("Failed to fetch calendars");
    });
}

// NEW: Update a calendar
export function updateCalendar(calendarId, data) {
  return axios
    .patch(`/api/admin/google/calendars/${calendarId}`, data)
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("Failed to update calendar");
    });
}

// NEW: Delete a calendar
export function deleteCalendar(calendarId) {
  return axios
    .delete(`/api/admin/google/calendars/${calendarId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("Failed to delete calendar");
    });
}

// NEW: Unsubscribe from a calendar
export function unsubscribeFromCalendar(calendarId) {
  return axios
    .delete(`/api/admin/google/calendars/${calendarId}/unsubscribe`)
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("Failed to unsubscribe from calendar");
    });
}

// NEW: Export calendar to ICS format
export function exportCalendarIcs(calendarId, params = {}) {
  const query = new URLSearchParams(params).toString();
  const url = `/api/admin/google/calendars/${encodeURIComponent(
    calendarId
  )}/export.ics${query ? `?${query}` : ""}`;

  // Force browser download by creating an <a> link
  const absolute = `${import.meta.env.VITE_BACKEND_URL}${
    url.startsWith("/") ? "" : "/"
  }${url}`;
  const link = document.createElement("a");
  link.href = absolute;
  link.download = ""; // filename comes from Content-Disposition
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function listEvents(calendarId, params = {}) {
  return axios
    .get(`/api/admin/google/calendars/${calendarId}/events`, { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("Failed to fetch events");
    });
}

export function createEvent(calendarId, data) {
  return axios
    .post(`/api/admin/google/calendars/${calendarId}/events`, data)
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("Failed to create event");
    });
}

export function updateEvent(calendarId, eventId, data) {
  return axios
    .patch(`/api/admin/google/calendars/${calendarId}/events/${eventId}`, data)
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("Failed to update event");
    });
}

export function deleteEvent(calendarId, eventId) {
  return axios
    .delete(`/api/admin/google/calendars/${calendarId}/events/${eventId}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("Failed to delete event");
    });
}

// NEW: Create a new calendar
export function createCalendar(data) {
  return axios
    .post("/api/admin/google/calendars", data)
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("Failed to create calendar");
    });
}

// Student APIs for calendar functionality
export function fetchStudentsForCalendar(params = {}) {
  return axios
    .get("/api/admin/students/calendar", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("Failed to fetch students for calendar");
    });
}

export function fetchInstructorStudentsForCalendar(params = {}) {
  return axios
    .get("/api/instructor/students/calendar", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("Failed to fetch instructor students for calendar");
    });
}

// Instructor APIs for calendar functionality
export function fetchInstructorsForCalendar(params = {}) {
  return axios
    .get("/api/admin/instructors/calendar", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("Failed to fetch instructors for calendar");
    });
}

// Public APIs for viewing instructor calendars
export function getPublicUserCalendar(userId) {
  return axios
    .get(`/api/public/users/${userId}/calendar`)
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("Failed to fetch user calendar");
    });
}

export function getPublicUserCalendarEvents(userId, params = {}) {
  return axios
    .get(`/api/public/users/${userId}/calendar/events`, { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error.response
        ? error.response.data
        : new Error("Failed to fetch user calendar events");
    });
}
