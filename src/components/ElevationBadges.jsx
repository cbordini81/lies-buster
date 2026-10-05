import React, { useId } from "react";
import localize from "@/lib/i18n/localize";
import Medallion from "@/components/Medallion";

// Level 1 — the two "Elevations deserved" medals: Gold Star and Badge of Honour.

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

export function StarEmblem({ earned }) {
  const raw = useId();
  const id = `star_${raw.replace(/:/g, "")}`;
  const star =
    "M32 19 L34.7 27.2 L43.3 27.4 L36.4 32.6 L38.7 40.8 L32 36 L25.3 40.8 L27.6 32.6 L20.7 27.4 L29.3 27.2 Z";
  return localize(
    <g>
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor={earned ? "#fff3c4" : "#e6e2da"} />
          <stop offset="55%" stopColor={earned ? "#e0a93a" : "#b4aca0"} />
          <stop offset="100%" stopColor={earned ? "#9a6a1a" : "#8a8278"} />
        </radialGradient>
      </defs>
      <path d={star} fill={`url(#${id})`} stroke={earned ? "#8a6a2a" : "#6b6258"} strokeWidth="0.5" strokeLinejoin="round" />
      <path d={star} fill="none" stroke={earned ? "#fff8e0" : "#f2eee8"} strokeWidth="0.4" strokeLinejoin="round" opacity="0.5" />
      <circle cx="29" cy="27" r="0.9" fill="#fff" opacity={earned ? 0.9 : 0.4} />
    </g>
  );
}

function LaurelEmblem({ earned }) {
  const leaf = earned ? "#5a7a4a" : "#8a8a82";
  const leafDeep = earned ? "#3a5230" : "#6b6b62";
  const crown = earned ? "#e8c878" : "#c9c2ba";
  const crownDeep = earned ? "#8a6a2a" : "#6b6258";
  const gemFill = earned ? "#d23a4a" : "#bdb6ab";
  const gemDeep = earned ? "#7a0a14" : "#6b6258";

  const branch = (side) => {
    const pts = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const y = 45 - t * 21;
      const x = 32 + side * (2 + t * 8.5);
      pts.push([x, y]);
    }
    const stem = `M ${pts[0][0]} ${pts[0][1]} ` + pts.slice(1).map((p) => `L ${p[0]} ${p[1]}`).join(" ");
    const leaves = pts.map(([x, y], i) => {
      if (i === 0) return null;
      const angle = side * (58 + i * 5);
      return localize(
        <ellipse
          key={i}
          cx={x}
          cy={y}
          rx="3.1"
          ry="1.4"
          fill={leaf}
          stroke={leafDeep}
          strokeWidth="0.3"
          transform={`rotate(${angle} ${x} ${y})`}
          opacity={earned ? 0.96 : 0.7}
        />
      );
    });
    return localize(
      <g key={side}>
        <path d={stem} fill="none" stroke={leafDeep} strokeWidth="0.8" opacity={earned ? 0.85 : 0.5} />
        {leaves}
      </g>
    );
  };

  return localize(
    <g>
      {branch(-1)}
      {branch(1)}
      {/* central crown */}
      <path
        d="M24 31 L 26.5 24 L 29.5 28 L 32 22 L 34.5 28 L 37.5 24 L 40 31 Z"
        fill={crown}
        stroke={crownDeep}
        strokeWidth="0.4"
        strokeLinejoin="round"
      />
      <rect x="24" y="30.5" width="16" height="2.6" rx="0.5" fill={crown} stroke={crownDeep} strokeWidth="0.3" />
      <circle cx="32" cy="27" r="1.5" fill={gemFill} stroke={gemDeep} strokeWidth="0.3" />
      <circle cx="27.5" cy="28" r="0.9" fill={gemFill} opacity="0.9" />
      <circle cx="36.5" cy="28" r="0.9" fill={gemFill} opacity="0.9" />
      <circle cx="31.6" cy="26.6" r="0.5" fill="#fff" opacity={earned ? 0.8 : 0.4} />
    </g>
  );
}

export default function ElevationBadges({ hasStar, hasBadge }) {
  const items = [
    { key: "star", earned: hasStar, title: "Gold Star", Emblem: StarEmblem },
    { key: "badge", earned: hasBadge, title: "Badge of Honour", Emblem: LaurelEmblem },
  ];
  return localize(
    <div className="flex flex-wrap gap-3">
      {items.map(({ key, earned, title, Emblem }) => (
        <div key={key} className="flex items-center gap-2.5" title={title}>
          <div
            className="transition-transform duration-200 hover:scale-110"
            style={{ filter: earned ? "drop-shadow(0 2px 4px rgba(138,106,42,0.4))" : "grayscale(0.4) opacity(0.8)" }}
          >
            <Medallion earned={earned} size={38}>
              <Emblem earned={earned} />
            </Medallion>
          </div>
          <div className="leading-tight">
            <p className="text-xs font-semibold" style={{ fontFamily: SERIF, color: earned ? "#5a4a3a" : "#9a9088" }}>
              {title}
            </p>
            <p className="text-[10px]" style={{ color: earned ? "#a8843e" : "#a89a8a" }}>
              {earned ? "Earned" : "Sealed"}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}