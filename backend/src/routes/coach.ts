import { Router } from "express";
import { z } from "zod";
import { db } from "../db.ts";
import { currentUser } from "../auth/middleware.ts";

export const coachRouter = Router();

const color = z.string().regex(/^#[0-9a-f]{6}$/i);

// Le stesse opzioni del frontend (src/avatar/options.ts)
const avatarSchema = z.object({
  skin: color,
  hair: z.enum(["corti", "ciuffo", "ricci", "lunghi", "coda", "rasati", "calvo"]),
  hairColor: color,
  beard: z.enum(["nessuna", "corta", "barba", "baffi"]),
  top: color,
  topStyle: z.enum(["tshirt", "canotta"]),
  logo: z.boolean(),
  shorts: color,
  shoes: color,
  accessory: z.enum(["nessuno", "fascia", "cappellino", "cuffie", "occhiali"]),
  accessoryColor: color,
});

const settingsSchema = z.object({
  name: z.string().trim().min(1).max(20),
  avatar: avatarSchema,
});

// GET /api/coach/settings → nome e avatar (avatar null = usa quello predefinito)
coachRouter.get("/settings", async (_req, res) => {
  const settings = await db.coachSettings.findUnique({ where: { userId: currentUser(res).id } });
  res.json({ name: settings?.name ?? "Blu", avatar: settings?.avatar ?? null });
});

// PUT /api/coach/settings → salva nome e avatar
coachRouter.put("/settings", async (req, res) => {
  const parsed = settingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Impostazioni del coach non valide" });
    return;
  }
  const userId = currentUser(res).id;
  const { name, avatar } = parsed.data;
  const settings = await db.coachSettings.upsert({
    where: { userId },
    create: { userId, name, avatar },
    update: { name, avatar },
  });
  res.json({ name: settings.name, avatar: settings.avatar });
});