export type Suggestion = {
  label: string;
  to: string;
};

export function greeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return "Buongiorno";
  if (hour < 18) return "Buon pomeriggio";
  return "Buonasera";
}

// Una frase diversa per ogni giorno (0 = domenica)
const DAY_LINES = [
  "Domenica: giorno perfetto per un lungo tranquillo o per recuperare.",
  "Nuova settimana, nuovi obiettivi: partiamo bene!",
  "Martedì: buon giorno per un po' di qualità, ripetute o forza.",
  "Metà settimana: ascolta il corpo e non saltare il recupero.",
  "Giovedì: manteniamo il ritmo, manca poco al weekend.",
  "Venerdì: chiudiamo la settimana in bellezza.",
  "Sabato: tempo per un allenamento con calma.",
];

export function dayLine(now: Date = new Date()): string {
  return DAY_LINES[now.getDay()]!;
}

// Cosa proporre in Home (cresceranno con ogni sezione)
export const START_SUGGESTIONS: Suggestion[] = [
  { label: "Registra una corsa", to: "/corsa/nuova" },
  { label: "Segna il peso", to: "/corpo" },
  { label: "Apri il calendario", to: "/calendario" },
  { label: "Personalizzami", to: "/coach/avatar" },
];