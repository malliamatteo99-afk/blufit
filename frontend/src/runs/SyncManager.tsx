import { useEffect } from "react";
import { syncNow } from "./runStore.ts";

// Sincronizza all'avvio, al ritorno della rete, quando riapri l'app e ogni 2 minuti
export function SyncManager() {
  useEffect(() => {
    void syncNow();
    const onOnline = () => void syncNow();
    const onVisible = () => {
      if (document.visibilityState === "visible") void syncNow();
    };
    window.addEventListener("online", onOnline);
    document.addEventListener("visibilitychange", onVisible);
    const timer = window.setInterval(() => void syncNow(), 120_000);
    return () => {
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, []);

  return null;
}
