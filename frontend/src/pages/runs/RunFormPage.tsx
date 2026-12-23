import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { cls } from "../../lib/cls.ts";
import { formatPace, paceSeconds } from "../../runs/format.ts";
import { saveRun } from "../../runs/runStore.ts";
import {
  RACE_DISTANCES, RPE_LABELS, RUN_TYPE_OPTIONS, SURFACE_OPTIONS, WEATHER_OPTIONS,
} from "../../runs/types.ts";
import type { Run, RunType, Surface, Weather } from "../../runs/types.ts";
import { useRun } from "../../runs/useRuns.ts";
import form from "../../styles/forms.module.css";
import styles from "./runs.module.css";

// Nel modulo tengo tutto come testo; converto solo al salvataggio
type FormState = {
  date: string;
  time: string;
  type: RunType;
  surface: Surface;
  distanceKm: string;
  hours: string;
  minutes: string;
  seconds: string;
  elevation: string;
  avgHr: string;
  maxHr: string;
  cadence: string;
  rpe: number | null;
  weather: Weather | null;
  temperature: string;
  raceName: string;
  raceDistanceM: number | null;
  notes: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

function localDate(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function localTime(d: Date) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function emptyForm(): FormState {
  const now = new Date();
  return {
    date: localDate(now), time: localTime(now), type: "facile", surface: "strada",
    distanceKm: "", hours: "", minutes: "", seconds: "",
    elevation: "", avgHr: "", maxHr: "", cadence: "", rpe: null,
    weather: null, temperature: "", raceName: "", raceDistanceM: null, notes: "",
  };
}

function fromRun(run: Run): FormState {
  const start = new Date(run.startedAt);
  const text = (n: number | null) => (n === null ? "" : String(n));
  return {
    date: localDate(start),
    time: localTime(start),
    type: run.type,
    surface: run.surface,
    distanceKm: String(run.distanceM / 1000).replace(".", ","),
    hours: String(Math.floor(run.durationS / 3600) || ""),
    minutes: String(Math.floor((run.durationS % 3600) / 60)),
    seconds: String(run.durationS % 60),
    elevation: text(run.elevationGainM),
    avgHr: text(run.avgHr),
    maxHr: text(run.maxHr),
    cadence: text(run.cadenceSpm),
    rpe: run.rpe,
    weather: run.weather,
    temperature: text(run.temperatureC),
    raceName: run.raceName ?? "",
    raceDistanceM: run.raceDistanceM,
    notes: run.notes ?? "",
  };
}

// "8,5" → 8.5; "" → null
function toNumber(value: string): number | null {
  const t = value.trim().replace(",", ".");
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

function toInt(value: string): number | null {
  const n = toNumber(value);
  return n === null ? null : Math.round(n);
}

function durationOf(f: FormState): number {
  return (toInt(f.hours) ?? 0) * 3600 + (toInt(f.minutes) ?? 0) * 60 + (toInt(f.seconds) ?? 0);
}

export function RunFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const { run, loading } = useRun(id);
  const navigate = useNavigate();
  const [f, setF] = useState<FormState | null>(editing ? null : emptyForm());
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // In modifica: riempio il modulo appena la corsa è caricata
  useEffect(() => {
    if (editing && run && f === null) setF(fromRun(run));
  }, [editing, run, f]);

  if (editing && loading) return <p className={styles.muted}>Carico la corsa…</p>;
  if (editing && !run) return <p className={styles.muted}>Corsa non trovata.</p>;
  if (!f) return null;

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setF({ ...f, [key]: value });

  const km = toNumber(f.distanceKm);
  const duration = durationOf(f);
  const pace = km && km > 0 && duration > 0 ? formatPace(paceSeconds(km * 1000, duration)) : "—";

  async function handleSave(form: FormState) {
    setError(null);
    const distance = toNumber(form.distanceKm);
    const seconds = durationOf(form);
    const startedAt = new Date(`${form.date}T${form.time || "00:00"}`);
    if (!distance || distance <= 0) return setError("Inserisci la distanza");
    if (seconds <= 0) return setError("Inserisci la durata");
    if (Number.isNaN(startedAt.getTime())) return setError("Data o ora non valide");

    const avgHr = toInt(form.avgHr);
    const maxHr = toInt(form.maxHr);
    if (avgHr !== null && (avgHr < 30 || avgHr > 250)) return setError("FC media fuori scala (30-250)");
    if (maxHr !== null && (maxHr < 30 || maxHr > 250)) return setError("FC massima fuori scala (30-250)");
    if (avgHr !== null && maxHr !== null && avgHr > maxHr) return setError("La FC media non può superare la massima");

    setBusy(true);
    const saved = await saveRun({
      id: run?.id ?? crypto.randomUUID(),
      startedAt: startedAt.toISOString(),
      type: form.type,
      surface: form.surface,
      distanceM: Math.round(distance * 1000),
      durationS: seconds,
      elevationGainM: toInt(form.elevation),
      avgHr,
      maxHr,
      cadenceSpm: toInt(form.cadence),
      rpe: form.rpe,
      temperatureC: toInt(form.temperature),
      weather: form.weather,
      raceName: form.type === "gara" && form.raceName.trim() ? form.raceName.trim() : null,
      raceDistanceM: form.type === "gara" ? form.raceDistanceM : null,
      notes: form.notes.trim() || null,
      source: run?.source ?? "manuale",
      updatedAt: new Date().toISOString(),
      deletedAt: null,
    });
    navigate(`/corsa/${saved.id}`, { replace: true });
  }

  return (
    <section className={styles.formPage}>
      <h1 className={styles.title}>{editing ? "Modifica corsa" : "Nuova corsa"}</h1>

      <form
        className={form.form}
        onSubmit={(event) => {
          event.preventDefault();
          void handleSave(f);
        }}
      >
        <div className={form.row}>
          <label className={form.field}>
            <span className={form.label}>Giorno</span>
            <input className={form.input} type="date" required value={f.date} onChange={(e) => set("date", e.target.value)} />
          </label>
          <label className={form.field}>
            <span className={form.label}>Ora</span>
            <input className={form.input} type="time" value={f.time} onChange={(e) => set("time", e.target.value)} />
          </label>
        </div>

        <fieldset className={styles.fieldset}>
          <legend className={form.label}>Tipo</legend>
          {(["Base", "Qualità", "Gara"] as const).map((group) => (
            <div key={group} className={styles.chips}>
              <span className={styles.chipGroup}>{group}</span>
              {RUN_TYPE_OPTIONS.filter((o) => o.group === group).map((option) => (
                <Chip key={option.value} active={f.type === option.value} onClick={() => set("type", option.value)}>
                  {option.label}
                </Chip>
              ))}
            </div>
          ))}
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend className={form.label}>Superficie</legend>
          <div className={styles.chips}>
            {SURFACE_OPTIONS.map((option) => (
              <Chip key={option.value} active={f.surface === option.value} onClick={() => set("surface", option.value)}>
                {option.label}
              </Chip>
            ))}
          </div>
        </fieldset>

        {f.type === "gara" && (
          <fieldset className={styles.fieldset}>
            <legend className={form.label}>Gara</legend>
            <input
              className={form.input}
              placeholder="Nome della gara (es. Milano 21)"
              value={f.raceName}
              onChange={(e) => set("raceName", e.target.value)}
            />
            <div className={styles.chips}>
              {RACE_DISTANCES.map((d) => (
                <Chip
                  key={d.meters}
                  active={f.raceDistanceM === d.meters}
                  onClick={() => set("raceDistanceM", f.raceDistanceM === d.meters ? null : d.meters)}
                >
                  {d.label}
                </Chip>
              ))}
            </div>
          </fieldset>
        )}

        <div className={form.row}>
          <label className={form.field}>
            <span className={form.label}>Distanza (km)</span>
            <input
              className={form.input}
              inputMode="decimal"
              placeholder="es. 10,2"
              required
              value={f.distanceKm}
              onChange={(e) => set("distanceKm", e.target.value)}
            />
          </label>
          <div className={form.field}>
            <span className={form.label}>Passo medio</span>
            <span className={styles.pacePreview}>{pace}</span>
          </div>
        </div>

        <div className={form.field}>
          <span className={form.label}>Durata</span>
          <div className={styles.duration}>
            <NumberBox label="ore" value={f.hours} onChange={(v) => set("hours", v)} />
            <NumberBox label="min" value={f.minutes} onChange={(v) => set("minutes", v)} />
            <NumberBox label="sec" value={f.seconds} onChange={(v) => set("seconds", v)} />
          </div>
        </div>

        <div className={styles.grid3}>
          <NumberField label="FC media (bpm)" value={f.avgHr} onChange={(v) => set("avgHr", v)} />
          <NumberField label="FC max (bpm)" value={f.maxHr} onChange={(v) => set("maxHr", v)} />
          <NumberField label="Cadenza (passi/min)" value={f.cadence} onChange={(v) => set("cadence", v)} />
          <NumberField label="Dislivello + (m)" value={f.elevation} onChange={(v) => set("elevation", v)} />
          <NumberField label="Temperatura (°C)" value={f.temperature} onChange={(v) => set("temperature", v)} />
        </div>

        <fieldset className={styles.fieldset}>
          <legend className={form.label}>
            Fatica percepita (RPE){f.rpe ? `: ${f.rpe} · ${RPE_LABELS[f.rpe]}` : ""}
          </legend>
          <div className={styles.rpe}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <button
                key={n}
                type="button"
                className={cls(styles.rpeButton, f.rpe === n && styles.rpeActive)}
                aria-pressed={f.rpe === n}
                onClick={() => set("rpe", f.rpe === n ? null : n)}
              >
                {n}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend className={form.label}>Meteo</legend>
          <div className={styles.chips}>
            {WEATHER_OPTIONS.map((option) => (
              <Chip
                key={option.value}
                active={f.weather === option.value}
                onClick={() => set("weather", f.weather === option.value ? null : option.value)}
              >
                {option.label}
              </Chip>
            ))}
          </div>
        </fieldset>

        <label className={form.field}>
          <span className={form.label}>Note</span>
          <textarea
            className={cls(form.input, styles.notes)}
            rows={3}
            placeholder="Sensazioni, percorso, ripetute fatte…"
            value={f.notes}
            onChange={(e) => set("notes", e.target.value)}
          />
        </label>

        {error && (
          <p className={form.error} role="alert">
            {error}
          </p>
        )}

        <button className={form.button} type="submit" disabled={busy}>
          {busy ? "Salvataggio…" : editing ? "Salva modifiche" : "Salva corsa"}
        </button>
      </form>
    </section>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" className={cls(styles.chip, active && styles.chipActive)} aria-pressed={active} onClick={onClick}>
      {children}
    </button>
  );
}

function NumberBox({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className={styles.numberBox}>
      <input className={form.input} inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value)} />
      <span>{label}</span>
    </label>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className={form.field}>
      <span className={form.label}>{label}</span>
      <input className={form.input} inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
