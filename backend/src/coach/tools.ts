import { randomUUID } from "node:crypto";
import { db } from "../db.ts";
import { formatDuration, formatKm, formatPace, paceSeconds, parseDuration } from "../runs/format.ts";
import { RUN_TYPES, SURFACES, runSchema, toRunData } from "../runs/schema.ts";
import { romeToDate, romeToday } from "../runs/time.ts";
import { APP_PAGES } from "./appMap.ts";
import type { OllamaTool, OllamaToolCall } from "./ollama.ts";

// Cosa il frontend deve fare dopo la risposta (es. mostrare un pulsante che apre una pagina)
export type ChatAction = { type: "navigate"; to: string; label: string };

export type ToolResult = { output: unknown; action?: ChatAction };

// ---------------------------------------------------------------- Strumenti che il modello può chiedere

export const TOOLS: OllamaTool[] = [
  {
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
  },
  {
    type: "function",
    function: {
      name: "registra_corsa",
      description:
        "Registra una corsa svolta dall'utente. Usalo quando l'utente dice di aver corso e fornisce almeno distanza e durata.",
      parameters: {
        type: "object",
        properties: {
          tipo: { type: "string", enum: [...RUN_TYPES], description: "Tipo di corsa; se non specificato usa facile" },
          distanza_km: { type: "number", description: "Distanza in chilometri, es. 8.5" },
          durata: { type: "string", description: "Durata come h:mm:ss oppure mm:ss oppure minuti, es. 42:30" },
          data: { type: "string", description: "Giorno AAAA-MM-GG; se non indicato oggi" },
          ora: { type: "string", description: "Ora di partenza HH:MM; facoltativa" },
          superficie: { type: "string", enum: [...SURFACES], description: "Se non indicata: strada" },
          fc_media: { type: "integer", description: "Frequenza cardiaca media in bpm, se indicata" },
          rpe: { type: "integer", description: "Fatica percepita 1-10, se indicata" },
          note: { type: "string", description: "Note dell'utente, se presenti" },
        },
        required: ["distanza_km", "durata"],
      },
    },
  },
];

// ---------------------------------------------------------------- Esecuzione

const intOrNull = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) ? Math.round(value) : null;

async function registerRun(args: Record<string, unknown>, userId: string): Promise<ToolResult> {
  const today = romeToday();
  const day = typeof args.data === "string" && args.data ? args.data : today.day;
  const time = typeof args.ora === "string" && args.ora ? args.ora : day === today.day ? today.time : "12:00";
  const startedAt = romeToDate(day, time);
  const durationS = parseDuration(String(args.durata ?? ""));
  const km = Number(args.distanza_km);

  if (!startedAt || durationS === null || !Number.isFinite(km) || km <= 0) {
    return { output: { ok: false, errore: "Mancano o non sono validi data, distanza o durata: chiedili all'utente." } };
  }

  const now = new Date().toISOString();
  const parsed = runSchema.safeParse({
    startedAt: startedAt.toISOString(),
    type: typeof args.tipo === "string" ? args.tipo : "facile",
    surface: typeof args.superficie === "string" ? args.superficie : "strada",
    distanceM: Math.round(km * 1000),
    durationS,
    elevationGainM: null,
    avgHr: intOrNull(args.fc_media),
    maxHr: null,
    cadenceSpm: null,
    rpe: intOrNull(args.rpe),
    temperatureC: null,
    weather: null,
    raceName: null,
    raceDistanceM: null,
    notes: typeof args.note === "string" && args.note.trim() ? args.note.trim() : null,
    source: "coach",
    updatedAt: now,
    deletedAt: null,
  });
  if (!parsed.success) {
    return { output: { ok: false, errore: "Valori fuori dai limiti (controlla FC, RPE o tipo): chiedi conferma all'utente." } };
  }

  const run = await db.run.create({ data: { id: randomUUID(), userId, ...toRunData(parsed.data) } });
  const pace = formatPace(paceSeconds(run.distanceM, run.durationS));
  return {
    output: {
      ok: true,
      registrata: `${run.type}, ${formatKm(run.distanceM)} in ${formatDuration(run.durationS)}, passo ${pace}`,
    },
    action: { type: "navigate", to: `/corsa/${run.id}`, label: "Apri la corsa" },
  };
}

export async function runTool(call: OllamaToolCall, userId: string): Promise<ToolResult> {
  const args = call.function.arguments ?? {};

  if (call.function.name === "apri_pagina") {
    const to = String(args.pagina ?? "");
    const page = APP_PAGES.find((p) => p.to === to);
    if (!page) return { output: { ok: false, errore: "pagina inesistente" } };
    return {
      output: { ok: true, pagina: page.label, inCostruzione: !page.ready },
      action: { type: "navigate", to: page.to, label: page.label },
    };
  }

  if (call.function.name === "registra_corsa") {
    return registerRun(args, userId);
  }

  return { output: { ok: false, errore: "strumento sconosciuto" } };
}
