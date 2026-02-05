/**
 * @fileoverview Calendar utility functions for FullCalendar integration.
 * 
 * This module provides helper functions for interacting with the FullCalendar API,
 * including navigation controls (prev/next/today), date manipulation, and view management.
 * All functions operate on a FullCalendar ref object to control the calendar instance.
 * 
 * @module utils/calendar-utils
 */

"use client";

/**
 * Generates an array of day objects for a given month.
 * Used to populate day selection dropdowns in calendar controls.
 * 
 * @param {number} daysInMonth - Number of days in the month (28-31)
 * @returns {Array<{value: string, label: string}>} Array of day objects with value and label properties
 * 
 * @example
 * const days = generateDaysInMonth(31);
 * // Returns: [{value: "1", label: "1"}, {value: "2", label: "2"}, ..., {value: "31", label: "31"}]
 */
export function generateDaysInMonth(daysInMonth) {
  const daysArray = [];

  for (let day = 1; day <= daysInMonth; day++) {
    daysArray.push({
      value: String(day),
      label: String(day),
    });
  }

  return daysArray;
}

/**
 * Navigates the calendar to the previous time period.
 * The time period depends on the current view (day/week/month).
 * 
 * @param {React.RefObject} calendarRef - Reference to the FullCalendar component
 * 
 * @example
 * goPrev(calendarRef); // Moves to previous month in month view
 */
export function goPrev(calendarRef) {
  const calendarApi = calendarRef.current.getApi();
  calendarApi.prev();
}

/**
 * Navigates the calendar to the next time period.
 * The time period depends on the current view (day/week/month).
 * 
 * @param {React.RefObject} calendarRef - Reference to the FullCalendar component
 * 
 * @example
 * goNext(calendarRef); // Moves to next month in month view
 */
export function goNext(calendarRef) {
  const calendarApi = calendarRef.current.getApi();
  calendarApi.next();
}

/**
 * Navigates the calendar to today's date.
 * Centers the calendar view on the current date.
 * 
 * @param {React.RefObject} calendarRef - Reference to the FullCalendar component
 * 
 * @example
 * goToday(calendarRef); // Jumps to current date
 */
export function goToday(calendarRef) {
  const calendarApi = calendarRef.current.getApi();
  calendarApi.today();
}

/**
 * Changes the calendar to a specific day while maintaining the current month and year.
 * 
 * @param {React.RefObject} calendarRef - Reference to the FullCalendar component
 * @param {Date} currentDate - The current date displayed in the calendar
 * @param {string|number} day - The day to navigate to (1-31)
 * 
 * @example
 * handleDayChange(calendarRef, new Date(), "15"); // Navigates to the 15th of current month
 */
export function handleDayChange(calendarRef, currentDate, day) {
  const calendarApi = calendarRef.current.getApi();
  const newDate = new Date(currentDate);
  newDate.setDate(Number(day));
  calendarApi.gotoDate(newDate);
}

/**
 * Changes the calendar to a specific month while maintaining the current day and year.
 * 
 * @param {React.RefObject} calendarRef - Reference to the FullCalendar component
 * @param {Date} currentDate - The current date displayed in the calendar
 * @param {string|number} month - The month to navigate to (1-12, where 1 is January)
 * 
 * @example
 * handleMonthChange(calendarRef, new Date(), "6"); // Navigates to June
 */
export function handleMonthChange(calendarRef, currentDate, month) {
  const calendarApi = calendarRef.current.getApi();
  const newDate = new Date(currentDate);
  newDate.setMonth(Number(month) - 1); // Subtract 1 because JS months are 0-indexed
  calendarApi.gotoDate(newDate);
}

/**
 * Changes the calendar to a specific year while maintaining the current day and month.
 * 
 * @param {React.RefObject} calendarRef - Reference to the FullCalendar component
 * @param {Date} currentDate - The current date displayed in the calendar
 * @param {Event} e - The change event from the year input
 * 
 * @example
 * handleYearChange(calendarRef, new Date(), event); // Navigates to selected year
 */
export function handleYearChange(calendarRef, currentDate, e) {
  const calendarApi = calendarRef.current.getApi();
  const newDate = new Date(currentDate);
  newDate.setFullYear(Number(e.target.value));
  calendarApi.gotoDate(newDate);
}

/**
 * Changes the calendar view type (e.g., day, week, month).
 * Updates both the calendar display and the view state.
 * 
 * @param {React.RefObject} calendarRef - Reference to the FullCalendar component
 * @param {string} viewName - Name of the view to switch to (e.g., 'dayGridMonth', 'timeGridWeek', 'timeGridDay')
 * @param {Function} setCurrentView - State setter function to update the current view in parent component
 * 
 * @example
 * setView(calendarRef, 'timeGridWeek', setCurrentView); // Switches to week view
 */
export function setView(calendarRef, viewName, setCurrentView) {
  const calendarApi = calendarRef.current.getApi();
  setCurrentView(viewName);
  calendarApi.changeView(viewName);
}
