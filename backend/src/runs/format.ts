const kmFormat = new Intl.NumberFormat("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const pad = (n: number) => String(n).padStart(2, "0");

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

// 275 → "4:35/km"
export function formatPace(secondsPerKm: number): string {
  const total = Math.round(secondsPerKm);
  return `${Math.floor(total / 60)}:${pad(total % 60)}/km`;
}

// "42", "42:30", "1:02:05" → secondi (null se non valido)
export function parseDuration(text: string): number | null {
  const parts = text.trim().replace(",", ".").split(":").map(Number);
  if (parts.length === 0 || parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  if (parts.length === 1) return Math.round(parts[0]! * 60); // solo minuti
  if (parts.length === 2) return Math.round(parts[0]! * 60 + parts[1]!);
  if (parts.length === 3) return Math.round(parts[0]! * 3600 + parts[1]! * 60 + parts[2]!);
  return null;
}
