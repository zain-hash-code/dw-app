/**
 * Utility Functions
 * 
 * Common utility functions used throughout the application.
 * Includes class name merging and time conversion utilities.
 */

import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind CSS class names intelligently
 * 
 * Combines clsx for conditional classes with tailwind-merge to handle
 * conflicting Tailwind classes. This ensures that later classes override
 * earlier ones properly (e.g., "text-red-500 text-blue-500" becomes "text-blue-500").
 * 
 * @param {...any} inputs - Class names, objects, or arrays to merge
 * @returns {string} Merged class name string
 * 
 * @example
 * cn('px-2 py-1', isActive && 'bg-blue-500', 'px-4') // => 'py-1 bg-blue-500 px-4'
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Convert minutes since midnight to a Date object
 * 
 * Takes a number of minutes (0-1439) and returns a Date object
 * set to today's date at that time. Useful for time picker components
 * that work with minute values.
 * 
 * @param {number} minutes - Minutes since midnight (0-1439)
 * @returns {Date} Date object set to today at the specified time
 * 
 * @example
 * getDateFromMinutes(540) // Returns today at 9:00 AM
 * getDateFromMinutes(1020) // Returns today at 5:00 PM
 */
export function getDateFromMinutes(minutes) {
  const now = new Date();
  now.setHours(0, 0, 0, 0); // Set time to midnight
  now.setMinutes(minutes); // Add the specified minutes
  return now;
}
