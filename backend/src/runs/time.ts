// Fuso orario dell'app: le date "a parole" (oggi, alle 7:30) sono sempre ora italiana
export const TIME_ZONE = "Europe/Rome";

// Minuti di differenza tra l'ora italiana e UTC in quel momento (+60 d'inverno, +120 d'estate)
function offsetMinutes(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return Math.round((asUtc - date.getTime()) / 60000);
}

// "2026-12-23" + "07:30" (ora italiana) → Date
export function romeToDate(day: string, time: string): Date | null {
  const [y, mo, d] = day.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  if ([y, mo, d, h, mi].some((n) => n === undefined || !Number.isFinite(n))) return null;
  const guess = Date.UTC(y!, mo! - 1, d!, h!, mi!);
  return new Date(guess - offsetMinutes(new Date(guess)) * 60000);
}

// Oggi in Italia, come "AAAA-MM-GG", e ora come "HH:MM"
export function romeToday(now: Date = new Date()): { day: string; time: string } {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(now);
  const time = new Intl.DateTimeFormat("it-IT", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now);
  return { day, time };
}

export function formatRomeDate(date: Date): string {
  return new Intl.DateTimeFormat("it-IT", {
    timeZone: TIME_ZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}
