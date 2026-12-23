import { db } from "../db.ts";
import { formatDuration, formatKm, formatPace, paceSeconds } from "./format.ts";
import { formatRomeDate } from "./time.ts";

const DAY_MS = 24 * 60 * 60 * 1000;

// Riassunto delle ultime 4 settimane di corsa, da mettere nel prompt del coach
export async function recentRunsSummary(userId: string, now: Date = new Date()): Promise<string> {
  const since = new Date(now.getTime() - 28 * DAY_MS);
  const runs = await db.run.findMany({
    where: { userId, deletedAt: null, startedAt: { gte: since } },
    orderBy: { startedAt: "desc" },
  });
  if (runs.length === 0) return "Nessuna corsa registrata nelle ultime 4 settimane.";

  const lines = runs.slice(0, 10).map((run) => {
    const extra = [
      run.avgHr ? `FC media ${run.avgHr} bpm` : null,
      run.rpe ? `RPE ${run.rpe}` : null,
      run.elevationGainM ? `D+ ${run.elevationGainM} m` : null,
    ].filter(Boolean);
    return `- ${formatRomeDate(run.startedAt)}, ${run.type}: ${formatKm(run.distanceM)} in ${formatDuration(run.durationS)} (${formatPace(paceSeconds(run.distanceM, run.durationS))})${extra.length ? `, ${extra.join(", ")}` : ""}`;
  });

  // Volume per settimana (0 = ultimi 7 giorni)
  const weeks = [0, 1, 2, 3].map((w) => {
    const from = now.getTime() - (w + 1) * 7 * DAY_MS;
    const to = now.getTime() - w * 7 * DAY_MS;
    const inWeek = runs.filter((r) => r.startedAt.getTime() > from && r.startedAt.getTime() <= to);
    const meters = inWeek.reduce((sum, r) => sum + r.distanceM, 0);
    return `${w === 0 ? "ultimi 7 giorni" : `${w} settimane fa`}: ${formatKm(meters)} in ${inWeek.length} uscite`;
  });

  return `Ultime corse (dalla più recente):\n${lines.join("\n")}\nVolume settimanale: ${weeks.join("; ")}.`;
}
