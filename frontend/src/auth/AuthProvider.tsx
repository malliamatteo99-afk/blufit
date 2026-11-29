import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { api } from "../lib/api.ts";
import { AuthContext } from "./authContext.ts";
import type { AuthState, Me, Profile } from "./types.ts";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: "loading" });

  // All'avvio: ho già un cookie valido?
  useEffect(() => {
    api<Me>("/auth/me")
      .then((me) => setState({ status: "authenticated", ...me }))
      .catch(() => setState({ status: "anonymous" }));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const me = await api<Me>("/auth/login", { method: "POST", body: { email, password } });
    setState({ status: "authenticated", ...me });
  }, []);

  const logout = useCallback(async () => {
    await api<null>("/auth/logout", { method: "POST" }).catch(() => null);
    setState({ status: "anonymous" });
  }, []);

  const saveProfile = useCallback(async (input: Profile) => {
    const profile = await api<Profile>("/profile", { method: "PUT", body: input });
    setState((prev) => (prev.status === "authenticated" ? { ...prev, profile } : prev));
  }, []);

  const value = useMemo(
    () => ({ state, login, logout, saveProfile }),
    [state, login, logout, saveProfile],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}