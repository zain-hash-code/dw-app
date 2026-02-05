/**
 * @fileoverview Custom React hook for responsive media query detection.
 * 
 * This hook provides a declarative way to respond to CSS media queries in React components.
 * It uses the native matchMedia API and automatically updates when the media query match changes.
 * Useful for implementing responsive behavior in JavaScript/React code.
 * 
 * @module hooks/use-media-query
 */

import { useEffect, useState } from "react";

/**
 * Custom hook that tracks whether a CSS media query matches the current viewport.
 * Automatically updates when the viewport size changes or media query match status changes.
 * 
 * @param {string} query - CSS media query string (e.g., "(min-width: 768px)")
 * @returns {boolean} True if the media query matches, false otherwise
 * 
 * @example
 * // Check if viewport is mobile-sized
 * const isMobile = useMediaQuery("(max-width: 768px)");
 * 
 * @example
 * // Check if viewport is desktop-sized
 * const isDesktop = useMediaQuery("(min-width: 1024px)");
 * 
 * @example
 * // Check for dark mode preference
 * const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
 */
export function useMediaQuery(query) {
  const [value, setValue] = useState(false);

  useEffect(() => {
    /**
     * Event handler that updates the match state when media query status changes.
     * @param {MediaQueryListEvent} event - The media query change event
     */
    function onChange(event) {
      setValue(event.matches);
    }

    // Create MediaQueryList object for the provided query
    const result = matchMedia(query);
    
    // Listen for changes to the media query match status
    result.addEventListener("change", onChange);
    
    // Set initial value based on current match status
    setValue(result.matches);

    // Cleanup: remove event listener when component unmounts or query changes
    return () => result.removeEventListener("change", onChange);
  }, [query]); // Re-run effect if query string changes

  return value;
}
