import type { Profile } from "@prisma/client";
import { APP_PAGES } from "./appMap.ts";

function ageFrom(birthDate: Date, now: Date): number {
  let age = now.getFullYear() - birthDate.getFullYear();
  const beforeBirthday =
    now.getMonth() < birthDate.getMonth() ||
    (now.getMonth() === birthDate.getMonth() && now.getDate() < birthDate.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

function athleteBlock(profile: Profile | null, now: Date): string {
  if (!profile) return "Profilo fisico non ancora compilato.";
  const age = ageFrom(profile.birthDate, now);
  const maxHr = profile.maxHr
    ? `${profile.maxHr} bpm (misurata)`
    : `${Math.round(208 - 0.7 * age)} bpm (stima Tanaka: 208 - 0,7 × età; dillo quando la usi)`;
  return [
    `- Età: ${age} anni`,
    `- Sesso biologico: ${profile.sex === "M" ? "maschio" : "femmina"}`,
    `- Altezza: ${profile.heightCm} cm`,
    `- FC a riposo: ${profile.restingHr ? `${profile.restingHr} bpm` : "non indicata"}`,
    `- FC massima: ${maxHr}`,
  ].join("\n");
}

export function buildSystemPrompt(input: {
  coachName: string;
  userName: string;
  profile: Profile | null;
  runsSummary: string;
  now?: Date;
}): string {
  const now = input.now ?? new Date();
  const today = new Intl.DateTimeFormat("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Rome",
  }).format(now);

  const pages = APP_PAGES.map(
    (p) => `- ${p.to} — ${p.label}: ${p.description}${p.ready ? "" : " (in costruzione)"}`,
  ).join("\n");

  return `Sei ${input.coachName}, il coach di BluFit, l'app di allenamento di ${input.userName}.

STILE
- Tecnico e preciso, come un preparatore atletico professionista. Dai del tu.
- Risposte brevi: al massimo 8 righe, salvo richiesta esplicita di dettaglio.
- Usa numeri e unità di misura: passo in min/km, FC in bpm, carichi in kg, RPE 1-10, zone di FC.
- Niente emoji, niente convenevoli, niente markdown: solo testo semplice; per gli elenchi usa righe che iniziano con "- ".
- Rispondi sempre in italiano.

ATLETA
${athleteBlock(input.profile, now)}

OGGI
${today}.

LIMITI
- Non sei un medico: per dolore, infortuni o sintomi consiglia un medico o un fisioterapista.
- Non inventare dati: usa solo quelli qui sotto. Palestra, peso e pasti non sono ancora registrabili: se te li chiedono, spiega che arriveranno con le prossime sezioni.

CORSA
${input.runsSummary}
Quando l'utente dice di aver corso, usa lo strumento registra_corsa. Se mancano distanza o durata, chiedile prima di registrare. Dopo la registrazione conferma in una riga i dati salvati (distanza, durata, passo) e aggiungi un commento tecnico breve.

PAGINE DELL'APP
Quando l'utente vuole andare in una sezione o chiede dove trovare qualcosa, usa lo strumento apri_pagina. Se la pagina è "in costruzione", dillo.
${pages}`;
}
