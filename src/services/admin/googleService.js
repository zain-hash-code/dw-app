/**
 * Admin Google Calendar Service
 * 
 * Comprehensive service for managing Google Calendar integration.
 * Handles OAuth authentication, calendar management, event CRUD operations,
 * and calendar data retrieval for students and instructors.
 * 
 * Features:
 * - Google OAuth connection/disconnection
 * - Calendar listing, creation, updating, and deletion
 * - Event management (create, read, update, delete)
 * - Calendar export to ICS format
 * - Public calendar viewing
 * - Student and instructor calendar data fetching
 */

import axios from "@/utils/axios";

/**
 * Initiate Google OAuth connection flow
 * 
 * Redirects the browser to Google's OAuth consent screen to authorize
 * calendar access for the application.
 * 
 * @returns {void} Redirects the browser
 */
export function connectToGoogle() {
  window.location.href = `${
    import.meta.env.VITE_BACKEND_URL
  }/auth/google/redirect`;
}

/**
 * Disconnect Google account from the application
 * 
 * Revokes the OAuth token and removes Google Calendar integration.
 * 
 * @returns {Promise<Object>} Disconnection confirmation
 * @throws {Error} If the disconnection fails
 */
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

/**
 * Check Google OAuth token status
 * 
 * Verifies if the current Google OAuth token is valid and active.
 * 
 * @returns {Promise<Object>} Token status information
 * @throws {Error} If the status check fails
 */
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

/**
 * List all accessible Google Calendars
 * 
 * Retrieves all calendars the authenticated user has access to.
 * 
 * @returns {Promise<Array>} Array of calendar objects
 * @throws {Error} If the fetch operation fails
 */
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

/**
 * Update a Google Calendar's properties
 * 
 * @param {string} calendarId - The calendar ID to update
 * @param {Object} data - Updated calendar properties
 * @param {string} data.summary - Calendar name
 * @param {string} data.description - Calendar description
 * @returns {Promise<Object>} Updated calendar data
 * @throws {Error} If the update fails
 */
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

/**
 * Delete a Google Calendar
 * 
 * Permanently deletes a calendar and all its events.
 * Use with caution as this operation cannot be undone.
 * 
 * @param {string} calendarId - The calendar ID to delete
 * @returns {Promise<Object>} Deletion confirmation
 * @throws {Error} If the deletion fails
 */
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

/**
 * Unsubscribe from a shared Google Calendar
 * 
 * Removes a calendar from the user's calendar list without deleting it.
 * 
 * @param {string} calendarId - The calendar ID to unsubscribe from
 * @returns {Promise<Object>} Unsubscribe confirmation
 * @throws {Error} If the unsubscribe operation fails
 */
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

/**
 * Export a calendar to ICS format
 * 
 * Downloads the calendar as an ICS file that can be imported into
 * other calendar applications.
 * 
 * @param {string} calendarId - The calendar ID to export
 * @param {Object} params - Optional query parameters (date range, etc.)
 * @returns {void} Triggers browser download
 */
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

/**
 * List events in a specific calendar
 * 
 * @param {string} calendarId - The calendar ID
 * @param {Object} params - Query parameters (timeMin, timeMax, etc.)
 * @returns {Promise<Array>} Array of event objects
 * @throws {Error} If the fetch operation fails
 */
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

/**
 * Create a new event in a calendar
 * 
 * @param {string} calendarId - The calendar ID
 * @param {Object} data - Event data
 * @param {string} data.summary - Event title
 * @param {string} data.description - Event description
 * @param {Object} data.start - Start time object
 * @param {Object} data.end - End time object
 * @returns {Promise<Object>} Created event data
 * @throws {Error} If the creation fails
 */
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

/**
 * Update an existing calendar event
 * 
 * @param {string} calendarId - The calendar ID
 * @param {string} eventId - The event ID to update
 * @param {Object} data - Updated event data
 * @returns {Promise<Object>} Updated event data
 * @throws {Error} If the update fails
 */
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

/**
 * Delete a calendar event
 * 
 * @param {string} calendarId - The calendar ID
 * @param {string} eventId - The event ID to delete
 * @returns {Promise<Object>} Deletion confirmation
 * @throws {Error} If the deletion fails
 */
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

/**
 * Create a new Google Calendar
 * 
 * @param {Object} data - Calendar data
 * @param {string} data.summary - Calendar name
 * @param {string} data.description - Calendar description
 * @param {string} data.timeZone - Calendar timezone
 * @returns {Promise<Object>} Created calendar data
 * @throws {Error} If the creation fails
 */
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

/**
 * Fetch students with calendar-relevant data (admin view)
 * 
 * Retrieves student information formatted for calendar display.
 * 
 * @param {Object} params - Query parameters
 * @returns {Promise<Array>} Array of student objects with calendar data
 * @throws {Error} If the fetch operation fails
 */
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

/**
 * Fetch instructor's students with calendar data (instructor view)
 * 
 * @param {Object} params - Query parameters
 * @returns {Promise<Array>} Array of student objects with calendar data
 * @throws {Error} If the fetch operation fails
 */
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

/**
 * Fetch instructors with calendar-relevant data
 * 
 * @param {Object} params - Query parameters
 * @returns {Promise<Array>} Array of instructor objects with calendar data
 * @throws {Error} If the fetch operation fails
 */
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

/**
 * Get public calendar for a specific user (instructor)
 * 
 * Retrieves publicly accessible calendar information for an instructor.
 * No authentication required.
 * 
 * @param {string|number} userId - The user/instructor ID
 * @returns {Promise<Object>} Public calendar data
 * @throws {Error} If the fetch operation fails
 */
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

/**
 * Get public calendar events for a specific user
 * 
 * Retrieves publicly accessible events from an instructor's calendar.
 * No authentication required.
 * 
 * @param {string|number} userId - The user/instructor ID
 * @param {Object} params - Query parameters (date range, etc.)
 * @returns {Promise<Array>} Array of public event objects
 * @throws {Error} If the fetch operation fails
 */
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
