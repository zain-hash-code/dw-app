/**
 * Main Application Entry Point
 * 
 * This file initializes the React application and sets up the root-level providers.
 * It renders the App component wrapped in necessary UI and notification providers.
 * 
 * Providers:
 * - React.StrictMode: Enables additional development checks and warnings
 * - NextUIProvider: Provides NextUI component library context
 * - Toaster: Global toast notification system
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { Toaster } from "@/components/ui/toaster";
import { NextUIProvider } from "@nextui-org/react";

// Create and render the root React application
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <NextUIProvider>
      <App />
      <Toaster />
    </NextUIProvider>
  </React.StrictMode>
);
