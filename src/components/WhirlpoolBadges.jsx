import React from "react";
import localize from "@/lib/i18n/localize";
import Medallion from "@/components/Medallion";

// Level 2 — six druidic medallion badges for the Whirlpool phase.
// earned = the user has reached that cumulative milestone.

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const AQUA = "#3fb8af"; // locked milestone numbers (aquamarine)
const GOLD_DEEP = "#a8843e"; // earned milestone numbers (deep gold)

// A distinct colour theme for each medallion — vivid when earned, muted (but
// still hue-tinted) when locked, so the six are always distinguishable.
export const PALETTES = {
  mistletoe: {
    earned: {
      ring: ["#dfeaa8", "#9bbf5a", "#5a7a3a"],
      face: ["#f4f9e6", "#e6f0d2", "#cfe0b0"],
      gem: ["#d9f5b8", "#7bbf4a", "#3a6a1a"],
      edge: "#3a5230", band: "#5a7a4a", faceEdge: "#5a7a4a", halo: "#7bbf4a",
    },
    locked: {
      ring: ["#cdd8b4", "#9aa884", "#6a7a5a"],
      face: ["#eef3e6", "#dde6d0", "#c4d0b4"],
      gem: ["#cdd8a8", "#8a9a6a", "#5a6a3a"],
      edge: "#5a6a4a", band: "#7a8a6a", faceEdge: "#7a8a6a", halo: "#9aa884",
    },
  },
  fire: {
    earned: {
      ring: ["#ffd0a8", "#e67a3a", "#9a2a0a"],
      face: ["#fff0e0", "#fde0c8", "#f5c8a0"],
      gem: ["#ffc8c8", "#d23a3a", "#7a0a14"],
      edge: "#7a0a14", band: "#c5481a", faceEdge: "#c5481a", halo: "#e67a3a",
    },
    locked: {
      ring: ["#e8c8b8", "#c89a8a", "#9a6a5a"],
      face: ["#f6ece6", "#ecdcd4", "#dcc8be"],
      gem: ["#e8c8c0", "#c88a7a", "#9a5a4a"],
      edge: "#8a5a4a", band: "#a87a6a", faceEdge: "#a87a6a", halo: "#c89a8a",
    },
  },
  ogham: {
    earned: {
      ring: ["#e8d8a8", "#b89a5a", "#6a5a2a"],
      face: ["#f6efde", "#ece0c4", "#d8c8a0"],
      gem: ["#fff0c4", "#d8a93a", "#8a6a1a"],
      edge: "#5a4a1a", band: "#8a7a3a", faceEdge: "#8a7a3a", halo: "#b89a5a",
    },
    locked: {
      ring: ["#d8cca8", "#b8a884", "#8a7a5a"],
      face: ["#f0ead8", "#e4dcc4", "#d0c8b0"],
      gem: ["#dcd0a8", "#b89a6a", "#8a7a4a"],
      edge: "#7a6a4a", band: "#9a8a6a", faceEdge: "#9a8a6a", halo: "#b8a884",
    },
  },
  solstice: {
    earned: {
      ring: ["#fff0b8", "#ffc94a", "#c58a1a"],
      face: ["#fff7df", "#ffe9b0", "#f5d68a"],
      gem: ["#fff3c4", "#ffb627", "#c5781a"],
      edge: "#a8651a", band: "#d8902a", faceEdge: "#d8902a", halo: "#ffc94a",
    },
    locked: {
      ring: ["#ecdcb0", "#d8b878", "#a8884a"],
      face: ["#f7eed0", "#efe0b8", "#dccfa0"],
      gem: ["#ecd8a0", "#d8a85a", "#a87a3a"],
      edge: "#9a783a", band: "#b8905a", faceEdge: "#b8905a", halo: "#d8b878",
    },
  },
  threshold: {
    earned: {
      ring: ["#e0c8f0", "#a86ad8", "#5a2a8a"],
      face: ["#f6ecfd", "#ecdcf6", "#dcc4ee"],
      gem: ["#e8c8f5", "#9a4ad8", "#4a1a7a"],
      edge: "#4a1a7a", band: "#7a3aa8", faceEdge: "#7a3aa8", halo: "#a86ad8",
    },
    locked: {
      ring: ["#d8c8dc", "#b89ac4", "#8a6a9a"],
      face: ["#f0eaf0", "#e4dce8", "#d0c4d8"],
      gem: ["#dcc8e0", "#b88ac4", "#8a5a9a"],
      edge: "#7a5a8a", band: "#9a7aa8", faceEdge: "#9a7aa8", halo: "#b89ac4",
    },
  },
  grove: {
    earned: {
      ring: ["#bfe0c0", "#4a8a5a", "#1a4a2a"],
      face: ["#eaf6ea", "#d4ecd4", "#b8d8b8"],
      gem: ["#c8f5c8", "#3aa85a", "#1a5a2a"],
      edge: "#1a4a2a", band: "#2a6a3a", faceEdge: "#2a6a3a", halo: "#4a8a5a",
    },
    locked: {
      ring: ["#c8d8c4", "#8aa884", "#5a7a5a"],
      face: ["#eaf0e8", "#d8e0d4", "#c0d0bc"],
      gem: ["#c8dcc4", "#7aa884", "#4a7a5a"],
      edge: "#4a6a4a", band: "#6a8a6a", faceEdge: "#6a8a6a", halo: "#8aa884",
    },
  },
};

