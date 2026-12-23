import type { AvatarConfig, Mood } from "./options.ts";
import styles from "./Avatar.module.css";

type Props = {
  config: AvatarConfig;
  mood?: Mood;
  size?: number; // altezza in pixel
  animated?: boolean;
  title?: string;
  crop?: "full" | "head"; // "head" = solo la testa, in un quadrato
};

const INK = "#1b2a3d";
const MOUTH = "#7a2b2b";

// Schiarisce (f > 0) o scurisce (f < 0) un colore "#rrggbb"
function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const target = f < 0 ? 0 : 255;
  const mix = (c: number) => Math.round(c + (target - c) * Math.abs(f));
  const r = mix(n >> 16);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

const CURLS: [number, number, number][] = [
  [70, 44, 12], [86, 34, 13], [102, 30, 13], [118, 34, 13], [132, 46, 12],
  [64, 58, 9], [137, 58, 9], [94, 44, 10], [110, 44, 10],
];

export function Avatar({
  config: c,
  mood = "sorriso",
  size = 260,
  animated = true,
  title,
  crop = "full",
}: Props) {
  const skinDark = shade(c.skin, -0.12);
  const topDark = shade(c.top, -0.18);
  const hasSleeves = c.topStyle === "tshirt";
  const accDark = shade(c.accessoryColor, -0.2);
  const headOnly = crop === "head";

  return (
    <svg
      // Il viewBox è la "finestra" sul disegno: intero (200×260) oppure solo il quadrato della testa
      viewBox={headOnly ? "54 20 92 92" : "0 0 200 260"}
      height={size}
      width={headOnly ? size : (size * 200) / 260}
      className={animated ? styles.animated : undefined}
      role="img"
      aria-label={title ?? "Avatar del coach"}
    >
      {/* Ombra a terra */}
      <ellipse cx="100" cy="248" rx="42" ry="6" fill="#0a1f3d" opacity=".12" />

      {/* Coda di cavallo (dietro la testa) */}
      {c.hair === "coda" && (
        <path d="M128 40 Q160 46 156 92 Q152 112 140 118 Q148 92 132 70 Z" fill={c.hairColor} />
      )}

      {/* Gambe e scarpe */}
      <rect x="84" y="188" width="13" height="48" rx="6" fill={c.skin} />
      <rect x="103" y="188" width="13" height="48" rx="6" fill={c.skin} />
      {[77, 100].map((x) => (
        <g key={x}>
          <rect x={x} y="231" width="23" height="13" rx="6.5" fill={c.shoes} />
          <rect x={x} y="240" width="23" height="4" rx="2" fill="#ffffff" opacity=".85" />
        </g>
      ))}

      {/* Pantaloncini */}
      <path d="M70 158 H130 V194 Q130 199 125 199 H105 L100 184 L95 199 H75 Q70 199 70 194 Z" fill={c.shorts} />

      {/* Braccio sinistro, lungo il fianco */}
      <path d="M66 116 L58 156" stroke={c.skin} strokeWidth="12" strokeLinecap="round" />
      <circle cx="57" cy="160" r="7" fill={c.skin} />

      {/* Busto */}
      {hasSleeves ? (
        <>
          <path d="M70 112 Q70 104 78 104 H88 Q100 114 112 104 H122 Q130 104 130 112 V162 H70 Z" fill={c.top} />
          <path d="M67 111 L63 128" stroke={c.top} strokeWidth="17" strokeLinecap="round" />
        </>
      ) : (
        <path
          d="M74 110 Q74 104 80 104 L86 104 Q100 116 114 104 L120 104 Q126 104 126 110 L130 162 H70 Z"
          fill={c.top}
        />
      )}
      <path d="M88 104 Q100 114 112 104" fill="none" stroke={topDark} strokeWidth="3" strokeLinecap="round" />
      {c.logo && (
        <path
          d="M92 132 l6 -8 l5 10 l5 -6"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity=".9"
        />
      )}

      {/* Braccio destro che saluta */}
      <g className={styles.wave}>
        <path d="M134 116 L150 84" stroke={c.skin} strokeWidth="12" strokeLinecap="round" />
        <circle cx="152" cy="79" r="8" fill={c.skin} />
        {hasSleeves && <path d="M133 112 L139 101" stroke={c.top} strokeWidth="17" strokeLinecap="round" />}
      </g>

      {/* Collo, orecchie, testa */}
      <rect x="92" y="94" width="16" height="13" rx="4" fill={skinDark} />
      <circle cx="63" cy="70" r="7.5" fill={c.skin} />
      <circle cx="137" cy="70" r="7.5" fill={c.skin} />
      <circle cx="100" cy="66" r="38" fill={c.skin} />

      {/* Barba */}
      {(c.beard === "barba" || c.beard === "corta") && (
        <path
          d="M63 70 Q64 103 100 104 Q136 103 137 70 Q131 88 120 92 Q110 86 100 88 Q90 86 80 92 Q69 88 63 70 Z"
          fill={c.hairColor}
          opacity={c.beard === "corta" ? 0.3 : 1}
        />
      )}

      {/* Guance */}
      <ellipse cx="78" cy="82" rx="6" ry="3.5" fill="#ff7a7a" opacity=".3" />
      <ellipse cx="122" cy="82" rx="6" ry="3.5" fill="#ff7a7a" opacity=".3" />

      {/* Occhi (sbattono le palpebre) */}
      <g className={styles.eyes}>
        <ellipse cx="86" cy="70" rx="4.2" ry="5.5" fill={INK} />
        <ellipse cx="114" cy="70" rx="4.2" ry="5.5" fill={INK} />
        <circle cx="87.5" cy="68" r="1.4" fill="#ffffff" />
        <circle cx="115.5" cy="68" r="1.4" fill="#ffffff" />
      </g>

      {/* Sopracciglia e naso */}
      <path d="M79 59 Q86 55 92 58" fill="none" stroke={c.hairColor} strokeWidth="3" strokeLinecap="round" />
      <path
        d={mood === "pensa" ? "M108 56 Q114 52 121 57" : "M108 58 Q114 55 121 59"}
        fill="none"
        stroke={c.hairColor}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M100 74 Q103 79 99 80" fill="none" stroke={skinDark} strokeWidth="2.2" strokeLinecap="round" />

      {/* Bocca */}
      {mood === "felice" && (
        <>
          <path d="M89 86 Q100 99 111 86 Z" fill={MOUTH} stroke={MOUTH} strokeWidth="2" strokeLinejoin="round" />
          <path d="M94 92 Q100 96 106 92" fill="#ff8f8f" />
        </>
      )}
      {mood === "sorriso" && (
        <path d="M90 87 Q100 95 110 87" fill="none" stroke={MOUTH} strokeWidth="3" strokeLinecap="round" />
      )}
      {mood === "pensa" && (
        <path d="M92 89 Q100 87 108 90" fill="none" stroke={MOUTH} strokeWidth="3" strokeLinecap="round" />
      )}

      {/* Baffi */}
      {(c.beard === "barba" || c.beard === "baffi") && (
        <path d="M86 84 Q93 79 100 82 Q107 79 114 84 Q107 85 100 84 Q93 85 86 84 Z" fill={c.hairColor} />
      )}

      {/* Capelli */}
      <Hair style={c.hair} color={c.hairColor} />

      {/* Accessori */}
      {c.accessory === "fascia" && (
        <path d="M63 54 Q100 34 137 54 L136 62 Q100 43 64 62 Z" fill={c.accessoryColor} />
      )}
      {c.accessory === "cappellino" && (
        <>
          <path d="M62 56 Q62 22 100 22 Q138 22 138 56 Z" fill={c.accessoryColor} />
          <path d="M100 50 Q140 46 160 58 Q130 60 100 58 Z" fill={accDark} />
          <circle cx="100" cy="23" r="3" fill={accDark} />
        </>
      )}
      {c.accessory === "cuffie" && (
        <>
          <path
            d="M60 70 Q58 22 100 22 Q142 22 140 70"
            fill="none"
            stroke={c.accessoryColor}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect x="53" y="60" width="14" height="22" rx="6" fill={c.accessoryColor} />
          <rect x="133" y="60" width="14" height="22" rx="6" fill={c.accessoryColor} />
        </>
      )}
      {c.accessory === "occhiali" && (
        <>
          <rect x="76" y="63" width="20" height="13" rx="5" fill="#13202f" />
          <rect x="104" y="63" width="20" height="13" rx="5" fill="#13202f" />
          <path d="M96 68 H104" stroke="#13202f" strokeWidth="3" />
          <path d="M80 66 h6 M108 66 h6" stroke="#ffffff" strokeWidth="2" opacity=".5" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

function Hair({ style, color }: { style: AvatarConfig["hair"]; color: string }) {
  switch (style) {
    case "corti":
      return <path d="M62 66 Q58 26 100 26 Q142 26 138 66 Q134 50 122 44 Q112 52 98 46 Q84 54 72 48 Q64 54 62 66 Z" fill={color} />;
    case "ciuffo":
      return <path d="M62 66 Q58 30 96 26 Q112 14 132 26 Q146 38 138 66 Q134 50 122 44 Q112 52 98 46 Q84 54 72 48 Q64 54 62 66 Z" fill={color} />;
    case "ricci":
      return (
        <>
          {CURLS.map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={color} />
          ))}
        </>
      );
    case "lunghi":
      return (
        <path
          d="M58 114 Q50 24 100 26 Q150 24 142 114 Q138 116 132 114 Q138 62 124 48 Q108 56 96 48 Q80 56 68 52 Q62 64 68 114 Q62 116 58 114 Z"
          fill={color}
        />
      );
    case "coda":
      return <path d="M62 66 Q58 26 100 26 Q142 26 138 66 Q134 48 118 44 Q100 50 82 44 Q66 50 62 66 Z" fill={color} />;
    case "rasati":
      return <path d="M63 62 Q62 28 100 28 Q138 28 137 62 Q128 44 100 42 Q72 44 63 62 Z" fill={color} opacity=".45" />;
    case "calvo":
      return null;
  }
}