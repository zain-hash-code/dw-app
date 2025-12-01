import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext({
  theme: 'light',
  toggleTheme: () => {},
});

// Initialize theme from localStorage on module load
let initialTheme = 'light';
if (typeof window !== 'undefined') {
  initialTheme = localStorage.getItem('instructor-theme') || 'light';
  // Apply theme immediately to avoid flash
  if (initialTheme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

export const useTheme = () => {
  const context = useContext(ThemeContext);
  // Return default if context is not available (for cases where provider is not used)
  if (!context) {
    return {
      theme: initialTheme,
      toggleTheme: () => {
        const newTheme = initialTheme === 'light' ? 'dark' : 'light';
        document.documentElement.classList.toggle('dark', newTheme === 'dark');
        localStorage.setItem('instructor-theme', newTheme);
        initialTheme = newTheme;
      },
    };
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    // Save to localStorage
    localStorage.setItem('instructor-theme', theme);
    initialTheme = theme;
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