export const WHIRLPOOL_BADGES = [
  { milestone: 150, type: "mistletoe", title: "The Golden Bough", label: "reckonings" },
  { milestone: 250, type: "fire", title: "Keeper of the Living Fire", label: "reckonings" },
  { milestone: 400, type: "ogham", title: "The Ogham Path", label: "· Full Moon" },
  { milestone: 600, type: "solstice", title: "The Solstice of Becoming", label: "reckonings" },
  { milestone: 850, type: "threshold", title: "Guardian of the Threshold", label: "· Twin Flames" },
  { milestone: 1111, type: "grove", title: "The Sacred Grove", label: "reckonings" },
];

function Mistletoe({ earned }) {
  const leaf = earned ? "#6a8a4a" : "#8a8a82";
  const leafDeep = earned ? "#3a5230" : "#6b6b62";
  const berry = earned ? "#fbfbff" : "#d8d4cc";
  const berryShade = earned ? "#c8c8d8" : "#b4aca0";
  const ribbon = earned ? "#c5a059" : "#9a9088";
  const ribbonDeep = earned ? "#8a6a2a" : "#6b6258";
  return localize(
    <g>
      <path d="M32 17 C 31 24, 31 30, 32 37" fill="none" stroke={ribbonDeep} strokeWidth="1" strokeLinecap="round" />
      <path d="M32 22 C 27 21, 24 23, 23 27 C 27 27, 30 26, 32 24 Z" fill={leaf} stroke={leafDeep} strokeWidth="0.4" />
      <path d="M32 28 C 27 28, 24 30, 24 33 C 28 33, 30 31, 32 30 Z" fill={leaf} stroke={leafDeep} strokeWidth="0.4" opacity="0.95" />
      <path d="M32 22 C 37 21, 40 23, 41 27 C 37 27, 34 26, 32 24 Z" fill={leaf} stroke={leafDeep} strokeWidth="0.4" />
      <path d="M32 28 C 37 28, 40 30, 40 33 C 36 33, 34 31, 32 30 Z" fill={leaf} stroke={leafDeep} strokeWidth="0.4" opacity="0.95" />
      <circle cx="29" cy="33" r="2" fill={berry} stroke={berryShade} strokeWidth="0.3" />
      <circle cx="35" cy="33" r="2" fill={berry} stroke={berryShade} strokeWidth="0.3" />
      <circle cx="32" cy="36.5" r="2" fill={berry} stroke={berryShade} strokeWidth="0.3" />
      <circle cx="28.5" cy="32.4" r="0.6" fill="#fff" opacity="0.85" />
      <circle cx="34.5" cy="32.4" r="0.6" fill="#fff" opacity="0.85" />
      <path
        d="M30 40 C 28 39, 27 41, 29 42 C 30 41, 31 41, 32 41 C 33 41, 34 41, 35 42 C 37 41, 36 39, 34 40 Z"
        fill={ribbon}
        stroke={ribbonDeep}
        strokeWidth="0.3"
      />
    </g>
  );
}

