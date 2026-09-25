import React from "react";

// Six druidic medallion badges for the Whirlpool (second) phase.
// Each maps to a cumulative tornado milestone and renders a distinct emblem.
// earned = the user has reached that milestone.

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

const BRONZE = "#8a6a2a";
const GOLD = "#c5a059";
const GOLD_BRIGHT = "#e8c878";
const STONE = "#9a9088";
const STONE_DARK = "#6b6258";
const GREEN = "#5a7a4a";
const GREEN_DEEP = "#3a5230";

export const WHIRLPOOL_BADGES = [
  { milestone: 150,  type: "mistletoe", title: "The Golden Bough",        subtitle: "150 reckonings" },
  { milestone: 250,  type: "fire",      title: "Keeper of the Living Fire", subtitle: "250 reckonings" },
  { milestone: 400,  type: "ogham",     title: "The Ogham Path",         subtitle: "400 reckonings" },
  { milestone: 600,  type: "solstice",  title: "The Solstice of Becoming", subtitle: "600 reckonings" },
  { milestone: 850,  type: "threshold", title: "Guardian of the Threshold", subtitle: "850 · Twin Flames unlocked" },
  { milestone: 1111, type: "grove",     title: "The Sacred Grove",       subtitle: "1111 reckonings" },
];

function Medallion({ children, earned, ringFrom, ringTo }) {
  const ring = earned ? `url(#ringEarned)` : `url(#ringLocked)`;
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full" style={{ display: "block" }}>
      <defs>
        <radialGradient id="ringEarned" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor={GOLD_BRIGHT} />
          <stop offset="55%" stopColor={GOLD} />
          <stop offset="100%" stopColor={BRONZE} />
        </radialGradient>
        <radialGradient id="ringLocked" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#c9c2ba" />
          <stop offset="60%" stopColor={STONE} />
          <stop offset="100%" stopColor={STONE_DARK} />
        </radialGradient>
        <radialGradient id="faceEarned" cx="50%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#fbf3df" />
          <stop offset="70%" stopColor="#f0e3c4" />
          <stop offset="100%" stopColor="#e2cf9c" />
        </radialGradient>
        <radialGradient id="faceLocked" cx="50%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#e9e5df" />
          <stop offset="70%" stopColor="#d6d0c6" />
          <stop offset="100%" stopColor="#bdb6ab" />
        </radialGradient>
      </defs>

      {/* Outer rope ring */}
      <circle cx="32" cy="32" r="30" fill={ring} />
      <circle cx="32" cy="32" r="30" fill="none" stroke={earned ? "#6b4f1c" : "#5a5248"} strokeWidth="1.2" />
      {/* Knotted dot ring */}
      {Array.from({ length: 24 }).map((_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return (
          <circle
            key={i}
            cx={32 + Math.cos(a) * 27.5}
            cy={32 + Math.sin(a) * 27.5}
            r="0.9"
            fill={earned ? "#6b4f1c" : "#7a746a"}
            opacity={earned ? 0.7 : 0.5}
          />
        );
      })}
      {/* Inner face */}
      <circle cx="32" cy="32" r="23" fill={earned ? "url(#faceEarned)" : "url(#faceLocked)"} />
      <circle cx="32" cy="32" r="23" fill="none" stroke={earned ? BRONZE : STONE_DARK} strokeWidth="0.8" opacity="0.6" />

      {children}

      {/* Sheen */}
      <ellipse cx="26" cy="22" rx="9" ry="4.5" fill="#fff" opacity={earned ? 0.35 : 0.18} />
    </svg>
  );
}

function Mistletoe({ earned }) {
  const leaf = earned ? GREEN : "#8a8a82";
  const leafDeep = earned ? GREEN_DEEP : "#6b6b62";
  const berry = earned ? "#fbfbff" : "#d8d4cc";
  const stem = earned ? "#6b4f1c" : "#6b6258";
  return (
    <g>
      <path d="M32 18 C 26 24, 24 30, 27 36 C 30 33, 33 31, 37 30 C 35 26, 34 22, 32 18 Z" fill={leaf} stroke={leafDeep} strokeWidth="0.6" />
      <path d="M32 18 C 38 22, 42 26, 41 33 C 37 31, 34 30, 32 28 C 33 24, 33 21, 32 18 Z" fill={leaf} stroke={leafDeep} strokeWidth="0.6" opacity="0.92" />
      <path d="M32 18 C 30 24, 31 30, 35 35" fill="none" stroke={stem} strokeWidth="0.9" />
      <circle cx="29" cy="33" r="2.1" fill={berry} stroke={leafDeep} strokeWidth="0.4" />
      <circle cx="35" cy="34" r="2.1" fill={berry} stroke={leafDeep} strokeWidth="0.4" />
      <circle cx="32" cy="38" r="2.1" fill={berry} stroke={leafDeep} strokeWidth="0.4" />
      <circle cx="28.6" cy="32.4" r="0.6" fill="#fff" opacity="0.8" />
      <circle cx="34.6" cy="33.4" r="0.6" fill="#fff" opacity="0.8" />
    </g>
  );
}

