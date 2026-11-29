import { createContext } from "react";
import type { AuthContextValue } from "./types.ts";

// Il "contenitore" condiviso: chi è collegato, visibile da ogni pagina
export const AuthContext = createContext<AuthContextValue | null>(null);