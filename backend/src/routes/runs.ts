import { Router } from "express";
import { z } from "zod";
import { db } from "../db.ts";
import { currentUser } from "../auth/middleware.ts";
import { runSchema, toRunData, toRunDto } from "../runs/schema.ts";

export const runsRouter = Router();

// GET /api/runs?since=ISO → le corse cambiate dopo "since" (comprese le eliminate) + ora del server.
// Il telefono conserva serverTime e lo rimanda la volta dopo: scarica solo le novità.
runsRouter.get("/", async (req, res) => {
  const userId = currentUser(res).id;
  const sinceRaw = typeof req.query.since === "string" ? req.query.since : null;
  const since = sinceRaw ? new Date(sinceRaw) : null;
  if (since && Number.isNaN(since.getTime())) {
    res.status(400).json({ error: "Parametro since non valido" });
    return;
  }

  // 5 secondi di margine: una scrittura in corso proprio adesso non va persa
  const serverTime = new Date(Date.now() - 5000);
  const runs = await db.run.findMany({
    where: { userId, ...(since ? { syncedAt: { gt: since } } : {}) },
    orderBy: { syncedAt: "asc" },
  });
  res.json({ runs: runs.map(toRunDto), serverTime: serverTime.toISOString() });
});

// PUT /api/runs/:id → crea o aggiorna (idempotente: reinviare la stessa corsa non crea doppioni)
runsRouter.put("/:id", async (req, res) => {
  const id = z.uuid().safeParse(req.params.id);
  if (!id.success) {
    res.status(400).json({ error: "Id della corsa non valido" });
    return;
  }
  const parsed = runSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Dati della corsa non validi", details: z.flattenError(parsed.error).fieldErrors });
    return;
  }

  const userId = currentUser(res).id;
  const data = toRunData(parsed.data);
  const existing = await db.run.findUnique({ where: { id: id.data } });

  if (existing && existing.userId !== userId) {
    res.status(404).json({ error: "Corsa non trovata" });
    return;
  }
  // Conflitto: vince la modifica più recente. Se questa è più vecchia (o uguale), tengo quella salvata.
  if (existing && existing.updatedAt.getTime() >= data.updatedAt.getTime()) {
    res.json(toRunDto(existing));
    return;
  }

  const run = await db.run.upsert({
    where: { id: id.data },
    create: { id: id.data, userId, ...data },
    update: data,
  });
  res.json(toRunDto(run));
});
