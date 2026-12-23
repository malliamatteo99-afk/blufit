export type AppPage = {
  to: string;
  label: string;
  description: string;
  ready: boolean;
};

// Tienila allineata con frontend/src/layout/navigation.ts
export const APP_PAGES: AppPage[] = [
  { to: "/", label: "Home", description: "riepilogo del giorno con il coach", ready: true },
  { to: "/calendario", label: "Calendario", description: "corse e allenamenti pianificati e svolti", ready: false },
  { to: "/corsa", label: "Attività di corsa", description: "elenco delle corse con totali settimana e mese", ready: true },
  { to: "/corsa/nuova", label: "Nuova corsa", description: "modulo per registrare una corsa", ready: true },
  { to: "/corsa/piani", label: "Piani di allenamento", description: "piani di corsa verso una gara", ready: false },
  { to: "/corsa/statistiche", label: "Statistiche e record", description: "volumi, passo medio, record personali", ready: false },
  { to: "/corsa/scarpe", label: "Scarpe", description: "km per paio e usura", ready: false },
  { to: "/palestra", label: "Allenamenti in palestra", description: "sedute svolte", ready: false },
  { to: "/palestra/schede", label: "Schede", description: "schede di allenamento", ready: false },
  { to: "/palestra/esercizi", label: "Esercizi", description: "catalogo esercizi e muscoli coinvolti", ready: false },
  { to: "/palestra/progressi", label: "Progressi", description: "carichi, 1RM stimato, volume per muscolo", ready: false },
  { to: "/corpo", label: "Peso", description: "andamento del peso", ready: false },
  { to: "/corpo/misure", label: "Misure", description: "circonferenze e percentuale di grasso", ready: false },
  { to: "/nutrizione", label: "Diario pasti", description: "pasti, calorie e macronutrienti", ready: false },
  { to: "/nutrizione/alcol", label: "Alcol", description: "bevande, grammi di alcol, stima del tasso", ready: false },
  { to: "/nutrizione/obiettivi", label: "Obiettivi nutrizionali", description: "calorie e macro giornalieri", ready: false },
  { to: "/coach", label: "Chat con il coach", description: "questa chat", ready: true },
  { to: "/coach/scheda", label: "Genera scheda palestra", description: "scheda creata dal coach", ready: false },
  { to: "/coach/piano-corsa", label: "Genera piano di corsa", description: "piano creato dal coach", ready: false },
  { to: "/coach/avatar", label: "Personalizza il coach", description: "nome e aspetto del coach", ready: true },
  { to: "/impostazioni", label: "Impostazioni", description: "account, profilo, uscita", ready: true },
  { to: "/profilo", label: "Profilo fisico", description: "data di nascita, altezza, FC a riposo e massima", ready: true },
];
