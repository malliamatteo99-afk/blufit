import { useEffect, useState } from "react";
import { getRun, listRuns, subscribeRuns, syncNow } from "./runStore.ts";
import type { Run } from "./types.ts";

// Tutte le corse (dal database locale), aggiornate a ogni modifica o sincronizzazione
export function useRuns() {
  const [data, setData] = useState<{ runs: Run[]; pending: Set<string> } | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () => {
      void listRuns().then((result) => {
        if (alive) setData(result);
      });
    };
    load();
    const unsubscribe = subscribeRuns(load);
    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  return {
    runs: data?.runs ?? [],
    pending: data?.pending ?? new Set<string>(),
    loading: data === null,
  };
}

// Una corsa sola; se non c'è in locale (es. appena creata dal coach) provo a sincronizzare
export function useRun(id: string | undefined) {
  const [state, setState] = useState<{ run: Run | undefined; loading: boolean }>({ run: undefined, loading: true });

  useEffect(() => {
    if (!id) return;
    let alive = true;
    const load = () => {
      void getRun(id).then((run) => {
        if (alive) setState({ run, loading: false });
      });
    };
    load();
    const unsubscribe = subscribeRuns(load);
    void getRun(id).then((run) => {
      if (!run) void syncNow();
    });
    return () => {
      alive = false;
      unsubscribe();
    };
  }, [id]);

  return state;
}
