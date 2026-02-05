/**
 * Media Query Hook
 * 
 * Custom React hook that tracks whether a CSS media query matches.
 * Useful for responsive design and conditional rendering based on
 * screen size or device capabilities.
 * 
 * @example
 * const isMobile = useMediaQuery('(max-width: 768px)');
 * const isDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
 * 
 * return (
 *   <div>
 *     {isMobile ? <MobileNav /> : <DesktopNav />}
 *   </div>
 * );
 */

import { useState, useEffect } from "react";

/**
 * Check if a media query matches
 * 
 * Returns a boolean indicating whether the media query currently matches.
 * Automatically updates when the window is resized or media query status changes.
 * 
 * @param {string} query - CSS media query string (e.g., '(max-width: 768px)')
 * @returns {boolean} True if the media query matches, false otherwise
 */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    // Create media query list
    const media = window.matchMedia(query);
    
    // Update state if initial value doesn't match
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    
    // Set up listener for media query changes
    const listener = () => setMatches(media.matches);
    window.addEventListener("resize", listener);
    
    // Clean up listener on unmount
    return () => window.removeEventListener("resize", listener);
  }, [matches, query]);

  return matches;
}
