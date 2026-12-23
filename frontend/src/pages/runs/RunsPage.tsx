import { Link } from "react-router";
import { Plus, RefreshCw } from "lucide-react";
import { formatDuration, formatKm, formatPace, monthLabel, paceSeconds, runPace, startOfWeek, totals } from "../../runs/format.ts";
import { runTypeLabel } from "../../runs/types.ts";
import type { Run } from "../../runs/types.ts";
import { useRuns } from "../../runs/useRuns.ts";
import styles from "./runs.module.css";

// Raggruppo le corse per mese (sono già ordinate dalla più recente)
function groupByMonth(runs: Run[]): { key: string; label: string; runs: Run[] }[] {
  const groups: { key: string; label: string; runs: Run[] }[] = [];
  for (const run of runs) {
    const date = new Date(run.startedAt);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    let group = groups.at(-1);
    if (!group || group.key !== key) {
      group = { key, label: monthLabel(date), runs: [] };
      groups.push(group);
    }
    group.runs.push(run);
  }
  return groups;
}

export function RunsPage() {
  const { runs, pending, loading } = useRuns();
  const now = new Date();
  const weekStart = startOfWeek(now);
  const week = runs.filter((r) => new Date(r.startedAt) >= weekStart);
  const month = runs.filter((r) => {
    const d = new Date(r.startedAt);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });

  return (
    <section>
      <header className={styles.header}>
        <h1 className={styles.title}>Corsa</h1>
        <Link to="/corsa/nuova" className={styles.primary}>
          <Plus size={18} aria-hidden="true" /> Nuova corsa
        </Link>
      </header>

      <div className={styles.summary}>
        <Summary label="Questa settimana" runs={week} />
        <Summary label={monthLabel(now)} runs={month} />
      </div>

      {loading && <p className={styles.muted}>Carico le corse…</p>}

      {!loading && runs.length === 0 && (
        <div className={styles.empty}>
          <p>Nessuna corsa registrata.</p>
          <p className={styles.muted}>Aggiungila dal pulsante qui sopra, oppure scrivi al coach: "ho corso 8 km in 42 minuti".</p>
        </div>
      )}

      {groupByMonth(runs).map((group) => (
        <div key={group.key} className={styles.group}>
          <h2 className={styles.groupTitle}>
            {group.label} <span>· {formatKm(totals(group.runs).meters)}</span>
          </h2>
          <ul className={styles.list}>
            {group.runs.map((run) => (
              <li key={run.id}>
                <RunRow run={run} pending={pending.has(run.id)} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function Summary({ label, runs }: { label: string; runs: Run[] }) {
  const t = totals(runs);
  return (
    <div className={styles.card}>
      <p className={styles.cardLabel}>{label}</p>
      <p className={styles.big}>{formatKm(t.meters)}</p>
      <p className={styles.muted}>
        {t.count} {t.count === 1 ? "uscita" : "uscite"} · {formatDuration(t.seconds)}
        {t.meters > 0 && ` · ${formatPace(paceSeconds(t.meters, t.seconds))}`}
      </p>
    </div>
  );
}

function RunRow({ run, pending }: { run: Run; pending: boolean }) {
  const date = new Date(run.startedAt);
  return (
    <Link to={`/corsa/${run.id}`} className={styles.row}>
      <span className={styles.day}>
        <strong>{date.getDate()}</strong>
        {new Intl.DateTimeFormat("it-IT", { weekday: "short" }).format(date)}
      </span>
      <span className={styles.rowMain}>
        <span className={styles.badge} data-type={run.type}>
          {runTypeLabel(run.type)}
        </span>
        <strong>{formatKm(run.distanceM)}</strong>
        <span className={styles.muted}>
          {formatDuration(run.durationS)} · {runPace(run)}
          {run.avgHr ? ` · ${run.avgHr} bpm` : ""}
        </span>
      </span>
      {pending && (
        <span className={styles.pending} title="In attesa di sincronizzazione">
          <RefreshCw size={16} aria-label="In attesa di sincronizzazione" />
        </span>
      )}
    </Link>
  );
}
