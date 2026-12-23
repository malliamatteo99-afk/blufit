import { z } from "zod";
import type { Run } from "@prisma/client";

export const RUN_TYPES = ["facile", "lungo", "rigenerante", "ripetute", "fartlek", "soglia", "progressivo", "gara"] as const;
export const SURFACES = ["strada", "pista", "trail", "tapis"] as const;
export const WEATHERS = ["sereno", "nuvoloso", "pioggia", "vento", "caldo", "freddo"] as const;

const optionalInt = (min: number, max: number) => z.number().int().min(min).max(max).nullable();
const isoDate = z.iso.datetime({ offset: true });

// Una corsa come arriva dal telefono (stessa forma di frontend/src/runs/types.ts)
export const runSchema = z.object({
  startedAt: isoDate,
  type: z.enum(RUN_TYPES),
  surface: z.enum(SURFACES),
  distanceM: z.number().int().min(1).max(500_000),
  durationS: z.number().int().min(1).max(200_000),
  elevationGainM: optionalInt(0, 20_000),
  avgHr: optionalInt(30, 250),
  maxHr: optionalInt(30, 250),
  cadenceSpm: optionalInt(60, 260),
  rpe: optionalInt(1, 10),
  temperatureC: optionalInt(-30, 50),
  weather: z.enum(WEATHERS).nullable(),
  raceName: z.string().trim().max(100).nullable(),
  raceDistanceM: optionalInt(100, 500_000),
  notes: z.string().max(2000).nullable(),
  source: z.enum(["manuale", "coach", "gpx", "strava"]).default("manuale"),
  updatedAt: isoDate,
  deletedAt: isoDate.nullable(),
});

export type RunInput = z.infer<typeof runSchema>;

// Dal JSON (date come testo) al formato del database (date vere)
export function toRunData(input: RunInput) {
  return {
    ...input,
    startedAt: new Date(input.startedAt),
    updatedAt: new Date(input.updatedAt),
    deletedAt: input.deletedAt ? new Date(input.deletedAt) : null,
  };
}

// Dal database al JSON per il telefono
export function toRunDto(run: Run) {
  return {
    id: run.id,
    startedAt: run.startedAt.toISOString(),
    type: run.type,
    surface: run.surface,
    distanceM: run.distanceM,
    durationS: run.durationS,
    elevationGainM: run.elevationGainM,
    avgHr: run.avgHr,
    maxHr: run.maxHr,
    cadenceSpm: run.cadenceSpm,
    rpe: run.rpe,
    temperatureC: run.temperatureC,
    weather: run.weather,
    raceName: run.raceName,
    raceDistanceM: run.raceDistanceM,
    notes: run.notes,
    source: run.source,
    updatedAt: run.updatedAt.toISOString(),
    deletedAt: run.deletedAt ? run.deletedAt.toISOString() : null,
  };
}
