import express from "express";
import type { ErrorRequestHandler } from "express";
import cookieParser from "cookie-parser";
import { db } from "./db.ts";
import { requireAuth } from "./auth/middleware.ts";
import { authRouter } from "./routes/auth.ts";
import { profileRouter } from "./routes/profile.ts";
import { coachRouter } from "./routes/coach.ts";
import { runsRouter } from "./routes/runs.ts";

const app = express();
// Porta del server: da variabile d'ambiente, altrimenti 3100
const PORT = Number(process.env.PORT ?? 3100);

// Non dichiariamo che tecnologia usiamo
app.disable("x-powered-by");

// In produzione siamo dietro Caddy e Tailscale: l'IP vero del client arriva in X-Forwarded-For
// (serve al limite dei tentativi di login, che altrimenti vedrebbe sempre lo stesso IP)
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", "loopback, linklocal, uniquelocal");
}

// Legge i JSON in arrivo (max 100 KB) e i cookie
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

// ---- Endpoint pubblici
app.get("/api/health", async (_req, res) => {
  try {
    await db.$queryRaw`SELECT 1`;
    res.json({ status: "ok", database: "ok" });
  } catch (err) {
    console.error("Health check: database non raggiungibile", err);
    res.status(503).json({ status: "errore", database: "non raggiungibile" });
  }
});

app.use("/api/auth", authRouter);

// ---- Endpoint protetti (serve il login)
app.use("/api/profile", requireAuth, profileRouter);
app.use("/api/coach", requireAuth, coachRouter);
app.use("/api/runs", requireAuth, runsRouter);

// ---- Indirizzo /api inesistente
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Endpoint inesistente" });
});

// ---- Errori imprevisti: dettaglio nel Terminale, messaggio generico al client
const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Errore interno del server" });
};
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`BluFit API in ascolto su http://localhost:${PORT}`);
});