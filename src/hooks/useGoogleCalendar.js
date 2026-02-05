/**
 * @fileoverview Custom React hook for Google Calendar integration.
 * 
 * This hook provides a comprehensive interface for interacting with Google Calendar API,
 * including authentication, calendar management, and event operations. It handles loading
 * states and error management for all operations, making it easy to integrate Google Calendar
 * functionality into React components.
 * 
 * @module hooks/useGoogleCalendar
 */

import { useState, useCallback } from "react";
import {
  connectToGoogle,
  disconnectGoogle,
  getGoogleTokenStatus,
  listCalendars,
  updateCalendar,
  deleteCalendar,
  unsubscribeFromCalendar,
  listEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} from "@/services/admin/googleService";

/**
 * Custom hook for managing Google Calendar operations.
 * Provides methods for authentication, calendar management, and event CRUD operations.
 * All async operations automatically manage loading and error states.
 * 
 * @returns {Object} Google Calendar API interface
 * @returns {boolean} returns.loading - True when any operation is in progress
 * @returns {Error|null} returns.error - Error object from the last failed operation, or null
 * @returns {Function} returns.connectToGoogle - Function to initiate Google OAuth connection
 * @returns {Function} returns.disconnectGoogleAccount - Disconnects Google account and revokes tokens
 * @returns {Function} returns.checkTokenStatus - Checks if Google OAuth token is valid
 * @returns {Function} returns.fetchCalendars - Retrieves list of user's calendars
 * @returns {Function} returns.fetchEvents - Retrieves events from a specific calendar
 * @returns {Function} returns.addEvent - Creates a new event in a calendar
 * @returns {Function} returns.editEvent - Updates an existing event
 * @returns {Function} returns.removeEvent - Deletes an event from a calendar
 * @returns {Function} returns.editCalendar - Updates calendar metadata
 * @returns {Function} returns.removeCalendar - Deletes a calendar
 * @returns {Function} returns.unsubscribeCalendar - Unsubscribes from a shared calendar
 * 
 * @example
 * const {
 *   loading,
 *   error,
 *   fetchCalendars,
 *   addEvent
 * } = useGoogleCalendar();
 * 
 * // Fetch calendars
 * const calendars = await fetchCalendars();
 * 
 * // Create an event
 * const newEvent = await addEvent('primary', {
 *   summary: 'Meeting',
 *   start: { dateTime: '2024-01-15T10:00:00' },
 *   end: { dateTime: '2024-01-15T11:00:00' }
 * });
 */
