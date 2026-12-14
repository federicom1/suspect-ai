import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@shared": path.resolve(import.meta.dirname, "./shared"),
      "@engine": path.resolve(import.meta.dirname, "./engine"),
      "@cases": path.resolve(import.meta.dirname, "./cases"),
    },
  },
});