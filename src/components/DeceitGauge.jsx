import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Pure-SVG steampunk copper deceit gauge.
// Every static element (rim, oxidation, maroon face, ticks, numerals, sun
// medallion) is drawn in code, so the ONLY needle on the dial is the one we
// animate — no baked-in artwork to fight with.
export default function DeceitGauge({ deceitScore }) {
  const MAX = 90;
  const value = Math.min(MAX, Math.round((deceitScore / 100) * MAX));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    setDisplay(value);
  }, [value]);

  // Geometry
  const VB = 300;
  const cx = 150;
  const cy = 150;
  const rRim = 140;
  const rOxid = 128;
  const rFace = 118;
  const rTickOut = 108;
  const rTickIn = 96;
  const rMajorIn = 88;
  const rNum = 78;
  const rMedal = 24;

  // Sweep: 0 at lower-left (-135° from up), 90 at lower-right (+135°), gap at bottom.
  const angleFor = (v) => -135 + (v / MAX) * 270; // degrees from vertical, clockwise +

  const pt = (r, deg) => {
    const rad = (deg * Math.PI) / 180;
    return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) };
  };

  const arcPath = (r, a0, a1) => {
    const p0 = pt(r, a0);
    const p1 = pt(r, a1);
    const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
    const sweep = a1 > a0 ? 1 : 0;
    return `M ${p0.x} ${p0.y} A ${r} ${r} 0 ${large} ${sweep} ${p1.x} ${p1.y}`;
  };

  // Ticks: minor every 5, major every 15, with numerals at majors.
  const ticks = [];
  for (let v = 0; v <= MAX; v += 5) {
    const a = angleFor(v);
    const major = v % 15 === 0;
    const pOut = pt(rTickOut, a);
    const pIn = pt(major ? rMajorIn : rTickIn, a);
    ticks.push({ v, major, pOut, pIn });
  }

  const accent = display < 30 ? "#10b981" : display < 60 ? "#d97706" : "#c42626";
  const SERIF = "'Goudy Old Style', 'Big Caslon', 'Book Antiqua', Palatino, Georgia, serif";

  // Needle geometry pointing straight up (rotation 0 = up)
  const needleRotation = angleFor(display);
  const tip = { x: cx, y: cy - rTickIn + 6 };

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[320px]">
        <svg viewBox={`0 0 ${VB} ${VB}`} className="w-full select-none" style={{ filter: "drop-shadow(0 4px 6px rgba(20,5,5,0.35))" }}>
          <defs>
            <linearGradient id="brassRim" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="290">
              <stop offset="0%" stopColor="#FBEFC4" />
              <stop offset="12%" stopColor="#E8C97A" />
              <stop offset="30%" stopColor="#C9A24E" />
              <stop offset="50%" stopColor="#A8803A" />
              <stop offset="70%" stopColor="#8A6428" />
              <stop offset="88%" stopColor="#B89244" />
              <stop offset="100%" stopColor="#6E4A1E" />
            </linearGradient>
            <radialGradient id="brassSheen" cx="38%" cy="30%" r="42%">
              <stop offset="0%" stopColor="#FFFBE8" stopOpacity="0.85" />
              <stop offset="40%" stopColor="#FFF6D0" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#FFF6D0" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="oxidRing" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#2F6E6A" />
              <stop offset="60%" stopColor="#1F4F4C" />
              <stop offset="100%" stopColor="#143634" />
            </radialGradient>
            <radialGradient id="maroonFace" cx="50%" cy="42%" r="62%">
              <stop offset="0%" stopColor="#5A2230" />
              <stop offset="70%" stopColor="#3A1620" />
              <stop offset="100%" stopColor="#240E14" />
            </radialGradient>
            <radialGradient id="medal" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#F5E2A8" />
              <stop offset="55%" stopColor="#C9A95C" />
              <stop offset="100%" stopColor="#7A5A2E" />
            </radialGradient>
            <linearGradient id="needleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F0D89A" />
              <stop offset="45%" stopColor="#C9A95C" />
              <stop offset="100%" stopColor="#8A6D33" />
            </linearGradient>
            <filter id="faceSheen" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2" />
            </filter>
          </defs>

          {/* Outer brass rim */}
          <circle cx={cx} cy={cy} r={rRim} fill="url(#brassRim)" stroke="#3E2A14" strokeWidth="1.5" />
          {/* Inner bevel shadow */}
          <circle cx={cx} cy={cy} r={rRim - 3} fill="none" stroke="#5C3E18" strokeWidth="2" opacity="0.5" />
          {/* Specular sheen across the upper-left */}
          <circle cx={cx} cy={cy} r={rRim} fill="url(#brassSheen)" />
          {/* Patina speckles */}
          {[
            [0.18, 0.22], [0.78, 0.30], [0.12, 0.70], [0.82, 0.74], [0.50, 0.10], [0.40, 0.86], [0.66, 0.18], [0.24, 0.50],
          ].map((p, i) => {
            const ang = p[0] * 360;
            const rr = rRim - 5 - p[1] * 4;
            const s = pt(rr, ang);
            return <circle key={`pat${i}`} cx={s.x} cy={s.y} r={1.6} fill="#3F5A4E" opacity="0.55" />;
          })}
          {/* Rivets around the rim */}
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * 360;
            const p = pt((rRim + rOxid) / 2, a);
            return <circle key={`rv${i}`} cx={p.x} cy={p.y} r="2.4" fill="#5C3522" stroke="#E6C87C" strokeWidth="0.5" />;
          })}
          {/* Teal oxidation ring */}
          <circle cx={cx} cy={cy} r={rOxid} fill="url(#oxidRing)" stroke="#0E2A28" strokeWidth="0.8" />
          {/* Maroon face */}
          <circle cx={cx} cy={cy} r={rFace} fill="url(#maroonFace)" stroke="#1A0A10" strokeWidth="0.6" />

          {/* Colored arc bands: green / amber / red over the sweep */}
          {[
            { from: 0, to: 30, color: "#2F8F5B" },
            { from: 30, to: 60, color: "#C98A2E" },
            { from: 60, to: 90, color: "#B23030" },
          ].map((b, i) => (
            <path
              key={`band${i}`}
              d={arcPath(rTickOut + 4, angleFor(b.from), angleFor(b.to))}
              fill="none"
              stroke={b.color}
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.85"
            />
          ))}

          {/* Tick marks */}
          {ticks.map((t, i) => (
            <line
              key={`tk${i}`}
              x1={t.pOut.x}
              y1={t.pOut.y}
              x2={t.pIn.x}
              y2={t.pIn.y}
              stroke={t.major ? "#E6C87C" : "#9C7B3E"}
              strokeWidth={t.major ? 2 : 1}
              strokeLinecap="round"
            />
          ))}

          {/* Numerals at major ticks */}
          {ticks.filter((t) => t.major).map((t) => {
            const p = pt(rNum, t.v === 0 ? angleFor(0) + 4 : t.v === MAX ? angleFor(MAX) - 4 : angleFor(t.v));
            return (
              <text
                key={`num${t.v}`}
                x={p.x}
                y={p.y + 4}
                textAnchor="middle"
                fontSize="11"
                fontFamily={SERIF}
                fill="#E6C87C"
                fontWeight="700"
              >
                {t.v}
              </text>
            );
          })}

          {/* Soft face sheen */}
          <ellipse cx={cx - 28} cy={cy - 50} rx="46" ry="22" fill="#FFFFFF" opacity="0.05" filter="url(#faceSheen)" />

          {/* Sun medallion in the center */}
          <circle cx={cx} cy={cy} r={rMedal} fill="url(#medal)" stroke="#5C3522" strokeWidth="0.8" />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * 360;
            const p1 = pt(rMedal + 1, a);
            const p2 = pt(rMedal + 6, a);
            return <line key={`ray${i}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#C9A95C" strokeWidth="1.2" strokeLinecap="round" />;
          })}
          <circle cx={cx} cy={cy} r="9" fill="#3A1620" stroke="#C9A95C" strokeWidth="0.6" />

          {/* The needle — the only one on the dial */}
          <motion.g
            initial={false}
            animate={{ rotate: needleRotation }}
            style={{ originX: `${cx}px`, originY: `${cy}px` }}
            transition={{ type: "spring", stiffness: 62, damping: 9, mass: 1.15 }}
          >
            <circle cx={cx} cy={cy + 24} r="4" fill="#8A6D33" stroke="#5C3522" strokeWidth="0.6" />
            <path
              d={`M ${tip.x} ${tip.y} L ${cx + 3.5} ${cy + 12} L ${cx} ${cy + 18} L ${cx - 3.5} ${cy + 12} Z`}
              fill="url(#needleGrad)"
              stroke="#5C3522"
              strokeWidth="0.5"
            />
            <path
              d={`M ${tip.x} ${tip.y} L ${cx + 1.8} ${cy + 14} L ${cx - 1.8} ${cy + 14} Z`}
              fill={accent}
            />
            <line x1={tip.x} y1={tip.y} x2={cx} y2={cy + 18} stroke="#F0D89A" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
          </motion.g>

          {/* Center cap */}
          <circle cx={cx} cy={cy} r="5" fill="#5C3522" stroke="#E6C87C" strokeWidth="0.8" />
        </svg>
      </div>

      <div className="text-center mt-1">
        <div className="flex items-baseline justify-center gap-1">
          <motion.span
            key={display}
            initial={{ opacity: 0, y: 4, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 62, damping: 9 }}
            className="text-5xl font-extrabold tracking-tighter"
            style={{ fontFamily: SERIF, color: "#C9A95C" }}
          >
            {display}
          </motion.span>
          <span className="text-sm font-bold" style={{ color: "#8A6D33" }}>/ 90</span>
        </div>
        <div className="flex items-center justify-center gap-5 mt-1 text-[11px] font-bold uppercase tracking-wider" style={{ fontFamily: SERIF }}>
          <span className={display < 30 ? "text-emerald-700" : "text-stone-400"}>Truthful</span>
          <span className={display >= 30 && display < 60 ? "text-amber-700" : "text-stone-400"}>Uncertain</span>
          <span className={display >= 60 ? "text-rose-700" : "text-stone-400"}>Deceitful</span>
        </div>
      </div>
    </div>
  );
}