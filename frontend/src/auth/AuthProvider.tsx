import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ApiError, api } from "../lib/api.ts";
import { clearLocalData } from "../lib/localDb.ts";
import { AuthContext } from "./authContext.ts";
import type { AuthState, Me, Profile } from "./types.ts";

// Ultimo utente collegato, per aprire l'app anche offline (nessun segreto: solo nome, email, profilo)
const ME_CACHE_KEY = "blufit:me";

function readCachedMe(): Me | null {
  try {
    const raw = localStorage.getItem(ME_CACHE_KEY);
    return raw ? (JSON.parse(raw) as Me) : null;
  } catch {
    return null;
  }
}

function writeCachedMe(me: Me | null): void {
  try {
    if (me) localStorage.setItem(ME_CACHE_KEY, JSON.stringify(me));
    else localStorage.removeItem(ME_CACHE_KEY);
  } catch {
    // archivio del browser non disponibile (es. navigazione privata): pazienza
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: "loading" });

  // All'avvio: ho già una sessione valida?
  useEffect(() => {
    api<Me>("/auth/me")
      .then((me) => {
        writeCachedMe(me);
        setState({ status: "authenticated", ...me });
      })
      .catch((err: unknown) => {
        // 401 = sessione non valida → serve il login
        if (err instanceof ApiError && err.status === 401) {
          writeCachedMe(null);
          void clearLocalData();
          setState({ status: "anonymous" });
          return;
        }
        // Rete assente o backend spento → entro con l'ultimo utente noto, se c'è
        const cached = readCachedMe();
        setState(cached ? { status: "authenticated", ...cached } : { status: "anonymous" });
      });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const me = await api<Me>("/auth/login", { method: "POST", body: { email, password } });
    writeCachedMe(me);
    setState({ status: "authenticated", ...me });
  }, []);

  const logout = useCallback(async () => {
    await api<null>("/auth/logout", { method: "POST" }).catch(() => null);
    writeCachedMe(null);
    await clearLocalData().catch(() => null);
    setState({ status: "anonymous" });
  }, []);

  const saveProfile = useCallback(async (input: Profile) => {
    const profile = await api<Profile>("/profile", { method: "PUT", body: input });
    setState((prev) => {
      if (prev.status !== "authenticated") return prev;
      writeCachedMe({ user: prev.user, profile });
      return { ...prev, profile };
    });
  }, []);

  const value = useMemo(
    () => ({ state, login, logout, saveProfile }),
    [state, login, logout, saveProfile],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}