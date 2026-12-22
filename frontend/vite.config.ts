/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// En développement, /api est redirigé vers le backend FastAPI.
// VITE_API_URL (Docker : http://api:8000) choisit la cible du proxy.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const target = env.VITE_API_URL || process.env.VITE_API_URL || "http://localhost:8000";
  return {
    plugins: [react()],
    server: { proxy: { "/api": target } },
    test: { include: ["src/**/*.test.ts"] },
  };
});
