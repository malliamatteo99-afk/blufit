import express from "express";
import { db } from "./db.ts";

const app = express();
app.disable("x-powered-by");
const PORT = Number(process.env.PORT ?? 3100);

// Parte l'endpoint

app.get("/api/health", async (req, res) => {
    try {
        await db.$queryRaw`SELECT 1`;
        res.json({status: "ok", database: "ok"});
    } catch (err) {
        console.error("Health check: database non raggiungibile", err);
        res.status(503).json({status: "errore", database: "non raggiungibile"});
    }
});

// Avviare il server

app.listen(PORT, () => {
    console.log(`BluFit API in ascolto su http://localhost:${PORT}`);
});