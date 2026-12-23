import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { useAuth } from "../../auth/useAuth.ts";
import { ageFrom, formatDuration, formatKm, formatRunDate, hrZone, runPace } from "../../runs/format.ts";
import { deleteRun } from "../../runs/runStore.ts";
import { RPE_LABELS, runTypeLabel, surfaceLabel, weatherLabel } from "../../runs/types.ts";
import { useRun, useRuns } from "../../runs/useRuns.ts";
import form from "../../styles/forms.module.css";
import styles from "./runs.module.css";

const SOURCE_LABEL = { manuale: "inserita a mano", coach: "registrata dal coach", gpx: "importata da file", strava: "da Strava" };

export function RunDetailPage() {
  const { id } = useParams();
  const { run, loading } = useRun(id);
  const { pending } = useRuns();
  const { state } = useAuth();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);

  if (loading) return <p className={styles.muted}>Carico la corsa…</p>;

  if (!run) {
    return (
      <section>
        <h1 className={styles.title}>Corsa non trovata</h1>
        <p className={styles.muted}>Se l'hai appena creata da un altro dispositivo, attendi qualche secondo la sincronizzazione.</p>
        <Link to="/corsa" className={form.buttonSecondary}>
          Torna alle corse
        </Link>
      </section>
    );
  }

  // FC massima: quella del profilo, altrimenti la stima di Tanaka
  const profile = state.status === "authenticated" ? state.profile : null;
  const maxHr = profile ? (profile.maxHr ?? Math.round(208 - 0.7 * ageFrom(profile.birthDate))) : null;
  const zone = run.avgHr && maxHr ? hrZone(run.avgHr, maxHr) : null;

  const details: [string, string][] = [
    ["Superficie", surfaceLabel(run.surface)],
    ["FC massima", run.maxHr ? `${run.maxHr} bpm` : "—"],
    ["Cadenza", run.cadenceSpm ? `${run.cadenceSpm} passi/min` : "—"],
    ["Dislivello +", run.elevationGainM !== null ? `${run.elevationGainM} m` : "—"],
    ["Fatica (RPE)", run.rpe ? `${run.rpe}/10 · ${RPE_LABELS[run.rpe]}` : "—"],
    [
      "Meteo",
      [run.weather ? weatherLabel(run.weather) : null, run.temperatureC !== null ? `${run.temperatureC} °C` : null]
        .filter(Boolean)
        .join(", ") || "—",
    ],
  ];
  if (run.type === "gara") {
    details.unshift(["Gara", [run.raceName, run.raceDistanceM ? formatKm(run.raceDistanceM) : null].filter(Boolean).join(" · ") || "—"]);
  }

  async function handleDelete() {
    if (!run) return;
    await deleteRun(run);
    navigate("/corsa", { replace: true });
  }

  return (
    <section className={styles.detail}>
      <Link to="/corsa" className={styles.back}>
        <ArrowLeft size={16} aria-hidden="true" /> Corse
      </Link>

      <header className={styles.hero}>
        <span className={styles.badge} data-type={run.type}>
          {runTypeLabel(run.type)}
        </span>
        <p className={styles.heroDate}>{formatRunDate(run.startedAt)}</p>
        <div className={styles.heroStats}>
          <Stat label="Distanza" value={formatKm(run.distanceM)} />
          <Stat label="Durata" value={formatDuration(run.durationS)} />
          <Stat label="Passo" value={runPace(run)} />
          <Stat
            label={zone ? `FC media · Z${zone.zone}` : "FC media"}
            value={run.avgHr ? `${run.avgHr} bpm` : "—"}
            hint={zone ? `${zone.percent}% della FC max (${maxHr} bpm)` : undefined}
          />
        </div>
      </header>

      <dl className={styles.details}>
        {details.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {run.notes && <p className={styles.noteBox}>{run.notes}</p>}

      <p className={styles.muted}>
        Corsa {SOURCE_LABEL[run.source]}
        {pending.has(run.id) && (
          <>
            {" · "}
            <RefreshCw size={14} aria-hidden="true" /> in attesa di sincronizzazione
          </>
        )}
      </p>

      <div className={styles.actions}>
        <Link to={`/corsa/${run.id}/modifica`} className={form.buttonSecondary}>
          <Pencil size={16} aria-hidden="true" /> Modifica
        </Link>
        {confirming ? (
          <button type="button" className={styles.danger} onClick={() => void handleDelete()}>
            <Trash2 size={16} aria-hidden="true" /> Conferma eliminazione
          </button>
        ) : (
          <button type="button" className={styles.dangerGhost} onClick={() => setConfirming(true)}>
            <Trash2 size={16} aria-hidden="true" /> Elimina
          </button>
        )}
      </div>
    </section>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className={styles.stat}>
      <span>{label}</span>
      <strong>{value}</strong>
      {hint && <small>{hint}</small>}
    </div>
  );
}