export function useGoogleCalendar() {
  /** @type {[boolean, Function]} Loading state for async operations */
  const [loading, setLoading] = useState(false);
  
  /** @type {[Error|null, Function]} Error state for failed operations */
  const [error, setError] = useState(null);

  /**
   * Checks the status of the Google OAuth token.
   * Verifies if the user is authenticated and the token is valid.
   * 
   * @async
   * @returns {Promise<Object>} Token status information
   * @throws {Error} If token check fails
   */
  const checkTokenStatus = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      return await getGoogleTokenStatus();
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Fetches all calendars accessible to the authenticated user.
   * Includes owned calendars and subscribed calendars.
   * 
   * @async
   * @returns {Promise<Array<Object>>} Array of calendar objects
   * @throws {Error} If fetching calendars fails
   */
  const fetchCalendars = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      return await listCalendars();
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Fetches events from a specific calendar.
   * 
   * @async
   * @param {string} calendarId - ID of the calendar to fetch events from
   * @param {Object} [params={}] - Optional query parameters
   * @param {string} [params.timeMin] - Lower bound for event start time (RFC3339 timestamp)
   * @param {string} [params.timeMax] - Upper bound for event start time (RFC3339 timestamp)
   * @param {number} [params.maxResults] - Maximum number of events to return
   * @param {string} [params.orderBy] - Order of events ('startTime' or 'updated')
   * @returns {Promise<Array<Object>>} Array of event objects
   * @throws {Error} If fetching events fails
   */
  const fetchEvents = useCallback(async (calendarId, params = {}) => {
    try {
      setLoading(true);
      setError(null);
      return await listEvents(calendarId, params);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Creates a new event in the specified calendar.
   * 
   * @async
   * @param {string} calendarId - ID of the calendar to add the event to
   * @param {Object} data - Event data
   * @param {string} data.summary - Event title
   * @param {Object} data.start - Event start time
   * @param {string} data.start.dateTime - Start date-time in RFC3339 format
   * @param {Object} data.end - Event end time
   * @param {string} data.end.dateTime - End date-time in RFC3339 format
   * @param {string} [data.description] - Event description
   * @param {string} [data.location] - Event location
   * @returns {Promise<Object>} Created event object
   * @throws {Error} If event creation fails
   */
  const addEvent = useCallback(async (calendarId, data) => {
    try {
      setLoading(true);
      setError(null);
      return await createEvent(calendarId, data);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Updates an existing event in the specified calendar.
   * 
   * @async
   * @param {string} calendarId - ID of the calendar containing the event
   * @param {string} eventId - ID of the event to update
   * @param {Object} data - Updated event data (same structure as addEvent)
   * @returns {Promise<Object>} Updated event object
   * @throws {Error} If event update fails
   */
  const editEvent = useCallback(async (calendarId, eventId, data) => {
    try {
      setLoading(true);
      setError(null);
      return await updateEvent(calendarId, eventId, data);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Deletes an event from the specified calendar.
   * 
   * @async
   * @param {string} calendarId - ID of the calendar containing the event
   * @param {string} eventId - ID of the event to delete
   * @returns {Promise<void>}
   * @throws {Error} If event deletion fails
   */
  const removeEvent = useCallback(async (calendarId, eventId) => {
    try {
      setLoading(true);
      setError(null);
      return await deleteEvent(calendarId, eventId);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Updates calendar metadata (e.g., name, description, color).
   * 
   * @async
   * @param {string} calendarId - ID of the calendar to update
   * @param {Object} data - Updated calendar data
   * @param {string} [data.summary] - Calendar name
   * @param {string} [data.description] - Calendar description
   * @param {string} [data.backgroundColor] - Calendar background color
   * @returns {Promise<Object>} Updated calendar object
   * @throws {Error} If calendar update fails
   */
  const editCalendar = useCallback(async (calendarId, data) => {
    try {
      setLoading(true);
      setError(null);
      return await updateCalendar(calendarId, data);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Permanently deletes a calendar owned by the user.
   * This action cannot be undone.
   * 
   * @async
   * @param {string} calendarId - ID of the calendar to delete
   * @returns {Promise<void>}
   * @throws {Error} If calendar deletion fails
   */
  const removeCalendar = useCallback(async (calendarId) => {
    try {
      setLoading(true);
      setError(null);
      return await deleteCalendar(calendarId);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Unsubscribes from a shared calendar.
   * Removes the calendar from the user's calendar list without deleting it.
   * 
   * @async
   * @param {string} calendarId - ID of the calendar to unsubscribe from
   * @returns {Promise<void>}
   * @throws {Error} If unsubscribe operation fails
   */
  const unsubscribeCalendar = useCallback(async (calendarId) => {
    try {
      setLoading(true);
      setError(null);
      return await unsubscribeFromCalendar(calendarId);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Disconnects the Google account and revokes OAuth tokens.
   * Clears all Google Calendar access for the current user.
   * 
   * @async
   * @returns {Promise<void>}
   * @throws {Error} If disconnect operation fails
   */
  const disconnectGoogleAccount = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      return await disconnectGoogle();
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    connectToGoogle,
    disconnectGoogleAccount,
    checkTokenStatus,
    fetchCalendars,
    fetchEvents,
    addEvent,
    editEvent,
    removeEvent,
    editCalendar,
    removeCalendar,
    unsubscribeCalendar,
  };
}
