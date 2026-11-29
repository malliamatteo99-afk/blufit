import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../auth/useAuth.ts";
import type { Sex } from "../auth/types.ts";
import { ApiError } from "../lib/api.ts";
import { cls } from "../lib/cls.ts";
import page from "./AuthPage.module.css";
import form from "../styles/forms.module.css";

function ageFrom(birthDate: string): number | null {
  if (!birthDate) return null;
  const birth = new Date(birthDate);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    now.getMonth() < birth.getMonth() ||
    (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return Number.isFinite(age) && age > 0 ? age : null;
}

const SEX_OPTIONS: { value: Sex; label: string }[] = [
  { value: "M", label: "Maschio" },
  { value: "F", label: "Femmina" },
];

export function ProfilePage() {
  const { state, saveProfile } = useAuth();
  const navigate = useNavigate();
  const existing = state.status === "authenticated" ? state.profile : null;
  const firstTime = existing === null;

  const [birthDate, setBirthDate] = useState(existing?.birthDate ?? "");
  const [sex, setSex] = useState<Sex | null>(existing?.sex ?? null);
  const [height, setHeight] = useState(existing ? String(existing.heightCm) : "");
  const [restingHr, setRestingHr] = useState(existing?.restingHr != null ? String(existing.restingHr) : "");
  const [maxHr, setMaxHr] = useState(existing?.maxHr != null ? String(existing.maxHr) : "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const age = ageFrom(birthDate);
  const estimatedMaxHr = age !== null ? Math.round(208 - 0.7 * age) : null;
  const today = new Date().toISOString().slice(0, 10);

  async function handleSave() {
    setError(null);
    if (!birthDate || !sex || !height) {
      setError("Compila data di nascita, sesso e altezza");
      return;
    }
    setBusy(true);
    try {
      await saveProfile({
        birthDate,
        sex,
        heightCm: Number(height),
        restingHr: restingHr ? Number(restingHr) : null,
        maxHr: maxHr ? Number(maxHr) : null,
      });
      navigate(firstTime ? "/" : "/impostazioni", { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Server non raggiungibile");
      setBusy(false);
    }
  }

  return (
    <div className={page.page}>
      <div className={cls(page.card, page.cardWide)}>
        <div className={page.brand}>
          Blu<span>Fit</span>
        </div>
        <h1 className={page.title}>{firstTime ? "Benvenuto! Parlami di te" : "Il tuo profilo"}</h1>
        <p className={page.subtitle}>
          Questi dati servono per zone cardio, calorie e stima dell'alcol nel sangue.
        </p>

        <form
          className={form.form}
          onSubmit={(event) => {
            event.preventDefault();
            void handleSave();
          }}
        >
          <label className={form.field}>
            <span className={form.label}>Data di nascita</span>
            <input
              className={form.input}
              type="date"
              max={today}
              required
              value={birthDate}
              onChange={(event) => setBirthDate(event.target.value)}
            />
          </label>

          <div className={form.field}>
            <span className={form.label}>Sesso biologico</span>
            <div className={form.segmented}>
              {SEX_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={cls(form.segment, sex === option.value && form.segmentActive)}
                  aria-pressed={sex === option.value}
                  onClick={() => setSex(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <label className={form.field}>
            <span className={form.label}>Altezza (cm)</span>
            <input
              className={form.input}
              type="number"
              inputMode="numeric"
              min={100}
              max={250}
              required
              value={height}
              onChange={(event) => setHeight(event.target.value)}
            />
          </label>

          <div className={form.row}>
            <label className={form.field}>
              <span className={form.label}>FC a riposo</span>
              <input
                className={form.input}
                type="number"
                inputMode="numeric"
                min={25}
                max={120}
                placeholder="es. 55"
                value={restingHr}
                onChange={(event) => setRestingHr(event.target.value)}
              />
              <span className={form.hint}>Facoltativa · battiti/min</span>
            </label>

            <label className={form.field}>
              <span className={form.label}>FC massima</span>
              <input
                className={form.input}
                type="number"
                inputMode="numeric"
                min={100}
                max={240}
                placeholder={estimatedMaxHr ? `stima ${estimatedMaxHr}` : "es. 190"}
                value={maxHr}
                onChange={(event) => setMaxHr(event.target.value)}
              />
              <span className={form.hint}>Facoltativa · se vuota useremo la stima</span>
            </label>
          </div>

          {error && (
            <p className={form.error} role="alert">
              {error}
            </p>
          )}

          <button className={form.button} type="submit" disabled={busy}>
            {busy ? "Salvataggio…" : firstTime ? "Inizia" : "Salva"}
          </button>
        </form>
      </div>
    </div>
  );
}