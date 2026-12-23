import { ApiError, api } from "../lib/api.ts";
import { getDb } from "../lib/localDb.ts";
import type { Run } from "./types.ts";

// ---------------------------------------------------------------- Avvisi ai componenti

const listeners = new Set<() => void>();

export function subscribeRuns(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notify(): void {
  for (const listener of listeners) listener();
}

// ---------------------------------------------------------------- Lettura (sempre dal database locale)

export async function listRuns(): Promise<{ runs: Run[]; pending: Set<string> }> {
  const db = await getDb();
  const [all, outbox] = await Promise.all([db.getAll("runs"), db.getAll("outbox")]);
  const runs = all.filter((r) => !r.deletedAt).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  return { runs, pending: new Set(outbox.map((entry) => entry.id)) };
}

export async function getRun(id: string): Promise<Run | undefined> {
  const db = await getDb();
  const run = await db.get("runs", id);
  return run && !run.deletedAt ? run : undefined;
}

// ---------------------------------------------------------------- Scrittura: prima in locale, poi in coda

export async function saveRun(run: Run): Promise<Run> {
  const stamped: Run = { ...run, updatedAt: new Date().toISOString() };
  const db = await getDb();
  const tx = db.transaction(["runs", "outbox"], "readwrite");
  await Promise.all([
    tx.objectStore("runs").put(stamped),
    tx.objectStore("outbox").put({ key: `runs:${stamped.id}`, resource: "runs", id: stamped.id, payload: stamped }),
    tx.done,
  ]);
  notify();
  void syncNow();
  return stamped;
}

export function deleteRun(run: Run): Promise<Run> {
  return saveRun({ ...run, deletedAt: new Date().toISOString() });
}

// ---------------------------------------------------------------- Sincronizzazione con il server

let running: Promise<void> | null = null;

// Una sola sincronizzazione alla volta; chi la chiede mentre è in corso aspetta quella
export function syncNow(): Promise<void> {
  running ??= doSync()
    .catch((err: unknown) => console.warn("Sincronizzazione non riuscita, riprovo più tardi", err))
    .finally(() => {
      running = null;
      notify();
    });
  return running;
}

async function doSync(): Promise<void> {
  if (!navigator.onLine) return;
  const db = await getDb();

  // 1. Invio le modifiche in coda, dalla più vecchia
  for (const entry of await db.getAll("outbox")) {
    let saved: Run;
    try {
      saved = await api<Run>(`/runs/${entry.id}`, { method: "PUT", body: entry.payload });
    } catch (err) {
      // Il server rifiuta i dati (400/404): li tolgo dalla coda, altrimenti si bloccherebbe tutto
      if (err instanceof ApiError && err.status >= 400 && err.status < 500 && err.status !== 401) {
        console.error("Corsa rifiutata dal server, tolta dalla coda", entry.payload, err);
        await db.delete("outbox", entry.key);
        continue;
      }
      return; // rete o server giù: riprovo più tardi
    }

    const tx = db.transaction(["runs", "outbox"], "readwrite");
    const current = await tx.objectStore("outbox").get(entry.key);
    // Se nel frattempo l'ho modificata di nuovo, resta in coda la versione più nuova
    if (current && current.payload.updatedAt === entry.payload.updatedAt) {
      await tx.objectStore("outbox").delete(entry.key);
      await tx.objectStore("runs").put(saved);
    }
    await tx.done;
  }

  // 2. Scarico solo le novità dal server (anche quelle create dal coach o da un altro dispositivo)
  const cursor = await db.get("meta", "runs:cursor");
  const query = cursor ? `?since=${encodeURIComponent(cursor)}` : "";
  const { runs, serverTime } = await api<{ runs: Run[]; serverTime: string }>(`/runs${query}`);

  const tx = db.transaction(["runs", "outbox", "meta"], "readwrite");
  for (const run of runs) {
    const pending = await tx.objectStore("outbox").get(`runs:${run.id}`);
    if (!pending) await tx.objectStore("runs").put(run); // se ho modifiche locali in coda, vincono quelle
  }
  await tx.objectStore("meta").put(serverTime, "runs:cursor");
  await tx.done;
}