function Fire({ earned }) {
  const outer = earned ? "#e63946" : "#9a8e84";
  const mid = earned ? "#ff8c42" : "#b4a89e";
  const core = earned ? "#ffe066" : "#cfc8be";
  const deep = earned ? "#9d0208" : "#7a746a";
  return (
    <g>
      <path d="M32 16 C 38 22, 44 26, 43 34 C 42 40, 38 44, 32 46 C 26 44, 22 40, 21 34 C 20 26, 26 22, 32 16 Z" fill={outer} stroke={deep} strokeWidth="0.6" />
      <path d="M32 22 C 36 26, 40 29, 39 34 C 38 39, 35 42, 32 43 C 29 42, 26 39, 25 34 C 24 29, 28 26, 32 22 Z" fill={mid} />
      <path d="M32 28 C 34 31, 36 33, 35 37 C 34 40, 33 41, 32 42 C 31 41, 30 40, 29 37 C 28 33, 30 31, 32 28 Z" fill={core} />
      <ellipse cx="32" cy="40" rx="3.2" ry="2" fill={core} opacity={earned ? 0.9 : 0.5} />
    </g>
  );
}

function Ogham({ earned }) {
  const stone = earned ? "#8a7e6a" : "#9a9088";
  const stoneDark = earned ? "#5a4f3a" : "#6b6258";
  const cut = earned ? "#3a2f1f" : "#5a5248";
  return (
    <g>
      <path d="M28 16 L 36 16 L 38 46 L 26 46 Z" fill={stone} stroke={stoneDark} strokeWidth="0.7" />
      <path d="M30 16 L 34 16 L 35.5 46 L 28.5 46 Z" fill={stoneDark} opacity="0.35" />
      {/* central stem */}
      <line x1="32" y1="19" x2="32" y2="44" stroke={cut} strokeWidth="1.1" />
      {/* ogham strokes — Beith (birch) like */}
      <line x1="32" y1="22" x2="37" y2="22" stroke={cut} strokeWidth="1" />
      <line x1="32" y1="25" x2="36" y2="25" stroke={cut} strokeWidth="1" />
      <line x1="32" y1="28" x2="37" y2="28" stroke={cut} strokeWidth="1" />
      <line x1="32" y1="34" x2="27" y2="34" stroke={cut} strokeWidth="1" />
      <line x1="32" y1="37" x2="28" y2="37" stroke={cut} strokeWidth="1" />
      <line x1="32" y1="40" x2="27" y2="40" stroke={cut} strokeWidth="1" />
    </g>
  );
}

function Solstice({ earned }) {
  const sun = earned ? "#ffb627" : "#b4a89e";
  const sunDeep = earned ? "#c5781a" : "#7a746a";
  const ray = earned ? "#ffd98a" : "#c9c2ba";
  return (
    <g>
      {/* rays */}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const x1 = 32 + Math.cos(a) * 14;
        const y1 = 32 + Math.sin(a) * 14;
        const x2 = 32 + Math.cos(a) * 20;
        const y2 = 32 + Math.sin(a) * 20;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ray} strokeWidth="1.6" strokeLinecap="round" opacity={earned ? 0.95 : 0.6} />;
      })}
      <circle cx="32" cy="32" r="10" fill={sun} stroke={sunDeep} strokeWidth="0.8" />
      <circle cx="32" cy="32" r="6" fill="none" stroke={sunDeep} strokeWidth="0.6" opacity="0.6" />
      {/* horizon line — longest day */}
      <line x1="18" y1="44" x2="46" y2="44" stroke={sunDeep} strokeWidth="1" opacity={earned ? 0.8 : 0.5} />
    </g>
  );
}

