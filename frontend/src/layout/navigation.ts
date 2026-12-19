import type { LucideIcon } from "lucide-react";
import { Apple, Bot, Dumbbell, Footprints, House, Scale } from "lucide-react";

export type NavItem = {
  label: string;
  to: string;
};

export type NavSection = {
  label: string;
  shortLabel?: string; // etichetta corta per la barra in basso su iPhone
  icon: LucideIcon;
  to: string; // pagina principale della sezione
  items?: NavItem[]; // sottovoci: tendina su computer, pillole su iPhone
};

export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Home",
    icon: House,
    to: "/",
    items: [
      { label: "Dashboard", to: "/" },
      { label: "Calendario", to: "/calendario" },
    ],
  },
  {
    label: "Corsa",
    icon: Footprints,
    to: "/corsa",
    items: [
      { label: "Attività", to: "/corsa" },
      { label: "Nuova corsa", to: "/corsa/nuova" },
      { label: "Piani di allenamento", to: "/corsa/piani" },
      { label: "Statistiche e record", to: "/corsa/statistiche" },
      { label: "Scarpe", to: "/corsa/scarpe" },
    ],
  },
  {
    label: "Palestra",
    icon: Dumbbell,
    to: "/palestra",
    items: [
      { label: "Allenamenti", to: "/palestra" },
      { label: "Schede", to: "/palestra/schede" },
      { label: "Esercizi", to: "/palestra/esercizi" },
      { label: "Progressi", to: "/palestra/progressi" },
    ],
  },
  {
    label: "Corpo",
    icon: Scale,
    to: "/corpo",
    items: [
      { label: "Peso", to: "/corpo" },
      { label: "Misure", to: "/corpo/misure" },
    ],
  },
  {
    label: "Nutrizione",
    icon: Apple,
    to: "/nutrizione",
    items: [
      { label: "Diario pasti", to: "/nutrizione" },
      { label: "Alcol", to: "/nutrizione/alcol" },
      { label: "Obiettivi", to: "/nutrizione/obiettivi" },
    ],
  },
  {
    label: "Coach AI",
    shortLabel: "Coach",
    icon: Bot,
    to: "/coach",
    items: [
      { label: "Chat con il coach", to: "/coach" },
      { label: "Genera scheda palestra", to: "/coach/scheda" },
      { label: "Genera piano di corsa", to: "/coach/piano-corsa" },
      { label: "Personalizza il coach", to: "/coach/avatar" },
    ],
  },
];

// La pagina "to" è quella attuale, o una sua sotto-pagina?
export function isPathInside(pathname: string, to: string): boolean {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

// In quale sezione mi trovo? (serve per evidenziare la voce giusta)
export function findSection(pathname: string): NavSection | undefined {
  return NAV_SECTIONS.find((section) => {
    const paths = section.items?.map((item) => item.to) ?? [section.to];
    return paths.some((to) => isPathInside(pathname, to));
  });
}