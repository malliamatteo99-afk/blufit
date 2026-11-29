import { useContext } from "react";
import { AuthContext } from "./authContext.ts";
import type { AuthContextValue } from "./types.ts";

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth va usato dentro <AuthProvider>");
  return context;
}