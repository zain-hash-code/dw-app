/**
 * Theme Context
 * 
 * Provides theme management (light/dark mode) for the application.
 * Themes are stored per module (admin/instructor) in localStorage,
 * allowing each user role to have independent theme preferences.
 * 
 * Features:
 * - Module-specific theme persistence
 * - Immediate theme application to prevent flash
 * - Automatic DOM class management
 * - Fallback support when provider is not used
 */

import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext({
  theme: 'light',
  toggleTheme: () => {},
});

/**
 * Get the current module from the URL path
 * 
 * Determines whether the user is in the admin or instructor section
 * based on the current route.
 * 
 * @returns {string} 'admin', 'instructor', or 'instructor' (default)
 */
const getCurrentModule = () => {
  if (typeof window !== 'undefined') {
    const path = window.location.pathname;
    if (path.startsWith('/admin')) return 'admin';
    if (path.startsWith('/instructor')) return 'instructor';
  }
  return 'instructor'; // default fallback
};

// Initialize theme from localStorage on module load
// This runs immediately to prevent theme flash on page load
let initialTheme = 'light';
if (typeof window !== 'undefined') {
  const module = getCurrentModule();
  initialTheme = localStorage.getItem(`${module}-theme`) || 'light';
  // Apply theme immediately to avoid flash
  if (initialTheme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

/**
 * Hook to access theme context
 * 
 * Provides access to the current theme and toggle function.
 * Includes fallback behavior when used outside of ThemeProvider.
 * 
 * @returns {Object} Theme context with theme and toggleTheme
 * @returns {string} return.theme - Current theme ('light' or 'dark')
 * @returns {Function} return.toggleTheme - Function to toggle theme
 * 
 * @example
 * const { theme, toggleTheme } = useTheme();
 * <button onClick={toggleTheme}>Toggle Theme</button>
 */
export const useTheme = () => {
  const context = useContext(ThemeContext);
  
  // Return default if context is not available (for cases where provider is not used)
  if (!context) {
    return {
      theme: initialTheme,
      toggleTheme: () => {
        const module = getCurrentModule();
        const newTheme = initialTheme === 'light' ? 'dark' : 'light';
        document.documentElement.classList.toggle('dark', newTheme === 'dark');
        localStorage.setItem(`${module}-theme`, newTheme);
        initialTheme = newTheme;
      },
    };
  }
  return context;
};

/**
 * Theme Provider Component
 * 
 * Wraps the application to provide theme context to all child components.
 * Manages theme state and persists preferences to localStorage.
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child components
 * @returns {JSX.Element} Provider component
 */
export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    const root = document.documentElement;
    
    // Apply theme class to document root for Tailwind dark mode
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    
    // Save to localStorage with module-specific key
    const module = getCurrentModule();
    localStorage.setItem(`${module}-theme`, theme);
    initialTheme = theme;
  }, [theme]);

  /**
   * Toggle between light and dark themes
   */
  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

