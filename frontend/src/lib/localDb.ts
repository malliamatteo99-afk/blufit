import { openDB } from "idb";
import type { DBSchema, IDBPDatabase } from "idb";
import type { Run } from "../runs/types.ts";

// Una modifica in attesa di essere inviata al server (regole offline)
export type OutboxEntry = {
  key: string; // es. "runs:<id>": una sola voce per record, con la versione più recente
  resource: "runs";
  id: string;
  payload: Run;
};

// Il database locale del telefono (IndexedDB): funziona anche senza rete
interface BluFitDb extends DBSchema {
  runs: { key: string; value: Run };
  outbox: { key: string; value: OutboxEntry };
  meta: { key: string; value: string };
}

let dbPromise: Promise<IDBPDatabase<BluFitDb>> | null = null;

export function getDb(): Promise<IDBPDatabase<BluFitDb>> {
  dbPromise ??= openDB<BluFitDb>("blufit", 1, {
    upgrade(db) {
      db.createObjectStore("runs", { keyPath: "id" });
      db.createObjectStore("outbox", { keyPath: "key" });
      db.createObjectStore("meta");
    },
  });
  return dbPromise;
}

// All'uscita: niente dati personali lasciati sul dispositivo
export async function clearLocalData(): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(["runs", "outbox", "meta"], "readwrite");
  await Promise.all([
    tx.objectStore("runs").clear(),
    tx.objectStore("outbox").clear(),
    tx.objectStore("meta").clear(),
    tx.done,
  ]);
}
