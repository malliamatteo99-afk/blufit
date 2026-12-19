export type HairStyle = "corti" | "ciuffo" | "ricci" | "lunghi" | "coda" | "rasati" | "calvo";
export type BeardStyle = "nessuna" | "corta" | "barba" | "baffi";
export type TopStyle = "tshirt" | "canotta";
export type Accessory = "nessuno" | "fascia" | "cappellino" | "cuffie" | "occhiali";
export type Mood = "felice" | "sorriso" | "pensa";

export type AvatarConfig = {
  skin: string;
  hair: HairStyle;
  hairColor: string;
  beard: BeardStyle;
  top: string;
  topStyle: TopStyle;
  logo: boolean;
  shorts: string;
  shoes: string;
  accessory: Accessory;
  accessoryColor: string;
};

export type Choice<T extends string> = { value: T; label: string };

export const SKIN_TONES = ["#ffe0c7", "#f5c9a5", "#e0a77d", "#c68858", "#8d5a3b", "#5c3a26"];
export const HAIR_COLORS = ["#1f1a17", "#4a3426", "#8b5a2b", "#d9a55b", "#b5452b", "#9aa3ad"];
export const CLOTH_COLORS = [
  "#2470d6", "#22c3e6", "#0f2f5c", "#1d2430", "#f3f6fa",
  "#e5484d", "#ff8a3d", "#f5c400", "#2fb37e", "#8b5cf6",
];

export const HAIR_STYLES: Choice<HairStyle>[] = [
  { value: "corti", label: "Corti" },
  { value: "ciuffo", label: "Ciuffo" },
  { value: "ricci", label: "Ricci" },
  { value: "lunghi", label: "Lunghi" },
  { value: "coda", label: "Coda" },
  { value: "rasati", label: "Rasati" },
  { value: "calvo", label: "Calvo" },
];

export const BEARD_STYLES: Choice<BeardStyle>[] = [
  { value: "nessuna", label: "Niente" },
  { value: "corta", label: "Barba corta" },
  { value: "barba", label: "Barba" },
  { value: "baffi", label: "Baffi" },
];

export const TOP_STYLES: Choice<TopStyle>[] = [
  { value: "tshirt", label: "T-shirt" },
  { value: "canotta", label: "Canotta" },
];

export const ACCESSORIES: Choice<Accessory>[] = [
  { value: "nessuno", label: "Niente" },
  { value: "fascia", label: "Fascia" },
  { value: "cappellino", label: "Cappellino" },
  { value: "cuffie", label: "Cuffie" },
  { value: "occhiali", label: "Occhiali da sole" },
];

export const DEFAULT_AVATAR: AvatarConfig = {
  skin: "#f5c9a5",
  hair: "corti",
  hairColor: "#4a3426",
  beard: "corta",
  top: "#2470d6",
  topStyle: "tshirt",
  logo: true,
  shorts: "#0f2f5c",
  shoes: "#22c3e6",
  accessory: "nessuno",
  accessoryColor: "#22c3e6",
};

function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)]!;
}

export function randomAvatar(): AvatarConfig {
  return {
    skin: pick(SKIN_TONES),
    hair: pick(HAIR_STYLES).value,
    hairColor: pick(HAIR_COLORS),
    beard: pick(BEARD_STYLES).value,
    top: pick(CLOTH_COLORS),
    topStyle: pick(TOP_STYLES).value,
    logo: Math.random() < 0.5,
    shorts: pick(CLOTH_COLORS),
    shoes: pick(CLOTH_COLORS),
    accessory: pick(ACCESSORIES).value,
    accessoryColor: pick(CLOTH_COLORS),
  };
}