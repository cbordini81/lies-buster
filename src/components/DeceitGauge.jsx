import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Pure-SVG steampunk deceit gauge — fully controllable.
// Hammered copper rim, teal oxidation ring, oxblood maroon face, arc text,
// esoteric glyphs, 0/30/60/90 numerals across the top, sun medallion with
// rivets, and a single moving needle. Scale: 0 at left, 90 at right, gap at
// the bottom for the Truthful / Uncertain / Deceitful labels.
export default function DeceitGauge({ deceitScore }) {
  const MAX = 90;
  const value = Math.min(MAX, Math.round((deceitScore / 100) * MAX));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    setDisplay(value);
  }, [value]);

  const VB = 300;
  const cx = 150;
  const cy = 150;
  const rRim = 142;
  const rOxid = 126;
  const rFace = 116;
  const rGoldLine = 110;
  const rArcText = 104;
  const rGlyph = 100;
  const rNum = 90;
  const rTickOut = 84;
  const rTickIn = 78;
  const rMajorIn = 72;
  const rMedal = 26;

  // Sweep: 0 at left (-90° from up), 90 at right (+90°), 180° arc over the top.
  // Gap at the bottom (180°) holds the verdict labels.
  const angleFor = (v) => -90 + (v / MAX) * 180;
  const pt = (r, deg) => {
    const rad = (deg * Math.PI) / 180;
    return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) };
  };

  const ticks = [];
  for (let v = 0; v <= MAX; v += 5) {
    const a = angleFor(v);
    const major = v % 15 === 0;
    const pOut = pt(rTickOut, a);
    const pIn = pt(major ? rMajorIn : rTickIn, a);
    ticks.push({ v, major, pOut, pIn });
  }

  const accent = display < 30 ? "#10b981" : display < 60 ? "#d97706" : "#c42626";
  const GOLD = "#D4AF37";
  const MAROON = "#4A0404";
  const SERIF = "'Goudy Old Style', 'Big Caslon', 'Book Antiqua', Palatino, Georgia, serif";

  // Arc text paths. Top text: left→right over the top (upright).
  // Bottom text: right→left over the bottom (upright).
  const topArc = `M ${cx - rArcText} ${cy} A ${rArcText} ${rArcText} 0 0 0 ${cx + rArcText} ${cy}`;
  const botArc = `M ${cx + rArcText} ${cy} A ${rArcText} ${rArcText} 0 0 1 ${cx - rArcText} ${cy}`;

  const needleRotation = angleFor(display);
  const tip = { x: cx, y: cy - rTickIn + 2 };

  // Esoteric glyphs around the upper track (between numerals)
  const GLYPHS = [
    { deg: -120, ch: "♆" },
    { deg: -60, ch: "☿" },
    { deg: 0, ch: "△" },
    { deg: 60, ch: "♀" },
    { deg: 120, ch: "♁" },
  ];

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[340px]">
        <svg viewBox={`0 0 ${VB} ${VB}`} className="w-full select-none" style={{ filter: "drop-shadow(0 5px 7px rgba(20,5,5,0.4))" }}>
          <defs>
            <linearGradient id="copperRim" gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="292">
              <stop offset="0%" stopColor="#E8B570" />
              <stop offset="16%" stopColor="#B87333" />
              <stop offset="38%" stopColor="#8B4A1F" />
              <stop offset="55%" stopColor="#5C3317" />
              <stop offset="74%" stopColor="#7A4224" />
              <stop offset="90%" stopColor="#A0522D" />
              <stop offset="100%" stopColor="#3E2410" />
            </linearGradient>
            <radialGradient id="rimSheen" cx="36%" cy="26%" r="46%">
              <stop offset="0%" stopColor="#FFE9C2" stopOpacity="0.85" />
              <stop offset="45%" stopColor="#FFD79A" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#FFD79A" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="oxidRing" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#2F6E64" />
              <stop offset="55%" stopColor="#006D5B" />
              <stop offset="100%" stopColor="#1F4F4F" />
            </radialGradient>
            <radialGradient id="maroonFace" cx="50%" cy="42%" r="62%">
              <stop offset="0%" stopColor="#660000" />
              <stop offset="60%" stopColor="#4A0404" />
              <stop offset="100%" stopColor="#2A0202" />
            </radialGradient>
            <radialGradient id="medal" cx="50%" cy="38%" r="62%">
              <stop offset="0%" stopColor="#FFE9C2" />
              <stop offset="50%" stopColor="#C5A059" />
              <stop offset="100%" stopColor="#7A5A2E" />
            </radialGradient>
            <linearGradient id="needleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F0D89A" />
              <stop offset="55%" stopColor="#C5A059" />
              <stop offset="100%" stopColor="#8A6D33" />
            </linearGradient>
            <filter id="hammered" x="-8%" y="-8%" width="116%" height="116%">
              <feTurbulence type="turbulence" baseFrequency="0.05" numOctaves="2" seed="6" result="t" />
              <feDisplacementMap in="SourceGraphic" in2="t" scale="6" />
            </filter>
            <filter id="faceSheen" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" />
            </filter>
            <path id="topArcPath" d={topArc} fill="none" />
            <path id="botArcPath" d={botArc} fill="none" />
          </defs>

          {/* Hammered copper rim */}
          <g filter="url(#hammered)">
            <circle cx={cx} cy={cy} r={rRim} fill="url(#copperRim)" stroke="#2E1808" strokeWidth="1.5" />
          </g>
          <circle cx={cx} cy={cy} r={rRim} fill="url(#rimSheen)" />
          {/* Hammered dimples around the rim */}
          {Array.from({ length: 40 }).map((_, i) => {
            const a = (i / 40) * 360 + (i % 2) * 4;
            const rr = rRim - 6 - (i % 3) * 2;
            const p = pt(rr, a);
            const r = 1.2 + (i % 3) * 0.6;
            const isLight = i % 2 === 0;
            return (
              <circle key={`dim${i}`} cx={p.x} cy={p.y} r={r} fill={isLight ? "#FFE9C2" : "#2E1808"} opacity={isLight ? 0.55 : 0.6} />
            );
          })}
          <circle cx={cx} cy={cy} r={rRim - 4} fill="none" stroke="#2E1808" strokeWidth="2" opacity="0.6" />

          {/* Teal oxidation ring */}
          <circle cx={cx} cy={cy} r={rOxid} fill="url(#oxidRing)" stroke="#0E2E2A" strokeWidth="0.8" />
          {Array.from({ length: 26 }).map((_, i) => {
            const a = (i / 26) * 360 + 7;
            const rr = rOxid - 3 - (i % 3) * 1.5;
            const p = pt(rr, a);
            const r = 1.6 + (i % 4) * 0.7;
            const isLight = i % 3 !== 0;
            return <circle key={`pat${i}`} cx={p.x} cy={p.y} r={r} fill={isLight ? "#5E9A8C" : "#0E2E2A"} opacity={isLight ? 0.45 : 0.5} />;
          })}

          {/* Maroon face */}
          <circle cx={cx} cy={cy} r={rFace} fill="url(#maroonFace)" stroke="#1A0404" strokeWidth="0.6" />
          {/* Inner shadow vignette for depth */}
          <circle cx={cx} cy={cy} r={rFace - 1} fill="none" stroke="#1A0404" strokeWidth="6" opacity="0.35" />
          <circle cx={cx} cy={cy} r={rGoldLine} fill="none" stroke={GOLD} strokeWidth="0.8" opacity="0.85" />

          {/* Arc text */}
          <text fontFamily={SERIF} fontSize="9.5" fill={GOLD} letterSpacing="2.4" fontWeight="600">
            <textPath href="#topArcPath" startOffset="50%" textAnchor="middle">DECEIT·INDEX</textPath>
          </text>
          <text fontFamily={SERIF} fontSize="7.5" fill={GOLD} letterSpacing="1.6" fontWeight="600">
            <textPath href="#botArcPath" startOffset="50%" textAnchor="middle">THIS IS WHERE YOU HEAL</textPath>
          </text>

          {/* Esoteric glyphs */}
          {GLYPHS.map((g, i) => {
            const p = pt(rGlyph, g.deg);
            return (
              <text key={`gl${i}`} x={p.x} y={p.y + 4} textAnchor="middle" fontSize="12" fill={GOLD} fontFamily={SERIF}>
                {g.ch}
              </text>
            );
          })}

          {/* Numerals 0 / 30 / 60 / 90 */}
          {[0, 30, 60, 90].map((v) => {
            const a = angleFor(v);
            const p = pt(rNum, a);
            return (
              <text key={`num${v}`} x={p.x} y={p.y + 4} textAnchor="middle" fontSize="13" fontFamily={SERIF} fill={GOLD} fontWeight="700">
                {v}
              </text>
            );
          })}

          {/* Tick marks */}
          {ticks.map((t, i) => (
            <line key={`tk${i}`} x1={t.pOut.x} y1={t.pOut.y} x2={t.pIn.x} y2={t.pIn.y} stroke={GOLD} strokeWidth={t.major ? 1.8 : 0.9} strokeLinecap="round" opacity={t.major ? 0.95 : 0.7} />
          ))}

          {/* Verdict labels in the bottom gap */}
          <text x={cx - 50} y={cy + 58} textAnchor="middle" fontSize="7.5" fontFamily={SERIF} fill={GOLD} letterSpacing="0.4">Truthful</text>
          <text x={cx} y={cy + 64} textAnchor="middle" fontSize="7.5" fontFamily={SERIF} fill={GOLD} letterSpacing="0.4">Uncertain</text>
          <text x={cx + 50} y={cy + 58} textAnchor="middle" fontSize="7.5" fontFamily={SERIF} fill={GOLD} letterSpacing="0.4">Deceitful</text>
          <text x={cx} y={cy + 76} textAnchor="middle" fontSize="8" fontFamily={SERIF} fill={GOLD} fontWeight="700">/ 90</text>

          {/* Soft face sheen */}
          <ellipse cx={cx - 30} cy={cy - 52} rx="44" ry="20" fill="#FFFFFF" opacity="0.05" filter="url(#faceSheen)" />

          {/* Sun medallion — 16 rays */}
          <g>
            {Array.from({ length: 16 }).map((_, i) => {
              const a = (i / 16) * 360;
              const rad = (a * Math.PI) / 180;
              const sx = Math.sin(rad);
              const c = Math.cos(rad);
              const baseR = rMedal;
              const tipR = rMedal + 10;
              const w = 2.8;
              const tx = cx + tipR * sx;
              const ty = cy - tipR * c;
              const bx1 = cx + baseR * sx + w * c;
              const by1 = cy - baseR * c + w * sx;
              const bx2 = cx + baseR * sx - w * c;
              const by2 = cy - baseR * c - w * sx;
              return <polygon key={`ray${i}`} points={`${tx},${ty} ${bx1},${by1} ${bx2},${by2}`} fill="#C5A059" stroke="#7A5A2E" strokeWidth="0.3" />;
            })}
            <circle cx={cx} cy={cy} r={rMedal} fill="url(#medal)" stroke="#5C3522" strokeWidth="0.8" />
            {Array.from({ length: 6 }).map((_, i) => {
              const a = 60 * i + 30;
              const p = pt(rMedal - 8, a);
              return <circle key={`rv${i}`} cx={p.x} cy={p.y} r="1.8" fill="#3E2410" stroke="#FFE9C2" strokeWidth="0.4" />;
            })}
            <circle cx={cx} cy={cy} r="8" fill="#2A0202" stroke="#C5A059" strokeWidth="0.6" />
          </g>

          {/* The needle — the only one on the dial */}
          <motion.g
            initial={false}
            animate={{ rotate: needleRotation }}
            style={{ originX: `${cx}px`, originY: `${cy}px` }}
            transition={{ type: "spring", stiffness: 62, damping: 9, mass: 1.15 }}
          >
            <circle cx={cx} cy={cy + 20} r="3.2" fill="#8A6D33" stroke="#5C3522" strokeWidth="0.4" />
            {/* Slender brass needle body */}
            <path
              d={`M ${tip.x} ${tip.y} L ${cx + 2.4} ${cy + 4} L ${cx} ${cy + 12} L ${cx - 2.4} ${cy + 4} Z`}
              fill="url(#needleGrad)"
              stroke="#5C3522"
              strokeWidth="0.3"
            />
            {/* Deep-red tip — just the outer pointing end */}
            <path
              d={`M ${tip.x} ${tip.y} L ${cx + 1.3} ${cy - 44} L ${cx - 1.3} ${cy - 44} Z`}
              fill="#B22222"
            />
            <line x1={tip.x} y1={tip.y} x2={cx} y2={cy + 12} stroke="#F0D89A" strokeWidth="0.7" strokeLinecap="round" opacity="0.5" />
          </motion.g>

          {/* Center cap */}
          <circle cx={cx} cy={cy} r="4.5" fill="#3E2410" stroke="#FFE9C2" strokeWidth="0.7" />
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
            style={{ fontFamily: SERIF, color: GOLD }}
          >
            {display}
          </motion.span>
          <span className="text-sm font-bold" style={{ color: "#8A6D33" }}>/90</span>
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