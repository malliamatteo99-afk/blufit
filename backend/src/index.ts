import express from "express";
const app = express();
const PORT = Number(process.env.PORT ?? 3100);

// Parte l'endpoint

app.get("/api/health", (req, res) => {
    res.json({status: "ok"});
});

// Avviare il server

app.listen(PORT, () => {
    console.log(`BluFit API in ascolto su http://localhost:${PORT}`);
});