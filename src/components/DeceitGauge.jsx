import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Pure-SVG steampunk deceit gauge — fully controllable.
// Sweep: 0 at the bottom (270° std), 90 at upper-left (150° std), 240° CCW.
// Hammered copper rim, teal oxidation, oxblood face, arc text, glyphs,
// green/yellow/red zone band, sun medallion, single moving needle.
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
  const rArcText = 103;
  const rGlyph = 97;
  const rNum = 89;
  const rTickOut = 83;
  const rTickIn = 77;
  const rMajorIn = 71;
  const rBand = 65;
  const rBotText = 53;
  const rMedal = 26;

  // Sweep: 0 at bottom (my-angle 180°), 90 at upper-left (my-angle 300°).
  // Goes CCW (decreasing my-angle) 240°: 180 → 100 → 20 → 300.
  const angleFor = (v) => 180 - (v / MAX) * 240;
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

  const GOLD = "#D4AF37";
  const MAROON = "#4A0404";
  const SERIF = "'Goudy Old Style', 'Big Caslon', 'Book Antiqua', Palatino, Georgia, serif";

  // Arc text paths.
  // Top: 320° → 40° CW through top (upright, left-to-right).
  const topArc = `M ${pt(rArcText, 320).x} ${pt(rArcText, 320).y} A ${rArcText} ${rArcText} 0 0 1 ${pt(rArcText, 40).x} ${pt(rArcText, 40).y}`;
  // Bottom: 120° → 240° CW through bottom (upright, right-to-left).
  const botArc = `M ${pt(rBotText, 120).x} ${pt(rBotText, 120).y} A ${rBotText} ${rBotText} 0 0 1 ${pt(rBotText, 240).x} ${pt(rBotText, 240).y}`;

  // Colored zone band arcs (CCW = sweep-flag 0).
  const arcPath = (r, v1, v2) => {
    const p1 = pt(r, angleFor(v1));
    const p2 = pt(r, angleFor(v2));
    return `M ${p1.x} ${p1.y} A ${r} ${r} 0 0 0 ${p2.x} ${p2.y}`;
  };
  // Dark track behind the band (full 240° sweep, large-arc=1).
  const trackPath = `M ${pt(rBand, angleFor(0)).x} ${pt(rBand, angleFor(0)).y} A ${rBand} ${rBand} 0 1 0 ${pt(rBand, angleFor(MAX)).x} ${pt(rBand, angleFor(MAX)).y}`;

  const needleRotation = angleFor(display);
  const tip = { x: cx, y: cy - 80 };

  // Glyphs along the sweep between numerals
  const GLYPHS = [
    { deg: 160, ch: "♆" },
    { deg: 125, ch: "☿" },
    { deg: 80, ch: "☽" },
    { deg: 45, ch: "♀" },
    { deg: 350, ch: "♁" },
    { deg: 320, ch: "△" },
  ];

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[340px]">
        <svg viewBox={`0 0 ${VB} ${VB}`} className="w-full select-none" style={{ filter: "drop-shadow(0 5px 7px rgba(20,5,5,0.4))" }}>
          <defs>
            <linearGradient id="copperRim" gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="292">
              <stop offset="0%" stopColor="#F4D99B" />
              <stop offset="12%" stopColor="#D4A05A" />
              <stop offset="28%" stopColor="#B87333" />
              <stop offset="44%" stopColor="#8B4A1F" />
              <stop offset="58%" stopColor="#5C3317" />
              <stop offset="72%" stopColor="#7A4224" />
              <stop offset="86%" stopColor="#A0522D" />
              <stop offset="100%" stopColor="#3E2410" />
            </linearGradient>
            <radialGradient id="rimSheen" cx="34%" cy="24%" r="48%">
              <stop offset="0%" stopColor="#FFF4D6" stopOpacity="0.9" />
              <stop offset="40%" stopColor="#FFE3A8" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#FFE3A8" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="dimple" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#2E1808" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#5C3317" stopOpacity="0.45" />
              <stop offset="88%" stopColor="#F4D99B" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#F4D99B" stopOpacity="0" />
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
              <feTurbulence type="turbulence" baseFrequency="0.045" numOctaves="2" seed="6" result="edgeT" />
              <feDisplacementMap in="SourceGraphic" in2="edgeT" scale="5" result="disp" />
              <feTurbulence type="turbulence" baseFrequency="0.085" numOctaves="3" seed="3" result="surfT" />
              <feColorMatrix in="surfT" type="matrix" values="0 0 0 0 0.62  0 0 0 0 0.38  0 0 0 0 0.12  0 0 0 0.55 0" result="brownT" />
              <feComposite in="brownT" in2="disp" operator="in" result="clipT" />
              <feBlend in="disp" in2="clipT" mode="multiply" />
            </filter>
            <filter id="faceSheen" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" />
            </filter>
            <mask id="rimMask">
              <circle cx={cx} cy={cy} r={rRim + 2} fill="white" />
              <circle cx={cx} cy={cy} r={rOxid - 1} fill="black" />
            </mask>
            <path id="topArcPath" d={topArc} fill="none" />
            <path id="botArcPath" d={botArc} fill="none" />
          </defs>

          {/* Hammered copper rim with surface texture */}
          <g filter="url(#hammered)">
            <circle cx={cx} cy={cy} r={rRim} fill="url(#copperRim)" stroke="#2E1808" strokeWidth="1.5" />
          </g>
          {/* Specular sheen */}
          <circle cx={cx} cy={cy} r={rRim} fill="url(#rimSheen)" />
          {/* 3D hammered dimples — clipped to the rim ring */}
          <g mask="url(#rimMask)">
            {Array.from({ length: 48 }).map((_, i) => {
              const a = (i / 48) * 360 + (i % 2) * 3.7;
              const rr = rRim - 5 - (i % 5) * 2.2;
              const p = pt(rr, a);
              const r = 2.2 + (i % 4) * 1.1;
              return <circle key={`dim${i}`} cx={p.x} cy={p.y} r={r} fill="url(#dimple)" />;
            })}
          </g>
          {/* Inner bevel shadow */}
          <circle cx={cx} cy={cy} r={rRim - 3} fill="none" stroke="#2E1808" strokeWidth="2.5" opacity="0.55" />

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
          <circle cx={cx} cy={cy} r={rFace - 1} fill="none" stroke="#1A0404" strokeWidth="6" opacity="0.35" />
          <circle cx={cx} cy={cy} r={rGoldLine} fill="none" stroke={GOLD} strokeWidth="0.8" opacity="0.85" />

          {/* Colored zone band — green / yellow / red beneath the numbers */}
          <path d={trackPath} fill="none" stroke="#1A0404" strokeWidth="9" strokeLinecap="round" opacity="0.5" />
          <path d={arcPath(rBand, 0, 30)} fill="none" stroke="#2ECC71" strokeWidth="7" strokeLinecap="round" opacity="0.85" />
          <path d={arcPath(rBand, 30, 60)} fill="none" stroke="#F1C40F" strokeWidth="7" strokeLinecap="round" opacity="0.85" />
          <path d={arcPath(rBand, 60, 90)} fill="none" stroke="#C0392B" strokeWidth="7" strokeLinecap="round" opacity="0.85" />

          {/* Arc text */}
          <text fontFamily={SERIF} fontSize="10" fill={GOLD} letterSpacing="2.4" fontWeight="700">
            <textPath href="#topArcPath" startOffset="50%" textAnchor="middle">DECEIT·INDEX</textPath>
          </text>
          <text fontFamily={SERIF} fontSize="6.5" fill={GOLD} letterSpacing="1.4" fontWeight="600">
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
              <text key={`num${v}`} x={p.x} y={p.y + 4.5} textAnchor="middle" fontSize="14" fontFamily={SERIF} fill={GOLD} fontWeight="700">
                {v}
              </text>
            );
          })}

          {/* Tick marks */}
          {ticks.map((t, i) => (
            <line key={`tk${i}`} x1={t.pOut.x} y1={t.pOut.y} x2={t.pIn.x} y2={t.pIn.y} stroke={GOLD} strokeWidth={t.major ? 1.8 : 0.9} strokeLinecap="round" opacity={t.major ? 0.95 : 0.7} />
          ))}

          {/* Soft face sheen */}
          <ellipse cx={cx - 30} cy={cy - 52} rx="44" ry="20" fill="#FFFFFF" opacity="0.05" filter="url(#faceSheen)" />

          {/* Sun medallion — 16 pointed rays */}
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
            <circle cx={cx} cy={cy + 18} r="3.2" fill="#8A6D33" stroke="#5C3522" strokeWidth="0.4" />
            <path
              d={`M ${tip.x} ${tip.y} L ${cx + 2.4} ${cy + 4} L ${cx} ${cy + 10} L ${cx - 2.4} ${cy + 4} Z`}
              fill="url(#needleGrad)"
              stroke="#5C3522"
              strokeWidth="0.3"
            />
            {/* Deep-red tip — just the outer pointing end */}
            <path
              d={`M ${tip.x} ${tip.y} L ${cx + 1.3} ${cy - 50} L ${cx - 1.3} ${cy - 50} Z`}
              fill="#B22222"
            />
            <line x1={tip.x} y1={tip.y} x2={cx} y2={cy + 10} stroke="#F0D89A" strokeWidth="0.7" strokeLinecap="round" opacity="0.5" />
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