import { useEffect, useState } from "react";
import { cls } from "../lib/cls.ts";
import styles from "./HomePage.module.css";
import { useAuth } from "../auth/useAuth.ts";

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
    // Il proxy di Vite inoltra /api/health al backend sulla porta 3100
    fetch("/api/health")
      .then((res) => res.json() as Promise<Health>)
      .then((dati) => setStato(dati.database === "ok" ? "ok" : "errore"))
      .catch(() => setStato("errore"));
  }, []);

  return (
    <section>
      <h1 className={styles.title}>Ciao {name}</h1>
      <p className={styles.subtitle}>
        Benvenuto in BluFit. Qui arriverà il riepilogo della tua settimana.
      </p>

      <div className={styles.card}>
        <span className={cls(styles.dot, styles[stato])} aria-hidden="true" />
        <span>{TESTI[stato]}</span>
      </div>
    </section>
  );
}