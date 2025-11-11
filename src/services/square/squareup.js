// scriptLoader.js
let scriptLoadingPromise = null;

export function loadSquareScript() {
    if (scriptLoadingPromise) {
        return scriptLoadingPromise;
    }

    scriptLoadingPromise = new Promise((resolve, reject) => {
        // Check if the script is already present
        if (document.querySelector('script[src="https://web.squarecdn.com/v1/square.js"]')) {
            resolve();
            return;
        }

        // Create the script element
        const script = document.createElement("script");
        script.src = "https://web.squarecdn.com/v1/square.js";
        script.async = true;

        // Resolve the promise when the script loads
        script.onload = () => {
            console.log("Square.js loaded successfully.");
            resolve();
        };

        // Reject the promise if there's an error loading the script
        script.onerror = () => {
            console.error("Failed to load Square.js.");
            reject(new Error("Failed to load Square.js"));
        };

        // Append the script to the document body
        document.body.appendChild(script);
    });

    window.Square = window.Square || {};
    return scriptLoadingPromise;
}
