import { Router } from "express";
import { z } from "zod";
import type { Profile } from "@prisma/client";
import { db } from "../db.ts";
import { currentUser } from "../auth/middleware.ts";

export const profileRouter = Router();

// Cosa accettiamo dal frontend (tutto il resto viene rifiutato)
const profileSchema = z.object({
  birthDate: z.iso.date(), // "AAAA-MM-GG"
  sex: z.enum(["M", "F"]),
  heightCm: z.number().int().min(100).max(250),
  restingHr: z.number().int().min(25).max(120).nullable(),
  maxHr: z.number().int().min(100).max(240).nullable(),
});

// Dal formato del database al formato che mandiamo al frontend
export function toProfileDto(profile: Profile) {
  return {
    birthDate: profile.birthDate.toISOString().slice(0, 10),
    sex: profile.sex,
    heightCm: profile.heightCm,
    restingHr: profile.restingHr,
    maxHr: profile.maxHr,
  };
}

profileRouter.get("/", async (_req, res) => {
  const profile = await db.profile.findUnique({ where: { userId: currentUser(res).id } });
  if (!profile) {
    res.status(404).json({ error: "Profilo non ancora compilato" });
    return;
  }
  res.json(toProfileDto(profile));
});

profileRouter.put("/", async (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Dati del profilo non validi",
      details: z.flattenError(parsed.error).fieldErrors,
    });
    return;
  }

  const { birthDate, ...rest } = parsed.data;
  const data = { ...rest, birthDate: new Date(`${birthDate}T00:00:00Z`) };
  const userId = currentUser(res).id;

  // upsert = crea se non esiste, aggiorna se esiste
  const profile = await db.profile.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });
  res.json(toProfileDto(profile));
});