function Fire({ earned }) {
  const outer = earned ? "#e63946" : "#9a8e84";
  const mid = earned ? "#ff8c42" : "#b4a89e";
  const core = earned ? "#ffe066" : "#cfc8be";
  const deep = earned ? "#9d0208" : "#7a746a";
  const ember = earned ? "#ffb627" : "#b4aca0";
  return localize(
    <g>
      <circle cx="28" cy="20" r="0.9" fill={ember} opacity={earned ? 0.85 : 0.4} />
      <circle cx="36" cy="18" r="0.7" fill={ember} opacity={earned ? 0.75 : 0.35} />
      <circle cx="33" cy="22" r="0.6" fill={ember} opacity={earned ? 0.65 : 0.3} />
      <path d="M32 15 C 37 20, 43 25, 42 33 C 41 40, 37 45, 32 47 C 27 45, 23 40, 22 33 C 21 25, 27 20, 32 15 Z" fill={outer} stroke={deep} strokeWidth="0.5" />
      <path d="M32 21 C 35 25, 39 28, 38 34 C 37 39, 34 43, 32 44 C 30 43, 27 39, 26 34 C 25 28, 29 25, 32 21 Z" fill={mid} />
      <path d="M32 28 C 33 31, 35 33, 34 37 C 33 40, 32 42, 32 43 C 31 42, 30 40, 29 37 C 28 33, 30 31, 32 28 Z" fill={core} />
      <ellipse cx="32" cy="42" rx="3.5" ry="2.2" fill={core} opacity={earned ? 0.85 : 0.45} />
    </g>
  );
}

function Ogham({ earned }) {
  const stone = earned ? "#9a8e6a" : "#9a9088";
  const stoneDark = earned ? "#5a4f3a" : "#6b6258";
  const stoneLight = earned ? "#b8ac8a" : "#b4aca0";
  const cut = earned ? "#2a2010" : "#4a4238";
  const moss = earned ? "#5a7a4a" : "#8a8a82";
  return localize(
    <g>
      <path d="M27 15 L 37 15 L 39 47 L 25 47 Z" fill={stone} stroke={stoneDark} strokeWidth="0.6" />
      <path d="M29 15 L 35 15 L 36.5 47 L 27.5 47 Z" fill={stoneLight} opacity="0.3" />
      <line x1="32" y1="18" x2="32" y2="45" stroke={cut} strokeWidth="1.2" />
      <line x1="32" y1="21" x2="38" y2="21" stroke={cut} strokeWidth="0.9" />
      <line x1="32" y1="24" x2="37" y2="24" stroke={cut} strokeWidth="0.9" />
      <line x1="32" y1="27" x2="38" y2="27" stroke={cut} strokeWidth="0.9" />
      <line x1="32" y1="33" x2="26" y2="33" stroke={cut} strokeWidth="0.9" />
      <line x1="32" y1="36" x2="27" y2="36" stroke={cut} strokeWidth="0.9" />
      <line x1="32" y1="39" x2="26" y2="39" stroke={cut} strokeWidth="0.9" />
      <path d="M26 46 C 28 44, 30 45, 32 44 C 34 45, 36 44, 38 46" fill="none" stroke={moss} strokeWidth="0.8" opacity={earned ? 0.8 : 0.4} />
    </g>
  );
}

