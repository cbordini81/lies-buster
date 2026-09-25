import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Deceit gauge — matches the reference photo:
// 3 rims (outer hammered brass, middle verdigris green, inner slim brass),
// oxblood face, 180° sweep (0 at 9 o'clock → 90 at 3 o'clock through top),
// central sun dial with 16 rays + 8 rivets, single animated needle.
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
  const rOuter = 150;
  const rGreen = 137;
  const rInnerBrass = 128;
  const rFace = 120;
  const rArcText = 104;
  const rGlyph = 96;
  const rNum = 88;
  const rTickOut = 82;
  const rTickIn = 76;
  const rMajorIn = 70;
  const rBand = 64;
  const rBotText = 72;
  const rSun = 40;

  // 180° sweep: 0 at 9 o'clock (270°), 90 at 3 o'clock (90°), through top
  const angleFor = (v) => 270 + (v / MAX) * 180;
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
  const SERIF = "'Goudy Old Style', 'Big Caslon', 'Book Antiqua', Palatino, Georgia, serif";

  // Top arc: 10 o'clock (300°) → 2 o'clock (60°) through top
  const topArc = `M ${pt(rArcText, 300).x} ${pt(rArcText, 300).y} A ${rArcText} ${rArcText} 0 0 1 ${pt(rArcText, 60).x} ${pt(rArcText, 60).y}`;
  // Bottom arc: 8 o'clock (240°) → 4 o'clock (120°) through bottom
  const botArc = `M ${pt(rBotText, 240).x} ${pt(rBotText, 240).y} A ${rBotText} ${rBotText} 0 0 0 ${pt(rBotText, 120).x} ${pt(rBotText, 120).y}`;

  const arcPath = (r, v1, v2) => {
    const p1 = pt(r, angleFor(v1));
    const p2 = pt(r, angleFor(v2));
    return `M ${p1.x} ${p1.y} A ${r} ${r} 0 0 1 ${p2.x} ${p2.y}`;
  };

  const needleRotation = angleFor(display);
  const tip = { x: cx, y: cy - 78 };

  const truthfulActive = display < 30;
  const uncertainActive = display >= 30 && display < 60;
  const deceitfulActive = display >= 60;

  // Symbols at clock positions per the reference
  const GLYPHS = [
    { deg: 0, ch: "♆" },    // 12 o'clock — Neptune
    { deg: 60, ch: "♀" },   // 2 o'clock — Venus
    { deg: 120, ch: "☿" },  // 4 o'clock — Mercury
    { deg: 240, ch: "⚳" },  // 8 o'clock — Ceres
    { deg: 300, ch: "△" },  // 10 o'clock — Triangle
  ];
  // Sun & moon at 9 and 3 o'clock (slightly outside the numbers)
  const SUN_MOON = [
    { deg: 270, ch: "☉", r: 100 },  // 9 o'clock — Sun
    { deg: 90, ch: "☾", r: 100 },   // 3 o'clock — Moon
  ];

  // Sun dial — 16 rays
  const sunRays = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * 22.5 * Math.PI) / 180;
    const r1 = rSun - 1;
    const r2 = rSun + 5;
    const w = 0.05;
    const x1 = cx + r1 * Math.sin(a - w);
    const y1 = cy - r1 * Math.cos(a - w);
    const x2 = cx + r2 * Math.sin(a);
    const y2 = cy - r2 * Math.cos(a);
    const x3 = cx + r1 * Math.sin(a + w);
    const y3 = cy - r1 * Math.cos(a + w);
    sunRays.push({ points: `${x1},${y1} ${x2},${y2} ${x3},${y3}` });
  }

  // 8 rivets around the sun dial center
  const rivets = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * 45 * Math.PI) / 180;
    const rr = rSun - 12;
    rivets.push({ x: cx + rr * Math.sin(a), y: cy - rr * Math.cos(a) });
  }

  // Hammered dimples on the outer brass rim
  const dimples = [];
  for (let i = 0; i < 40; i++) {
    const a = (i * 9 * Math.PI) / 180;
    const rr = (rOuter + rGreen) / 2;
    const jitter = Math.sin(i * 7.3) * 2;
    dimples.push({
      x: cx + (rr + jitter) * Math.sin(a),
      y: cy - (rr + jitter) * Math.cos(a),
      r: 1.2 + Math.abs(Math.sin(i * 3.1)) * 0.8,
    });
  }

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${VB} ${VB}`}
        className="w-full max-w-[340px]"
        style={{ filter: "drop-shadow(0 5px 7px rgba(20,5,5,0.4))" }}
      >
        <defs>
          {/* Outer hammered brass rim — thick, dark warm tone */}
          <radialGradient id="outerBrass" cx="50%" cy="38%" r="58%">
            <stop offset="0%" stopColor="#A0522D" />
            <stop offset="60%" stopColor="#8B4513" />
            <stop offset="100%" stopColor="#4A2A0E" />
          </radialGradient>
          {/* Middle verdigris green rim — thinner */}
          <radialGradient id="verdigris" cx="50%" cy="38%" r="58%">
            <stop offset="0%" stopColor="#3A8A72" />
            <stop offset="50%" stopColor="#2E6B56" />
            <stop offset="100%" stopColor="#1A4A38" />
          </radialGradient>
          {/* Inner slim brass rim */}
          <radialGradient id="innerBrass" cx="50%" cy="38%" r="58%">
            <stop offset="0%" stopColor="#D4AF37" />
            <stop offset="50%" stopColor="#B8860B" />
            <stop offset="100%" stopColor="#7A5A2E" />
          </radialGradient>
          {/* Oxblood face */}
          <radialGradient id="maroonFace" cx="50%" cy="42%" r="62%">
            <stop offset="0%" stopColor="#7B1818" />
            <stop offset="55%" stopColor="#6B1212" />
            <stop offset="100%" stopColor="#2E0606" />
          </radialGradient>
          {/* Sun dial */}
          <radialGradient id="sunDial" cx="55%" cy="32%" r="62%">
            <stop offset="0%" stopColor="#FFE9C2" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#7A5A2E" />
          </radialGradient>
          <radialGradient id="medal" cx="62%" cy="30%" r="62%">
            <stop offset="0%" stopColor="#FFE9C2" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#7A5A2E" />
          </radialGradient>
          <linearGradient id="needleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F0D89A" />
            <stop offset="55%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#8A6D33" />
          </linearGradient>
          <filter id="faceSheen" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
          <filter id="labelGlow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="1.8" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="gaugeClip">
            <circle cx={cx} cy={cy} r={rOuter} />
          </clipPath>
          <path id="topArcPath" d={topArc} fill="none" />
          <path id="botArcPath" d={botArc} fill="none" />
        </defs>

        <g clipPath="url(#gaugeClip)">
          {/* === 3 RIMS === */}
          {/* Rim 1 — outer hammered brass (thick) */}
          <circle cx={cx} cy={cy} r={rOuter} fill="url(#outerBrass)" />
          {/* Hammered dimples on outer rim */}
          {dimples.map((d, i) => (
            <circle key={`dim${i}`} cx={d.x} cy={d.y} r={d.r} fill="#3A1F0A" opacity="0.35" />
          ))}
          {/* Rim 2 — verdigris green (thinner, flush inside brass) */}
          <circle cx={cx} cy={cy} r={rGreen} fill="url(#verdigris)" />
          {/* Rim 3 — inner slim brass */}
          <circle cx={cx} cy={cy} r={rInnerBrass} fill="url(#innerBrass)" />
          {/* Bevel shadow lines between rims */}
          <circle cx={cx} cy={cy} r={rGreen} fill="none" stroke="#1A0E04" strokeWidth="1" opacity="0.6" />
          <circle cx={cx} cy={cy} r={rInnerBrass} fill="none" stroke="#1A0E04" strokeWidth="0.8" opacity="0.5" />
          {/* Outer rim highlight */}
          <circle cx={cx} cy={cy} r={rOuter} fill="none" stroke="#C8843E" strokeWidth="0.6" opacity="0.4" />

          {/* === FACE === */}
          <circle cx={cx} cy={cy} r={rFace} fill="url(#maroonFace)" />
          <circle cx={cx} cy={cy} r={rFace - 1} fill="none" stroke="#1A0404" strokeWidth="5" opacity="0.4" />

          {/* Colored zone band — green / yellow / red */}
          <path d={arcPath(rBand, 0, 30)} fill="none" stroke="#2ECC71" strokeWidth="7" strokeLinecap="round" opacity="0.85" />
          <path d={arcPath(rBand, 30, 60)} fill="none" stroke="#F1C40F" strokeWidth="7" strokeLinecap="round" opacity="0.85" />
          <path d={arcPath(rBand, 60, 90)} fill="none" stroke="#C0392B" strokeWidth="7" strokeLinecap="round" opacity="0.85" />

          {/* Arc text */}
          <text fontFamily={SERIF} fontSize="10" fill={GOLD} letterSpacing="2.4" fontWeight="700">
            <textPath href="#topArcPath" startOffset="50%" textAnchor="middle">DECEIT·INDEX</textPath>
          </text>
          <text fontFamily={SERIF} fontSize="8" fill={GOLD} letterSpacing="1.2" fontWeight="700">
            <textPath href="#botArcPath" startOffset="50%" textAnchor="middle">THIS IS WHERE YOU HEAL</textPath>
          </text>

          {/* Esoteric glyphs at clock positions */}
          {GLYPHS.map((g, i) => {
            const p = pt(rGlyph, g.deg);
            return (
              <text key={`gl${i}`} x={p.x} y={p.y + 4} textAnchor="middle" fontSize="13" fill={GOLD} fontFamily={SERIF}>
                {g.ch}
              </text>
            );
          })}
          {/* Sun & moon icons at 9 and 3 o'clock */}
          {SUN_MOON.map((g, i) => {
            const p = pt(g.r, g.deg);
            return (
              <text key={`sm${i}`} x={p.x} y={p.y + 4} textAnchor="middle" fontSize="11" fill={GOLD} fontFamily={SERIF} opacity="0.8">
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

          {/* Bottom labels — active one glows in its zone color */}
          <text x={cx - 48} y={cy + 82} textAnchor="middle" fontSize={truthfulActive ? "8.5" : "7"} fontFamily={SERIF} fill={truthfulActive ? "#5BE584" : GOLD} opacity={truthfulActive ? 1 : 0.35} fontWeight="700" filter={truthfulActive ? "url(#labelGlow)" : undefined}>Truthful</text>
          <text x={cx} y={cy + 82} textAnchor="middle" fontSize={uncertainActive ? "8.5" : "7"} fontFamily={SERIF} fill={uncertainActive ? "#F7DC6F" : GOLD} opacity={uncertainActive ? 1 : 0.35} fontWeight="700" filter={uncertainActive ? "url(#labelGlow)" : undefined}>Uncertain</text>
          <text x={cx + 48} y={cy + 82} textAnchor="middle" fontSize={deceitfulActive ? "8.5" : "7"} fontFamily={SERIF} fill={deceitfulActive ? "#FF6B6B" : GOLD} opacity={deceitfulActive ? 1 : 0.35} fontWeight="700" filter={deceitfulActive ? "url(#labelGlow)" : undefined}>Deceitful</text>
          <text x={cx} y={cy + 95} textAnchor="middle" fontSize="9" fontFamily={SERIF} fill={GOLD} fontWeight="700">{display} / 90</text>

          {/* Soft face sheen */}
          <ellipse cx={cx - 30} cy={cy - 52} rx="44" ry="20" fill="#FFFFFF" opacity="0.05" filter="url(#faceSheen)" />

          {/* === SUN DIAL === */}
          {/* 16 sun rays */}
          {sunRays.map((ray, i) => (
            <polygon key={`ray${i}`} points={ray.points} fill="#D4AF37" opacity="0.65" />
          ))}
          {/* Sun disc */}
          <circle cx={cx} cy={cy} r={rSun} fill="url(#sunDial)" stroke="#5C3522" strokeWidth="0.8" />
          {/* Inner concentric circle */}
          <circle cx={cx} cy={cy} r={rSun - 8} fill="none" stroke="#8B6332" strokeWidth="0.6" opacity="0.4" />
          {/* 8 rivets around center */}
          {rivets.map((rv, i) => (
            <circle key={`rv${i}`} cx={rv.x} cy={rv.y} r="1.5" fill="#5C3522" opacity="0.7" />
          ))}

          {/* Hub circle */}
          <circle cx={cx} cy={cy} r="10" fill="url(#medal)" stroke="#5C3522" strokeWidth="0.6" />

          {/* === SINGLE NEEDLE === */}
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
            <line x1={tip.x} y1={tip.y} x2={cx} y2={cy + 10} stroke="#9A1B1B" strokeWidth="0.9" strokeLinecap="round" opacity="0.85" />
          </motion.g>

          {/* Center cap */}
          <circle cx={cx} cy={cy} r="4.5" fill="#3E2410" stroke="#FFE9C2" strokeWidth="0.7" />
        </g>
      </svg>
    </div>
  );
}