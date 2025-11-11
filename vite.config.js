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
  build: {
    sourcemap: false, // This is the most important line to fix the errors and speed
    minify: "esbuild", // Use esbuild for faster minification
    target: "esnext", // Target modern browsers for a slight speed boost
  },
});
