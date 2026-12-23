export type RunType =
  | "facile" | "lungo" | "rigenerante"
  | "ripetute" | "fartlek" | "soglia" | "progressivo"
  | "gara";
export type Surface = "strada" | "pista" | "trail" | "tapis";
export type Weather = "sereno" | "nuvoloso" | "pioggia" | "vento" | "caldo" | "freddo";
export type RunSource = "manuale" | "coach" | "gpx" | "strava";

// Una corsa (stessa forma del backend: backend/src/runs/schema.ts)
export type Run = {
  id: string; // UUID generato dal telefono
  startedAt: string; // ISO
  type: RunType;
  surface: Surface;
  distanceM: number;
  durationS: number;
  elevationGainM: number | null;
  avgHr: number | null;
  maxHr: number | null;
  cadenceSpm: number | null;
  rpe: number | null;
  temperatureC: number | null;
  weather: Weather | null;
  raceName: string | null;
  raceDistanceM: number | null;
  notes: string | null;
  source: RunSource;
  updatedAt: string; // ultima modifica (vince la più recente)
  deletedAt: string | null; // eliminazione "morbida"
};

export const RUN_TYPE_OPTIONS: { value: RunType; label: string; group: "Base" | "Qualità" | "Gara" }[] = [
  { value: "facile", label: "Facile", group: "Base" },
  { value: "lungo", label: "Lungo", group: "Base" },
  { value: "rigenerante", label: "Rigenerante", group: "Base" },
  { value: "ripetute", label: "Ripetute", group: "Qualità" },
  { value: "fartlek", label: "Fartlek", group: "Qualità" },
  { value: "soglia", label: "Soglia / tempo run", group: "Qualità" },
  { value: "progressivo", label: "Progressivo", group: "Qualità" },
  { value: "gara", label: "Gara", group: "Gara" },
];

export const SURFACE_OPTIONS: { value: Surface; label: string }[] = [
  { value: "strada", label: "Strada" },
  { value: "pista", label: "Pista" },
  { value: "trail", label: "Trail" },
  { value: "tapis", label: "Tapis roulant" },
];

export const WEATHER_OPTIONS: { value: Weather; label: string }[] = [
  { value: "sereno", label: "Sereno" },
  { value: "nuvoloso", label: "Nuvoloso" },
  { value: "pioggia", label: "Pioggia" },
  { value: "vento", label: "Vento" },
  { value: "caldo", label: "Caldo" },
  { value: "freddo", label: "Freddo" },
];

export const RACE_DISTANCES: { label: string; meters: number }[] = [
  { label: "5 km", meters: 5000 },
  { label: "10 km", meters: 10000 },
  { label: "Mezza", meters: 21097 },
  { label: "Maratona", meters: 42195 },
];

// Scala di Borg modificata (CR-10)
export const RPE_LABELS: Record<number, string> = {
  1: "Molto, molto facile",
  2: "Molto facile",
  3: "Facile",
  4: "Moderato",
  5: "Medio",
  6: "Impegnativo",
  7: "Duro",
  8: "Molto duro",
  9: "Quasi massimale",
  10: "Massimale",
};

export function runTypeLabel(type: RunType): string {
  return RUN_TYPE_OPTIONS.find((o) => o.value === type)?.label ?? type;
}

export function surfaceLabel(surface: Surface): string {
  return SURFACE_OPTIONS.find((o) => o.value === surface)?.label ?? surface;
}

export function weatherLabel(weather: Weather): string {
  return WEATHER_OPTIONS.find((o) => o.value === weather)?.label ?? weather;
}
