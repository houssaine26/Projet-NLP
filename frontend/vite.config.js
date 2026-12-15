import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// En développement, /api est redirigé vers le backend FastAPI.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { "/api": process.env.VITE_API_URL || "http://localhost:8000" },
  },
});
