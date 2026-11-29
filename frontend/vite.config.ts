import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Ogni richiesta a /api/... va al backend: per il browser è tutto "stesso indirizzo", niente CORS
const proxy = {
  "/api": "http://localhost:3100",
};

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5180,
    strictPort: true, // se la porta è occupata dà errore invece di cambiarla da solo
    proxy,
  },
  preview: {
    port: 5181, // la build di prova, con il service worker attivo
    strictPort: true,
    proxy,
  },
});