function Solstice({ earned }) {
  const sun = earned ? "#ffb627" : "#b4a89e";
  const sunDeep = earned ? "#c5781a" : "#7a746a";
  const ray = earned ? "#ffd98a" : "#c9c2ba";
  const horizon = earned ? "#8a6a2a" : "#6b6258";
  const stone = earned ? "#6b6258" : "#8a8278";
  return localize(
    <g>
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const long = i % 2 === 0;
        const r1 = 13;
        const r2 = long ? 21 : 18;
        return localize(
          <line
            key={i}
            x1={32 + Math.cos(a) * r1}
            y1={32 + Math.sin(a) * r1}
            x2={32 + Math.cos(a) * r2}
            y2={32 + Math.sin(a) * r2}
            stroke={ray}
            strokeWidth={long ? 1.6 : 1.1}
            strokeLinecap="round"
            opacity={earned ? 0.95 : 0.55}
          />
        );
      })}
      <circle cx="32" cy="32" r="9.5" fill={sun} stroke={sunDeep} strokeWidth="0.7" />
      <circle cx="32" cy="32" r="6" fill="none" stroke={sunDeep} strokeWidth="0.5" opacity="0.5" />
      <line x1="17" y1="45" x2="47" y2="45" stroke={horizon} strokeWidth="1.1" opacity={earned ? 0.85 : 0.5} />
      <path d="M40 45 L 40 40 L 43 40 L 43 45 Z" fill={stone} opacity={earned ? 0.8 : 0.5} />
      <path d="M21 45 L 21 42 L 23 42 L 23 45 Z" fill={stone} opacity={earned ? 0.7 : 0.45} />
    </g>
  );
}

function Threshold({ earned }) {
  const stone = earned ? "#9a8e6a" : "#9a9088";
  const stoneDark = earned ? "#5a4f3a" : "#6b6258";
  const stoneLight = earned ? "#b8ac8a" : "#b4aca0";
  const glow = earned ? "#e8c878" : "#bdb6ab";
  const glowDeep = earned ? "#c5a059" : "#9a9088";
  return localize(
    <g>
      <rect x="21" y="18" width="6.5" height="27" rx="1" fill={stone} stroke={stoneDark} strokeWidth="0.5" />
      <rect x="36.5" y="18" width="6.5" height="27" rx="1" fill={stone} stroke={stoneDark} strokeWidth="0.5" />
      <rect x="22" y="19" width="2" height="25" fill={stoneLight} opacity="0.4" />
      <rect x="37.5" y="19" width="2" height="25" fill={stoneLight} opacity="0.4" />
      <rect x="18" y="15" width="28" height="5" rx="1" fill={stone} stroke={stoneDark} strokeWidth="0.5" />
      <path d="M29 15 L 35 15 L 34 11 L 30 11 Z" fill={stoneDark} />
      <rect x="19" y="44" width="26" height="3" rx="0.5" fill={stoneDark} opacity="0.75" />
      <path d="M25 20 L 25 44 L 39 44 L 39 20 Q 32 15, 25 20 Z" fill={glow} opacity={earned ? 0.9 : 0.4} />
      <path d="M25 20 Q 32 15, 39 20" fill="none" stroke={glowDeep} strokeWidth="0.6" opacity={earned ? 0.7 : 0.4} />
      <circle cx="30" cy="28" r="0.7" fill={earned ? "#fff" : "#e0dcd4"} opacity="0.9" />
      <circle cx="34" cy="32" r="0.6" fill={earned ? "#fff" : "#e0dcd4"} opacity="0.8" />
      <circle cx="32" cy="37" r="0.6" fill={earned ? "#fff" : "#e0dcd4"} opacity="0.7" />
    </g>
  );
}