function Threshold({ earned }) {
  const stone = earned ? "#9a8e6a" : "#9a9088";
  const stoneDark = earned ? "#5a4f3a" : "#6b6258";
  const glow = earned ? "#c5a059" : "#bdb6ab";
  return (
    <g>
      {/* two pillars */}
      <rect x="22" y="18" width="6" height="28" rx="1" fill={stone} stroke={stoneDark} strokeWidth="0.6" />
      <rect x="36" y="18" width="6" height="28" rx="1" fill={stone} stroke={stoneDark} strokeWidth="0.6" />
      {/* lintel */}
      <rect x="19" y="16" width="26" height="5" rx="1" fill={stone} stroke={stoneDark} strokeWidth="0.6" />
      {/* threshold step */}
      <rect x="20" y="44" width="24" height="3" rx="0.5" fill={stoneDark} opacity="0.7" />
      {/* glowing doorway */}
      <path d="M26 21 L 26 44 L 38 44 L 38 21 Q 32 17, 26 21 Z" fill={glow} opacity={earned ? 0.85 : 0.4} />
      <path d="M32 21 L 32 44" stroke={stoneDark} strokeWidth="0.5" opacity="0.4" />
      {/* keystone */}
      <path d="M30 16 L 34 16 L 33 13 L 31 13 Z" fill={stoneDark} />
    </g>
  );
}

function Grove({ earned }) {
  const trunk = earned ? "#6b4f2a" : "#7a746a";
  const crown = earned ? GREEN : "#8a8a82";
  const crownDeep = earned ? GREEN_DEEP : "#6b6b62";
  const root = earned ? "#6b4f2a" : "#7a746a";
  return (
    <g>
      {/* roots */}
      <path d="M32 44 C 28 46, 24 46, 22 44 M 32 44 C 36 46, 40 46, 42 44" fill="none" stroke={root} strokeWidth="1.1" strokeLinecap="round" />
      {/* trunk */}
      <path d="M30 44 L 30 30 L 34 30 L 34 44 Z" fill={trunk} />
      {/* canopy — layered foliage */}
      <circle cx="32" cy="24" r="11" fill={crown} stroke={crownDeep} strokeWidth="0.6" />
      <circle cx="25" cy="28" r="6.5" fill={crown} stroke={crownDeep} strokeWidth="0.5" opacity="0.95" />
      <circle cx="39" cy="28" r="6.5" fill={crown} stroke={crownDeep} strokeWidth="0.5" opacity="0.95" />
      <circle cx="32" cy="19" r="6" fill={crown} stroke={crownDeep} strokeWidth="0.5" opacity="0.95" />
      {/* mistletoe berries in the crown */}
      <circle cx="29" cy="24" r="1.1" fill={earned ? "#fbfbff" : "#d8d4cc"} />
      <circle cx="35" cy="22" r="1.1" fill={earned ? "#fbfbff" : "#d8d4cc"} />
      <circle cx="33" cy="28" r="1.1" fill={earned ? "#fbfbff" : "#d8d4cc"} />
    </g>
  );
}

const EMBLEMS = {
  mistletoe: Mistletoe,
  fire: Fire,
  ogham: Ogham,
  solstice: Solstice,
  threshold: Threshold,
  grove: Grove,
};

export default function WhirlpoolBadges({ reached = [] }) {
  const reachedSet = new Set(reached);
  return (
    <div className="p-4 border-b border-slate-100">
      <p className="text-sm font-semibold tracking-tight mb-0.5" style={{ fontFamily: SERIF, color: "#5a4a3a" }}>Magic achieved</p>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-2.5">The Whirlpool — elevations deserved</p>
      <div className="grid grid-cols-3 gap-2.5">
        {WHIRLPOOL_BADGES.map((b) => {
          const earned = reachedSet.has(b.milestone);
          const Emblem = EMBLEMS[b.type];
          return (
            <div
              key={b.milestone}
              className="flex flex-col items-center text-center group"
              title={`${b.title} — ${b.subtitle}`}
            >
              <div
                className="w-14 h-14 transition-transform group-hover:scale-105"
                style={{
                  filter: earned
                    ? "drop-shadow(0 1px 3px rgba(138,106,42,0.35))"
                    : "grayscale(0.3) opacity(0.85)",
                }}
              >
                <Medallion earned={earned}>
                  <Emblem earned={earned} />
                </Medallion>
              </div>
              <p
                className="mt-1 text-[9px] leading-tight font-medium"
                style={{ fontFamily: SERIF, color: earned ? "#5a4a3a" : "#9a9088" }}
              >
                {b.title}
              </p>
              <p className="text-[8px] tabular-nums" style={{ color: "#a89a8a" }}>
                {b.subtitle}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}