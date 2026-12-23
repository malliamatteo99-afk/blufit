import type { Run } from "./types.ts";

const pad = (n: number) => String(n).padStart(2, "0");
const kmFormat = new Intl.NumberFormat("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// 10020 → "10,02 km"
export function formatKm(meters: number): string {
  return `${kmFormat.format(meters / 1000)} km`;
}

// 3725 → "1:02:05"; 1505 → "25:05"
export function formatDuration(seconds: number): string {
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

// Passo in secondi al km
export function paceSeconds(meters: number, seconds: number): number {
  return seconds / (meters / 1000);
}

// 275 → "4:35 /km"
export function formatPace(secondsPerKm: number): string {
  const total = Math.round(secondsPerKm);
  return `${Math.floor(total / 60)}:${pad(total % 60)} /km`;
}

export function runPace(run: Pick<Run, "distanceM" | "durationS">): string {
  return formatPace(paceSeconds(run.distanceM, run.durationS));
}

// "sabato 21 dicembre, 08:30"
export function formatRunDate(iso: string): string {
  return new Intl.DateTimeFormat("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

// Lunedì 00:00 della settimana di "date"
export function startOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = (d.getDay() + 6) % 7; // lunedì = 0
  d.setDate(d.getDate() - day);
  return d;
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// "dicembre 2026" → "Dicembre 2026"
export function monthLabel(date: Date): string {
  return capitalize(new Intl.DateTimeFormat("it-IT", { month: "long", year: "numeric" }).format(date));
}

export type RunTotals = { count: number; meters: number; seconds: number };

export function totals(runs: Run[]): RunTotals {
  return runs.reduce(
    (acc, r) => ({ count: acc.count + 1, meters: acc.meters + r.distanceM, seconds: acc.seconds + r.durationS }),
    { count: 0, meters: 0, seconds: 0 },
  );
}

// Età dalla data di nascita "AAAA-MM-GG"
export function ageFrom(birthDate: string, now: Date = new Date()): number {
  const birth = new Date(birthDate);
  let age = now.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

// Zone di frequenza cardiaca in % della FC massima (Z1 50-60, Z2 60-70, Z3 70-80, Z4 80-90, Z5 90+)
export function hrZone(avgHr: number, maxHr: number): { zone: number; percent: number } {
  const percent = Math.round((avgHr / maxHr) * 100);
  const zone = percent < 60 ? 1 : percent < 70 ? 2 : percent < 80 ? 3 : percent < 90 ? 4 : 5;
  return { zone, percent };
}