function Grove({ earned }) {
  const trunk = earned ? "#7a5a3a" : "#7a746a";
  const trunkDark = earned ? "#5a3f25" : "#6b6258";
  const crown = earned ? "#5a7a4a" : "#8a8a82";
  const crownDeep = earned ? "#3a5230" : "#6b6b62";
  const crownLight = earned ? "#7a9a5a" : "#9a9a92";
  const berry = earned ? "#fbfbff" : "#d8d4cc";
  const berryShade = earned ? "#c8c8d8" : "#b4aca0";
  return localize(
    <g>
      <path d="M32 44 C 28 46, 24 46, 21 45 M 32 44 C 36 46, 40 46, 43 45" fill="none" stroke={trunkDark} strokeWidth="1.1" strokeLinecap="round" />
      <path d="M30 44 L 30.5 30 L 33.5 30 L 34 44 Z" fill={trunk} stroke={trunkDark} strokeWidth="0.4" />
      <circle cx="32" cy="23" r="11" fill={crown} stroke={crownDeep} strokeWidth="0.5" />
      <circle cx="24" cy="27" r="6.5" fill={crownLight} stroke={crownDeep} strokeWidth="0.4" opacity="0.95" />
      <circle cx="40" cy="27" r="6.5" fill={crownLight} stroke={crownDeep} strokeWidth="0.4" opacity="0.95" />
      <circle cx="32" cy="18" r="6" fill={crownLight} stroke={crownDeep} strokeWidth="0.4" opacity="0.95" />
      <circle cx="28" cy="22" r="0.8" fill={crownDeep} opacity="0.4" />
      <circle cx="36" cy="25" r="0.8" fill={crownDeep} opacity="0.4" />
      <circle cx="29" cy="24" r="1.1" fill={berry} stroke={berryShade} strokeWidth="0.25" />
      <circle cx="35" cy="22" r="1.1" fill={berry} stroke={berryShade} strokeWidth="0.25" />
      <circle cx="33" cy="28" r="1.1" fill={berry} stroke={berryShade} strokeWidth="0.25" />
    </g>
  );
}

export const EMBLEMS = {
  mistletoe: Mistletoe,
  fire: Fire,
  ogham: Ogham,
  solstice: Solstice,
  threshold: Threshold,
  grove: Grove,
};

export default function WhirlpoolBadges({ reached = [] }) {
  const reachedSet = new Set(reached);
  return localize(
    <div className="p-4 border-b border-slate-100">
      <p className="text-sm font-semibold tracking-tight mb-0.5" style={{ fontFamily: SERIF, color: "#5a4a3a" }}>
        Magic achieved
      </p>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-3">
        The Whirlpool — elevations deserved
      </p>
      <div className="grid grid-cols-3 gap-3">
        {WHIRLPOOL_BADGES.map((b) => {
          const earned = reachedSet.has(b.milestone);
          const Emblem = EMBLEMS[b.type];
          return localize(
            <div key={b.milestone} className="flex flex-col items-center text-center group" title={`${b.title} — ${b.milestone} ${b.label}`}>
              <div
                className="transition-transform duration-200 group-hover:scale-110"
                style={{ filter: earned ? "drop-shadow(0 2px 5px rgba(138,106,42,0.4))" : "opacity(0.95)" }}
              >
                <Medallion earned={earned} size={54} palette={PALETTES[b.type]}>
                  <Emblem earned={earned} />
                </Medallion>
              </div>
              <p className="mt-1.5 text-[9.5px] leading-tight font-semibold" style={{ fontFamily: SERIF, color: earned ? "#5a4a3a" : "#9a9088" }}>
                {b.title}
              </p>
              <p className="text-[8.5px] tabular-nums">
                <span style={{ color: earned ? GOLD_DEEP : AQUA, fontWeight: 700 }}>{b.milestone}</span>
                <span style={{ color: "#a89a8a", fontWeight: 400 }}> {b.label}</span>
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}