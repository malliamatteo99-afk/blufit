import { useState } from "react";
import type { ReactNode } from "react";
import { Shuffle } from "lucide-react";
import { Avatar } from "../avatar/Avatar.tsx";
import {
  ACCESSORIES, BEARD_STYLES, CLOTH_COLORS, HAIR_COLORS, HAIR_STYLES, SKIN_TONES, TOP_STYLES, randomAvatar,
} from "../avatar/options.ts";
import type { AvatarConfig, Choice } from "../avatar/options.ts";
import { useCoachSettings } from "../coach/useCoachSettings.ts";
import type { CoachSettings } from "../coach/useCoachSettings.ts";
import { ApiError } from "../lib/api.ts";
import { cls } from "../lib/cls.ts";
import form from "../styles/forms.module.css";
import styles from "./CoachEditorPage.module.css";

export function CoachEditorPage() {
  const { settings, save } = useCoachSettings();
  const [draft, setDraft] = useState<CoachSettings | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const current = draft ?? settings;
  const avatar = current.avatar;

  function update<K extends keyof AvatarConfig>(key: K, value: AvatarConfig[K]) {
    setMessage(null);
    setDraft({ ...current, avatar: { ...avatar, [key]: value } });
  }

  async function handleSave() {
    setBusy(true);
    setMessage(null);
    try {
      await save({ ...current, name: current.name.trim() || "Blu" });
      setDraft(null);
      setMessage({ ok: true, text: "Salvato! Ecco il tuo coach." });
    } catch (err) {
      setMessage({ ok: false, text: err instanceof ApiError ? err.message : "Server non raggiungibile" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h1 className={styles.title}>Il tuo coach</h1>
      <p className={styles.subtitle}>Scegli nome e aspetto: lo vedrai in Home e nella chat.</p>

      <div className={styles.layout}>
        {/* Anteprima */}
        <div className={styles.preview}>
          <Avatar config={avatar} mood="felice" size={260} title={current.name} />
          <p className={styles.previewName}>{current.name || "Blu"}</p>
          <button
            type="button"
            className={form.buttonSecondary}
            onClick={() => setDraft({ ...current, avatar: randomAvatar() })}
          >
            <Shuffle size={16} aria-hidden="true" /> Sorprendimi
          </button>
        </div>

        {/* Scelte */}
        <div className={styles.controls}>
          <label className={form.field}>
            <span className={form.label}>Nome del coach</span>
            <input
              className={form.input}
              maxLength={20}
              value={current.name}
              onChange={(event) => setDraft({ ...current, name: event.target.value })}
            />
          </label>

          <Group title="Carnagione">
            <Swatches colors={SKIN_TONES} value={avatar.skin} onChange={(v) => update("skin", v)} />
          </Group>

          <Group title="Capelli">
            <Chips choices={HAIR_STYLES} value={avatar.hair} onChange={(v) => update("hair", v)} />
            <Swatches colors={HAIR_COLORS} value={avatar.hairColor} onChange={(v) => update("hairColor", v)} />
          </Group>

          <Group title="Barba">
            <Chips choices={BEARD_STYLES} value={avatar.beard} onChange={(v) => update("beard", v)} />
          </Group>

          <Group title="Maglia">
            <Chips choices={TOP_STYLES} value={avatar.topStyle} onChange={(v) => update("topStyle", v)} />
            <Swatches colors={CLOTH_COLORS} value={avatar.top} onChange={(v) => update("top", v)} />
            <label className={styles.check}>
              <input type="checkbox" checked={avatar.logo} onChange={(e) => update("logo", e.target.checked)} />
              Logo BluFit sul petto
            </label>
          </Group>

          <Group title="Pantaloncini">
            <Swatches colors={CLOTH_COLORS} value={avatar.shorts} onChange={(v) => update("shorts", v)} />
          </Group>

          <Group title="Scarpe">
            <Swatches colors={CLOTH_COLORS} value={avatar.shoes} onChange={(v) => update("shoes", v)} />
          </Group>

          <Group title="Accessorio">
            <Chips choices={ACCESSORIES} value={avatar.accessory} onChange={(v) => update("accessory", v)} />
            {avatar.accessory !== "nessuno" && avatar.accessory !== "occhiali" && (
              <Swatches
                colors={CLOTH_COLORS}
                value={avatar.accessoryColor}
                onChange={(v) => update("accessoryColor", v)}
              />
            )}
          </Group>

          {message && (
            <p className={message.ok ? styles.success : form.error} role="status">
              {message.text}
            </p>
          )}

          <button type="button" className={form.button} disabled={busy || !draft} onClick={() => void handleSave()}>
            {busy ? "Salvataggio…" : draft ? "Salva il coach" : "Nessuna modifica"}
          </button>
        </div>
      </div>
    </section>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className={styles.group}>
      <legend className={form.label}>{title}</legend>
      {children}
    </fieldset>
  );
}

function Chips<T extends string>({
  choices,
  value,
  onChange,
}: {
  choices: Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className={styles.chips}>
      {choices.map((choice) => (
        <button
          key={choice.value}
          type="button"
          className={cls(styles.chip, value === choice.value && styles.chipActive)}
          aria-pressed={value === choice.value}
          onClick={() => onChange(choice.value)}
        >
          {choice.label}
        </button>
      ))}
    </div>
  );
}

function Swatches({
  colors,
  value,
  onChange,
}: {
  colors: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className={styles.swatches}>
      {colors.map((color) => (
        <button
          key={color}
          type="button"
          className={cls(styles.swatch, value === color && styles.swatchActive)}
          style={{ background: color }}
          aria-label={`Colore ${color}`}
          aria-pressed={value === color}
          onClick={() => onChange(color)}
        />
      ))}
    </div>
  );
}