import { Router } from "express";
import { z } from "zod";
import type { ChatMessage } from "@prisma/client";
import { db } from "../db.ts";
import { currentUser } from "../auth/middleware.ts";
import { APP_PAGES } from "../coach/appMap.ts";
import { chatStream } from "../coach/ollama.ts";
import type { OllamaMessage, OllamaTool, OllamaToolCall } from "../coach/ollama.ts";
import { buildSystemPrompt } from "../coach/prompt.ts";

export const coachRouter = Router();

// ---------------------------------------------------------------- Impostazioni (nome e avatar)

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

coachRouter.get("/settings", async (_req, res) => {
  const settings = await db.coachSettings.findUnique({ where: { userId: currentUser(res).id } });
  res.json({ name: settings?.name ?? "Blu", avatar: settings?.avatar ?? null });
});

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

// ---------------------------------------------------------------- Chat

type ChatAction = { type: "navigate"; to: string; label: string };

const HISTORY_IN_PROMPT = 20; // messaggi passati che il modello "ricorda"
const HISTORY_IN_PAGE = 100; // messaggi mostrati nella pagina

const NAVIGATE_TOOL: OllamaTool = {
  type: "function",
  function: {
    name: "apri_pagina",
    description:
      "Apre una pagina dell'app BluFit. Usalo quando l'utente vuole andare in una sezione o chiede dove trovare qualcosa.",
    parameters: {
      type: "object",
      properties: {
        pagina: {
          type: "string",
          enum: APP_PAGES.map((page) => page.to),
          description: "Percorso della pagina da aprire",
        },
      },
      required: ["pagina"],
    },
  },
};

// Esegue uno strumento richiesto dal modello; "output" torna al modello, "action" al frontend
function runTool(call: OllamaToolCall): { output: unknown; action?: ChatAction } {
  if (call.function.name === "apri_pagina") {
    const to = String(call.function.arguments.pagina ?? "");
    const page = APP_PAGES.find((p) => p.to === to);
    if (!page) return { output: { ok: false, errore: "pagina inesistente" } };
    return {
      output: { ok: true, pagina: page.label, inCostruzione: !page.ready },
      action: { type: "navigate", to: page.to, label: page.label },
    };
  }
  return { output: { ok: false, errore: "strumento sconosciuto" } };
}

function toDto(message: ChatMessage) {
  return {
    id: message.id,
    role: message.role,
    content: message.content,
    action: message.action ?? null,
    createdAt: message.createdAt.toISOString(),
  };
}

// GET /api/coach/messages → storico (dal più vecchio al più recente)
coachRouter.get("/messages", async (_req, res) => {
  const messages = await db.chatMessage.findMany({
    where: { userId: currentUser(res).id },
    orderBy: { createdAt: "desc" },
    take: HISTORY_IN_PAGE,
  });
  res.json(messages.reverse().map(toDto));
});

// DELETE /api/coach/messages → "Nuova chat"
coachRouter.delete("/messages", async (_req, res) => {
  await db.chatMessage.deleteMany({ where: { userId: currentUser(res).id } });
  res.status(204).end();
});

const chatSchema = z.object({ message: z.string().trim().min(1).max(2000) });

// POST /api/coach/chat → risposta in streaming: una riga JSON per evento
//   { "type": "token", "text": "..." }       pezzo di testo
//   { "type": "action", "action": {...} }    azione (es. apri una pagina)
//   { "type": "done", "message": {...} }     messaggio completo salvato
//   { "type": "error", "error": "..." }
coachRouter.post("/chat", async (req, res) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Messaggio vuoto o troppo lungo" });
    return;
  }
  const user = currentUser(res);
  const question = parsed.data.message;

  const [settings, profile, history] = await Promise.all([
    db.coachSettings.findUnique({ where: { userId: user.id } }),
    db.profile.findUnique({ where: { userId: user.id } }),
    db.chatMessage.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: HISTORY_IN_PROMPT,
    }),
  ]);
  await db.chatMessage.create({ data: { userId: user.id, role: "user", content: question } });

  // Da qui in poi rispondiamo un pezzo alla volta
  res.status(200);
  res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();
  const send = (event: object) => res.write(`${JSON.stringify(event)}\n`);

  // Se l'utente chiude la pagina, fermiamo anche Ollama
  const controller = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) controller.abort();
  });

  const messages: OllamaMessage[] = [
    {
      role: "system",
      content: buildSystemPrompt({
        coachName: settings?.name ?? "Blu",
        userName: user.displayName,
        profile,
      }),
    },
    ...history.reverse().map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
    { role: "user", content: question },
  ];

  let text = "";
  let action: ChatAction | null = null;

  try {
    // Al massimo 3 giri: risposta → strumento → risposta finale
    for (let round = 0; round < 3; round++) {
      const calls: OllamaToolCall[] = [];
      for await (const part of chatStream(messages, [NAVIGATE_TOOL], controller.signal)) {
        if (part.type === "text") {
          text += part.text;
          send({ type: "token", text: part.text });
        } else {
          calls.push(part.call);
        }
      }
      if (calls.length === 0) break;

      messages.push({ role: "assistant", content: "", tool_calls: calls });
      for (const call of calls) {
        const result = runTool(call);
        if (result.action) {
          action = result.action;
          send({ type: "action", action });
        }
        messages.push({ role: "tool", tool_name: call.function.name, content: JSON.stringify(result.output) });
      }
    }

    const saved = await db.chatMessage.create({
      data: {
        userId: user.id,
        role: "assistant",
        content: text.trim() || (action ? `Ecco: ${action.label}.` : "Non ho una risposta, riprova."),
        action: action ?? undefined,
      },
    });
    send({ type: "done", message: toDto(saved) });
  } catch (err) {
    if (controller.signal.aborted) return; // pagina chiusa: nessuno ascolta più
    console.error("Coach: errore con Ollama", err);
    send({ type: "error", error: "Il coach non risponde: controlla che Ollama sia acceso sul Mac." });
  } finally {
    if (!res.writableEnded) res.end();
  }
});
