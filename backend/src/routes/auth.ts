import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { db } from "../db.ts";
import { verifyPassword } from "../auth/password.ts";
import { SESSION_COOKIE, createSession, deleteSession, sessionCookieOptions } from "../auth/session.ts";
import { currentUser, requireAuth } from "../auth/middleware.ts";
import { toProfileDto } from "./profile.ts";

export const authRouter = Router();

// Massimo 10 tentativi SBAGLIATI ogni 15 minuti per indirizzo IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Troppi tentativi: riprova tra 15 minuti" },
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(3).max(200),
  password: z.string().min(1).max(200),
});

// POST /api/auth/login → controlla le credenziali e crea la sessione
authRouter.post("/login", loginLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Email e password sono obbligatorie" });
    return;
  }

  const { email, password } = parsed.data;
  const user = await db.user.findUnique({ where: { email }, include: { profile: true } });
  const valid = await verifyPassword(user?.passwordHash ?? null, password);

  // Stesso messaggio in entrambi i casi: non riveliamo se l'email esiste
  if (!user || !valid) {
    res.status(401).json({ error: "Email o password non corretti" });
    return;
  }

  const token = await createSession(user.id, { userAgent: req.get("user-agent"), ip: req.ip });
  res.cookie(SESSION_COOKIE, token, sessionCookieOptions());
  res.json({
    user: { id: user.id, email: user.email, displayName: user.displayName },
    profile: user.profile ? toProfileDto(user.profile) : null,
  });
});

// POST /api/auth/logout → cancella la sessione e il cookie
authRouter.post("/logout", async (req, res) => {
  const token: unknown = req.cookies?.[SESSION_COOKIE];
  if (typeof token === "string") await deleteSession(token);
  res.clearCookie(SESSION_COOKIE, { path: "/" });
  res.status(204).end();
});

// GET /api/auth/me → chi sono? (il frontend lo chiede all'avvio)
authRouter.get("/me", requireAuth, async (_req, res) => {
  const user = currentUser(res);
  const profile = await db.profile.findUnique({ where: { userId: user.id } });
  res.json({ user, profile: profile ? toProfileDto(profile) : null });
});