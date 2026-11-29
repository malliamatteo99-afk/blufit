import type { NextFunction, Request, Response } from "express";
import { SESSION_COOKIE, findSession, sessionCookieOptions } from "./session.ts";

export type AuthUser = { id: string; email: string; displayName: string };

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token: unknown = req.cookies?.[SESSION_COOKIE];
  if (typeof token !== "string") {
    res.status(401).json({ error: "Accesso richiesto" });
    return;
  }

  const found = await findSession(token);
  if (!found) {
    res.clearCookie(SESSION_COOKIE, { path: "/" });
    res.status(401).json({ error: "Sessione scaduta: accedi di nuovo" });
    return;
  }

  // Sessione rinnovata → rinnovo anche la scadenza del cookie nel browser
  if (found.renewed) res.cookie(SESSION_COOKIE, token, sessionCookieOptions());

  const user: AuthUser = {
    id: found.user.id,
    email: found.user.email,
    displayName: found.user.displayName,
  };
  res.locals.user = user;
  next();
}

// Negli endpoint protetti: chi è l'utente collegato
export function currentUser(res: Response): AuthUser {
  return res.locals.user as AuthUser;
}