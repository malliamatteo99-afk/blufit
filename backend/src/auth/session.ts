import { createHash, randomBytes } from "node:crypto";
import type { CookieOptions } from "express";
import { db } from "../db.ts";

export const SESSION_COOKIE = "blufit_session";
const SESSION_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function sessionCookieOptions(): CookieOptions {
  return {
    httpOnly: true, // il JavaScript della pagina non può leggerlo
    sameSite: "lax", // non viene inviato da siti esterni
    secure: process.env.NODE_ENV === "production", // in produzione solo via HTTPS
    path: "/",
    maxAge: SESSION_DAYS * DAY_MS,
  };
}

// Crea una sessione e restituisce il token da mettere nel cookie
export async function createSession(
  userId: string,
  meta: { userAgent?: string; ip?: string },
): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await db.session.create({
    data: {
      id: hashToken(token),
      userId,
      expiresAt: new Date(Date.now() + SESSION_DAYS * DAY_MS),
      userAgent: meta.userAgent?.slice(0, 300),
      ip: meta.ip,
    },
  });
  return token;
}

// Cerca la sessione del token; se mancano meno di 15 giorni la riporta a 30
export async function findSession(token: string) {
  const id = hashToken(token);
  const session = await db.session.findUnique({ where: { id }, include: { user: true } });
  if (!session) return null;

  const now = Date.now();
  if (session.expiresAt.getTime() <= now) {
    await db.session.deleteMany({ where: { id } });
    return null;
  }

  const renewed = session.expiresAt.getTime() - now < (SESSION_DAYS / 2) * DAY_MS;
  if (renewed) {
    await db.session.update({
      where: { id },
      data: { expiresAt: new Date(now + SESSION_DAYS * DAY_MS) },
    });
  }
  return { user: session.user, renewed };
}

export async function deleteSession(token: string): Promise<void> {
  await db.session.deleteMany({ where: { id: hashToken(token) } });
}