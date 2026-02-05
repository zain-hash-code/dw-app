/**
 * Debounce Hook
 * 
 * Custom React hook that debounces a value, delaying updates until
 * the value has stopped changing for a specified period. Useful for
 * optimizing expensive operations like API calls or search queries.
 * 
 * @example
 * const [searchTerm, setSearchTerm] = useState('');
 * const debouncedSearch = useDebounce(searchTerm, 500);
 * 
 * useEffect(() => {
 *   // This will only run 500ms after the user stops typing
 *   fetchSearchResults(debouncedSearch);
 * }, [debouncedSearch]);
 */

import { useState, useEffect } from "react";

/**
 * Debounce a value
 * 
 * Returns a debounced version of the value that only updates after
 * the specified delay has passed without the value changing.
 * 
 * @param {any} value - The value to debounce
 * @param {number} delay - The delay in milliseconds before updating
 * @returns {any} The debounced value
 */
export function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Set up a timer to update the debounced value after the delay
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Clean up the timer if value changes before delay expires
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
