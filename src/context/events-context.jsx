/**
 * @fileoverview React Context for managing calendar events and modal states.
 * 
 * This module provides a centralized state management solution for calendar events
 * and related UI modals. It includes functionality for adding, deleting, and viewing
 * events, as well as managing the open/closed state of various event-related dialogs.
 * 
 * @module context/events-context
 */

import { initialEvents } from "@/utils/data";
import React, { createContext, useContext, useState } from "react";

/**
 * Context object for events state and operations.
 * @type {React.Context<Object|undefined>}
 */
const EventsContext = createContext(undefined);

/**
 * Custom hook to access the events context.
 * Must be used within an EventsProvider component.
 * 
 * @returns {Object} Events context value
 * @returns {Array<Object>} returns.events - Array of calendar events
 * @returns {Function} returns.setEvents - Function to set all events
 * @returns {Function} returns.addEvent - Function to add a new event
 * @returns {Function} returns.deleteEvent - Function to delete an event by ID
 * @returns {boolean} returns.eventViewOpen - Whether event view modal is open
 * @returns {Function} returns.setEventViewOpen - Function to toggle event view modal
 * @returns {boolean} returns.eventAddOpen - Whether event add modal is open
 * @returns {Function} returns.setEventAddOpen - Function to toggle event add modal
 * @returns {boolean} returns.eventEditOpen - Whether event edit modal is open
 * @returns {Function} returns.setEventEditOpen - Function to toggle event edit modal
 * @returns {boolean} returns.eventDeleteOpen - Whether event delete modal is open
 * @returns {Function} returns.setEventDeleteOpen - Function to toggle event delete modal
 * @returns {boolean} returns.availabilityCheckerEventAddOpen - Whether availability checker modal is open
 * @returns {Function} returns.setAvailabilityCheckerEventAddOpen - Function to toggle availability checker modal
 * 
 * @throws {Error} If used outside of EventsProvider
 * 
 * @example
 * const { events, addEvent, eventAddOpen, setEventAddOpen } = useEvents();
 */
export const useEvents = () => {
  const context = useContext(EventsContext);
  if (!context) {
    throw new Error("useEvents must be used within an EventsProvider");
  }
  return context;
};

/**
 * Provider component that wraps the application to provide events context.
 * Manages state for calendar events and all event-related modal dialogs.
 * 
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components that will have access to the context
 * @returns {React.ReactElement} Provider component wrapping children
 * 
 * @example
 * <EventsProvider>
 *   <CalendarComponent />
 * </EventsProvider>
 */
export const EventsProvider = ({ children }) => {
  /**
   * Array of calendar events with normalized structure.
   * Each event includes id, title, start, end, color, and description.
   * @type {[Array<Object>, Function]}
   */
  const [events, setEvents] = useState(
    initialEvents.map((event) => ({
      ...event,
      id: String(event.id), // Ensure ID is a string for consistency
      color: event.backgroundColor, // Map backgroundColor to color for FullCalendar
    }))
  );

  /** @type {[boolean, Function]} Controls visibility of event view modal */
  const [eventViewOpen, setEventViewOpen] = useState(false);
  
  /** @type {[boolean, Function]} Controls visibility of event add modal */
  const [eventAddOpen, setEventAddOpen] = useState(false);
  
  /** @type {[boolean, Function]} Controls visibility of event edit modal */
  const [eventEditOpen, setEventEditOpen] = useState(false);
  
  /** @type {[boolean, Function]} Controls visibility of event delete confirmation modal */
  const [eventDeleteOpen, setEventDeleteOpen] = useState(false);
  
  /** @type {[boolean, Function]} Controls visibility of availability checker event add modal */
  const [availabilityCheckerEventAddOpen, setAvailabilityCheckerEventAddOpen] =
    useState(false);

  /**
   * Adds a new event to the events array.
   * 
   * @param {Object} event - Event object to add
   * @param {string} event.id - Unique event identifier
   * @param {string} event.title - Event title
   * @param {Date} event.start - Event start date/time
   * @param {Date} event.end - Event end date/time
   * @param {string} [event.color] - Event color
   * @param {string} [event.description] - Event description
   */
  const addEvent = (event) => {
    setEvents((prevEvents) => [...prevEvents, event]);
  };

  /**
   * Deletes an event from the events array by ID.
   * Compares IDs as numbers to handle both string and number ID formats.
   * 
   * @param {string|number} id - ID of the event to delete
   */
  const deleteEvent = (id) => {
    setEvents((prevEvents) =>
      prevEvents.filter((event) => Number(event.id) !== Number(id))
    );
  };

  return (
    <EventsContext.Provider
      value={{
        events,
        setEvents,
        addEvent,
        deleteEvent,
        eventViewOpen,
        setEventViewOpen,
        eventAddOpen,
        setEventAddOpen,
        eventEditOpen,
        setEventEditOpen,
        eventDeleteOpen,
        setEventDeleteOpen,
        availabilityCheckerEventAddOpen,
        setAvailabilityCheckerEventAddOpen,
      }}
    >
      {children}
    </EventsContext.Provider>
  );
};
