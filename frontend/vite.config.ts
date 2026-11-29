import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5180,
    strictPort: true, // se la 5180 è occupata dà errore invece di cambiare porta da solo
    proxy: {
      // Ogni richiesta a /api/... va al backend: per il browser è tutto "stesso indirizzo", niente CORS
      "/api": "http://localhost:3100",
    },
  },
});