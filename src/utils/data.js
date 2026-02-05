/**
 * @fileoverview Static data and constants for calendar and scheduling functionality.
 * 
 * This module provides constant data used throughout the application, including:
 * - Time constraints for scheduling (earliest/latest available times)
 * - Month definitions for date pickers
 * - Initial sample events for calendar demonstration
 * 
 * @module utils/data
 */

/**
 * Earliest available time in minutes since midnight (12:00 AM).
 * Used to set the minimum time for scheduling events.
 * @constant {number}
 */
export const earliestTime = 0; // 12:00 AM

/**
 * Latest available time in minutes since midnight (11:59 PM).
 * Used to set the maximum time for scheduling events.
 * @constant {number}
 */
export const latestTime = 1439; // 11:59 PM

/**
 * Array of month objects for use in date picker dropdowns.
 * Each month has a numeric value (1-12) and a display label.
 * 
 * @constant {Array<{value: string, label: string}>}
 */
export const months = [
  {
    value: "1",
    label: "January",
  },
  {
    value: "2",
    label: "February",
  },
  {
    value: "3",
    label: "March",
  },
  {
    value: "4",
    label: "April",
  },
  {
    value: "5",
    label: "May",
  },
  {
    value: "6",
    label: "June",
  },
  {
    value: "7",
    label: "July",
  },
  {
    value: "8",
    label: "August",
  },
  {
    value: "9",
    label: "September",
  },
  {
    value: "10",
    label: "October",
  },
  {
    value: "11",
    label: "November",
  },
  {
    value: "12",
    label: "December",
  },
];

/**
 * Generates a random number of days within a specified range.
 * Used to create varied event dates for sample calendar data.
 * 
 * @param {number} min - Minimum number of days
 * @param {number} max - Maximum number of days
 * @returns {number} Random number of days between min and max (inclusive)
 * @private
 */
const getRandomDays = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

/**
 * Current date reference for generating sample events.
 * @constant {Date}
 * @private
 */
const currentDate = new Date();

/**
 * Initial sample events for calendar demonstration.
 * Provides a variety of event types with different durations, colors, and descriptions.
 * Events are generated relative to the current date.
 * 
 * @constant {Array<Object>}
 * @property {string} id - Unique identifier for the event
 * @property {string} title - Event title/name
 * @property {Date} start - Event start date and time
 * @property {Date} end - Event end date and time
 * @property {string} backgroundColor - Hex color code for event display
 * @property {string} description - Detailed description of the event
 */
export const initialEvents = [
  {
    id: "1",
    title: "Daily Standup Meeting",
    start: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate(),
      12,
      15
    ),
    end: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate(),
      13,
      0
    ),
    backgroundColor: "#AEC6E4",
    description: "This is a daily meeting to go over today's tasks.",
  },
  {
    id: "2",
    title: "Client Lunch",
    start: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + 1,
      16,
      30
    ),
    end: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + 1,
      17,
      30
    ),
    backgroundColor: "#FFD1DC",
    description: "Lunch at Cracker Barrel with integration clients.",
  },
  {
    id: "3",
    title: "Counselor Meetup",
    start: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate(),
      18,
      0
    ),
    end: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate(),
      18,
      45
    ),
    backgroundColor: "#B2E0B2",
    description: "Conversation with counselor about progression.",
  },
  {
    id: "4",
    title: "Team Retreat",
    start: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + 3,
      8,
      0
    ),
    end: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + 3,
      18,
      45
    ),
    backgroundColor: "#FFB3BA",
    description: "Team bonding and strategic planning.",
  },
  {
    id: "5",
    title: "Time Management Workshop",
    start: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + 5,
      10,
      0
    ),
    end: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + 5,
      15,
      30
    ),
    backgroundColor: "#FFDFBA",
    description:
      "Improve your productivity with effective time management techniques.",
  },
  {
    id: "6",
    title: "Health and Wellness Fair",
    start: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + getRandomDays(20, 24),
      9,
      0
    ),
    end: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + getRandomDays(25, 29),
      15,
      0
    ),
    backgroundColor: "#B9FBC0",
    description: "Explore health resources and wellness activities.",
  },
  {
    id: "7",
    title: "Book Club Discussion",
    start: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + getRandomDays(30, 34),
      18,
      0
    ),
    end: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + getRandomDays(35, 39),
      20,
      0
    ),
    backgroundColor: "#C3B1E1",
    description: "Discussing this month's book selection with the club.",
  },
  {
    id: "8",
    title: "Creative Writing Workshop",
    start: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + getRandomDays(40, 44),
      14,
      0
    ),
    end: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + getRandomDays(45, 49),
      16,
      0
    ),
    backgroundColor: "#B2E7E0",
    description: "Join us for a weekend of creative writing exercises.",
  },
  {
    id: "9",
    title: "Charity Fundraiser",
    start: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + getRandomDays(50, 54),
      19,
      0
    ),
    end: new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + getRandomDays(55, 59),
      22,
      0
    ),
    backgroundColor: "#F6C9D8",
    description: "An evening of fun to raise funds for a good cause.",
  },
];
