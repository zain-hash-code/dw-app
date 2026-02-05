/**
 * @fileoverview Square Payment Script Loader
 * 
 * This utility handles dynamic loading of the Square.js payment SDK.
 * It ensures the Square payment library is loaded only once and provides
 * a promise-based interface for components that need Square payment functionality.
 * 
 * @module services/square/squareup
 */

/**
 * Promise to track script loading state
 * Ensures the Square script is only loaded once even if multiple components request it
 * @type {Promise<void>|null}
 */
let scriptLoadingPromise = null;

/**
 * Load the Square.js payment SDK
 * Dynamically loads the Square payment library script if not already loaded.
 * Returns a promise that resolves when the script is ready to use.
 * Multiple calls to this function will return the same promise, ensuring
 * the script is only loaded once.
 * 
 * @returns {Promise<void>} Promise that resolves when Square.js is loaded and ready
 * @throws {Error} If the script fails to load
 * 
 * @example
 * // In a React component
 * import { loadSquareScript } from '@/services/square/squareup';
 * 
 * useEffect(() => {
 *   loadSquareScript()
 *     .then(() => {
 *       // Square.js is now available
 *       const payments = window.Square.payments(appId, locationId);
 *       // Initialize payment form...
 *     })
 *     .catch((error) => {
 *       console.error('Failed to load Square.js:', error);
 *     });
 * }, []);
 */
export function loadSquareScript() {
    if (scriptLoadingPromise) {
        return scriptLoadingPromise;
    }

    scriptLoadingPromise = new Promise((resolve, reject) => {
        // Check if the script is already present in the DOM
        if (document.querySelector('script[src="https://web.squarecdn.com/v1/square.js"]')) {
            resolve();
            return;
        }

        // Create the script element for Square.js SDK
        const script = document.createElement("script");
        script.src = "https://web.squarecdn.com/v1/square.js";
        script.async = true;

        // Resolve the promise when the script loads successfully
        script.onload = () => {
            console.log("Square.js loaded successfully.");
            resolve();
        };

        // Reject the promise if there's an error loading the script
        script.onerror = () => {
            console.error("Failed to load Square.js.");
            reject(new Error("Failed to load Square.js"));
        };

        // Append the script to the document body to start loading
        document.body.appendChild(script);
    });

    // Initialize Square global object if not present
    window.Square = window.Square || {};
    return scriptLoadingPromise;
}
