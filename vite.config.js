import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    watch: {
      // Use polling mode to avoid file descriptor limits
      usePolling: true,
      interval: 1000,
      binaryInterval: 3000,
      // Exclude large directories from watching
      ignored: [
        "**/node_modules/**",
        "**/dist/**",
        "**/.git/**",
        "**/drive-well-driving-school/**",
        "**/env/**",
        "**/__pycache__/**",
        "**/*.pyc",
        "**/db.sqlite3*",
      ],
    },
  },
  build: {
    sourcemap: false, // This is the most important line to fix the errors and speed
    minify: "esbuild", // Use esbuild for faster minification
    target: "esnext", // Target modern browsers for a slight speed boost
  },
});
