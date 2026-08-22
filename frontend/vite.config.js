import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy avoids CORS friction in dev; production points VITE_API_URL
    // at the deployed backend instead (see src/services/api.js).
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
});
