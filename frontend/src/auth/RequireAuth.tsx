import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useAuth } from "./useAuth.ts";
import styles from "../pages/AuthPage.module.css";

type Props = {
  children: ReactNode;
  needProfile?: boolean;
};

export function RequireAuth({ children, needProfile = true }: Props) {
  const { state } = useAuth();

  if (state.status === "loading") {
    return (
      <div className={styles.page}>
        <p className={styles.loading}>Caricamento…</p>
      </div>
    );
  }
  if (state.status === "anonymous") return <Navigate to="/login" replace />;
  if (needProfile && !state.profile) return <Navigate to="/profilo" replace />;
  return children;
}