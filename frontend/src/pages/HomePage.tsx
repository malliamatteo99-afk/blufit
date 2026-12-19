import { useEffect, useState } from "react";
import { useAuth } from "../auth/useAuth.ts";
import { CoachCard } from "../coach/CoachCard.tsx";
import { cls } from "../lib/cls.ts";
import styles from "./HomePage.module.css";

type Health = { status: string; database: string };
type Stato = "caricamento" | "ok" | "errore";

const TESTI: Record<Stato, string> = {
  caricamento: "Controllo in corso…",
  ok: "Backend e database connessi",
  errore: "Backend o database non raggiungibili",
};

export function HomePage() {
  const [stato, setStato] = useState<Stato>("caricamento");
  const { state } = useAuth();
  const name = state.status === "authenticated" ? state.user.displayName : "";

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json() as Promise<Health>)
      .then((dati) => setStato(dati.database === "ok" ? "ok" : "errore"))
      .catch(() => setStato("errore"));
  }, []);

  return (
    <section>
      <CoachCard userName={name} />

      <div className={styles.status}>
        <span className={cls(styles.dot, styles[stato])} aria-hidden="true" />
        <span>{TESTI[stato]}</span>
      </div>
    </section>
  );
}