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

export function useGoogleCalendar() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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
