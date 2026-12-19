import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api.ts";
import { DEFAULT_AVATAR } from "../avatar/options.ts";
import type { AvatarConfig } from "../avatar/options.ts";

export type CoachSettings = {
  name: string;
  avatar: AvatarConfig;
};

type ApiSettings = { name: string; avatar: Partial<AvatarConfig> | null };

const CACHE_KEY = "blufit:coach";
const DEFAULT_SETTINGS: CoachSettings = { name: "Blu", avatar: DEFAULT_AVATAR };

function normalize(data: ApiSettings): CoachSettings {
  // Unisco con il predefinito: se un giorno aggiungiamo opzioni nuove, i vecchi avatar restano validi
  return { name: data.name, avatar: { ...DEFAULT_AVATAR, ...data.avatar } };
}

function readCache(): CoachSettings | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as CoachSettings) : null;
  } catch {
    return null;
  }
}

function writeCache(settings: CoachSettings): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(settings));
  } catch {
    // archivio non disponibile: pazienza
  }
}

export function useCoachSettings() {
  const [settings, setSettings] = useState<CoachSettings>(() => readCache() ?? DEFAULT_SETTINGS);

  useEffect(() => {
    api<ApiSettings>("/coach/settings")
      .then((data) => {
        const next = normalize(data);
        writeCache(next);
        setSettings(next);
      })
      .catch(() => {
        // offline: resta la copia salvata
      });
  }, []);

  const save = useCallback(async (next: CoachSettings) => {
    const data = await api<ApiSettings>("/coach/settings", { method: "PUT", body: next });
    const saved = normalize(data);
    writeCache(saved);
    setSettings(saved);
  }, []);

  return { settings, save };
}