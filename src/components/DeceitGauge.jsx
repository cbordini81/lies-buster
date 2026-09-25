import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Pure-SVG steampunk deceit gauge — fully controllable.
// Sweep: 0 at left (9 o'clock / 270°), 90 at right (3 o'clock / 90°),
// 180° clockwise across the top. Gap at the bottom for labels.
// Hammered copper rim with oval dimples, teal oxidation, oxblood face,
// green/yellow/red zone band, arc text, glyphs, sun medallion, single needle.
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
  const rInnerRim = 120;
  const rFace = 116;
  const rGoldLine = 109;
  const rArcText = 102;
  const rGlyph = 96;
  const rNum = 88;
  const rTickOut = 82;
  const rTickIn = 76;
  const rMajorIn = 70;
  const rBand = 64;
  const rBotText = 70;
  const rMedal = 26;

  // Sweep: 0 at 8 o'clock (240°), 90 at 4 o'clock (120°), 240° CW across the top.
  const angleFor = (v) => 240 + (v / MAX) * 240;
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

  const GOLD = "#C5A059";
  const SERIF = "'Goudy Old Style', 'Big Caslon', 'Book Antiqua', Palatino, Georgia, serif";

  // Arc text paths.
  // Top: 320° → 40° CW through top (upright, left-to-right).
  const topArc = `M ${pt(rArcText, 320).x} ${pt(rArcText, 320).y} A ${rArcText} ${rArcText} 0 0 1 ${pt(rArcText, 40).x} ${pt(rArcText, 40).y}`;
  // Bottom: 120° → 240° CW through bottom (upright, right-to-left).
  const botArc = `M ${pt(rBotText, 240).x} ${pt(rBotText, 240).y} A ${rBotText} ${rBotText} 0 0 0 ${pt(rBotText, 120).x} ${pt(rBotText, 120).y}`;

  // Colored zone band arcs (CW = sweep-flag 1).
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

  // Glyphs along the sweep and in the gap
  const GLYPHS = [
    { deg: 280, ch: "△" },
    { deg: 350, ch: "♆" },
    { deg: 20, ch: "☿" },
    { deg: 80, ch: "♀" },
  ];

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[340px]">
        <svg viewBox={`0 0 ${VB} ${VB}`} className="w-full select-none" style={{ filter: "drop-shadow(0 5px 7px rgba(20,5,5,0.4))" }}>
          <defs>
            <linearGradient id="copperRim" gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="292">
              <stop offset="0%" stopColor="#E8A57F" />
              <stop offset="6%" stopColor="#D89060" />
              <stop offset="16%" stopColor="#B07340" />
              <stop offset="30%" stopColor="#A86546" />
              <stop offset="44%" stopColor="#8A5030" />
              <stop offset="52%" stopColor="#5D3220" />
              <stop offset="64%" stopColor="#8A5030" />
              <stop offset="80%" stopColor="#A86546" />
              <stop offset="92%" stopColor="#B07340" />
              <stop offset="100%" stopColor="#4A2818" />
            </linearGradient>
            <radialGradient id="rimSheen" cx="67%" cy="14%" r="42%">
              <stop offset="0%" stopColor="#FFE3C0" stopOpacity="0.9" />
              <stop offset="25%" stopColor="#FFD09A" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FFD09A" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="dimple" cx="42%" cy="38%" r="58%">
              <stop offset="0%" stopColor="#1E0E04" stopOpacity="0.98" />
              <stop offset="25%" stopColor="#3D1F12" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#6D4022" stopOpacity="0.65" />
              <stop offset="82%" stopColor="#C4854A" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#E8A57F" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="dimpleHi" cx="26%" cy="20%" r="28%">
              <stop offset="0%" stopColor="#FFE3C0" stopOpacity="0.9" />
              <stop offset="45%" stopColor="#FFD09A" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#FFD09A" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="oxidRing" cx="58%" cy="36%" r="60%">
              <stop offset="0%" stopColor="#5C8B7A" />
              <stop offset="20%" stopColor="#3A6B5E" />
              <stop offset="45%" stopColor="#2A4F44" />
              <stop offset="72%" stopColor="#1E3A32" />
              <stop offset="100%" stopColor="#0A221C" />
            </radialGradient>
            <linearGradient id="innerRim" gradientUnits="userSpaceOnUse" x1="0" y1="30" x2="0" y2="270">
              <stop offset="0%" stopColor="#E8A57F" />
              <stop offset="18%" stopColor="#D4AF37" />
              <stop offset="50%" stopColor="#A88A4A" />
              <stop offset="82%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#7A5A2E" />
            </linearGradient>
            <radialGradient id="innerRimSheen" cx="68%" cy="16%" r="44%">
              <stop offset="0%" stopColor="#FFE3C0" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FFE3C0" stopOpacity="0" />
            </radialGradient>
            <filter id="verdigris" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="turbulence" baseFrequency="0.05" numOctaves="3" seed="9" result="vgT" />
              <feDisplacementMap in="SourceGraphic" in2="vgT" scale="3" result="disp" />
              <feTurbulence type="fractalNoise" baseFrequency="0.11" numOctaves="4" seed="5" result="surfT" />
              <feColorMatrix in="surfT" type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.42  0 0 0 0 0.36  0 0 0 0.45 0" result="greenT" />
              <feComposite in="greenT" in2="disp" operator="in" result="clipV" />
              <feBlend in="disp" in2="clipV" mode="multiply" />
            </filter>
            <radialGradient id="maroonFace" cx="50%" cy="42%" r="62%">
              <stop offset="0%" stopColor="#7A1414" />
              <stop offset="55%" stopColor="#5D0B0B" />
              <stop offset="100%" stopColor="#2E0606" />
            </radialGradient>
            <radialGradient id="medal" cx="62%" cy="30%" r="62%">
              <stop offset="0%" stopColor="#FFE9C2" />
              <stop offset="50%" stopColor="#C5A059" />
              <stop offset="100%" stopColor="#7A5A2E" />
            </radialGradient>
            <linearGradient id="needleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F0D89A" />
              <stop offset="55%" stopColor="#C5A059" />
              <stop offset="100%" stopColor="#8A6D33" />
            </linearGradient>
            <filter id="hammered" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="turbulence" baseFrequency="0.032" numOctaves="3" seed="6" result="edgeT" />
              <feDisplacementMap in="SourceGraphic" in2="edgeT" scale="7" result="disp" />
              <feTurbulence type="turbulence" baseFrequency="0.055" numOctaves="4" seed="3" result="surfT" />
              <feColorMatrix in="surfT" type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.32  0 0 0 0 0.1  0 0 0 0.6 0" result="brownT" />
              <feComposite in="brownT" in2="disp" operator="in" result="clipT" />
              <feBlend in="disp" in2="clipT" mode="multiply" />
            </filter>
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
            <mask id="rimMask">
              <circle cx={cx} cy={cy} r={rRim + 2} fill="white" />
              <circle cx={cx} cy={cy} r={rOxid - 1} fill="black" />
            </mask>
            <path id="topArcPath" d={topArc} fill="none" />
            <path id="botArcPath" d={botArc} fill="none" />
          </defs>

          {/* Outer cast shadow — rim sits above the face */}
          <circle cx={cx} cy={cy} r={rRim + 2} fill="none" stroke="#1A0A04" strokeWidth="5" opacity="0.4" filter="url(#faceSheen)" />
          {/* Hammered copper rim with surface texture */}
          <g filter="url(#hammered)">
            <circle cx={cx} cy={cy} r={rRim} fill="url(#copperRim)" stroke="#2E1808" strokeWidth="1.5" />
          </g>
          <circle cx={cx} cy={cy} r={rRim} fill="url(#rimSheen)" />
          {/* Rounded outer edge — bright light catching the top of the rim */}
          <circle cx={cx} cy={cy} r={rRim - 0.5} fill="none" stroke="#D28C4B" strokeWidth="2" opacity="0.55" />
          {/* Oval hammered dimples — overlapping concave indentations with highlights */}
          <g mask="url(#rimMask)">
            {Array.from({ length: 88 }).map((_, i) => {
              const a = (i / 88) * 360 + (i % 2) * 2.5;
              const rr = rRim - 4 - (i % 6) * 2.3;
              const p = pt(rr, a);
              const rx = 4.8 + (i % 5) * 1.8;
              const ry = rx * (0.5 + (i % 4) * 0.17);
              const rot = (i * 37) % 180;
              return (
                <g key={`dim${i}`} transform={`rotate(${rot} ${p.x} ${p.y})`}>
                  <ellipse cx={p.x} cy={p.y} rx={rx} ry={ry} fill="url(#dimple)" />
                  <ellipse cx={p.x - rx * 0.2} cy={p.y - ry * 0.24} rx={rx * 0.72} ry={ry * 0.72} fill="url(#dimpleHi)" />
                </g>
              );
            })}
          </g>
          {/* Inner bevel — face recesses below the rim */}
          <circle cx={cx} cy={cy} r={rRim - 2} fill="none" stroke="#1A0A04" strokeWidth="3.5" opacity="0.5" />
          <circle cx={cx} cy={cy} r={rOxid + 1.5} fill="none" stroke="#2E1808" strokeWidth="1.5" opacity="0.45" />

          {/* Verdigris oxidation ring — rich weathered copper green with organic texture */}
          <g filter="url(#verdigris)">
            <circle cx={cx} cy={cy} r={rOxid} fill="url(#oxidRing)" stroke="#0A3028" strokeWidth="0.8" />
          </g>
          {/* Mottled patina — large varied green patches */}
          {Array.from({ length: 64 }).map((_, i) => {
            const a = (i / 64) * 360 + (i % 3) * 2;
            const rr = rOxid - 2 - (i % 5) * 1.8;
            const p = pt(rr, a);
            const r = 1.2 + (i % 6) * 0.9;
            const variant = i % 5;
            const fill = variant === 0 ? "#5C8B7A" : variant === 1 ? "#3A6B5E" : variant === 2 ? "#2A4F44" : variant === 3 ? "#3A423D" : "#4A7A6A";
            return <circle key={`pat${i}`} cx={p.x} cy={p.y} r={r} fill={fill} opacity={0.25 + (i % 4) * 0.15} />;
          })}
          {/* Oxidation cracks — thin dark streaks radiating inward */}
          {Array.from({ length: 16 }).map((_, i) => {
            const a = (i / 16) * 360 + 8;
            const p1 = pt(rOxid - 1, a);
            const p2 = pt(rOxid - 7, a + (i % 2 === 0 ? 2 : -2));
            return <line key={`crk${i}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#0A3028" strokeWidth="0.6" opacity="0.4" />;
          })}
          {/* Sea-foam highlights where light catches the edge */}
          {Array.from({ length: 28 }).map((_, i) => {
            const a = (i / 28) * 360 + 6;
            const p = pt(rOxid - 3.5 - (i % 3) * 1.2, a);
            return <circle key={`foam${i}`} cx={p.x} cy={p.y} r={0.9 + (i % 4) * 0.5} fill="#8BD4BE" opacity={0.3 + (i % 3) * 0.12} />;
          })}
          {/* Verdigris sheen — soft light from upper left */}
          <circle cx={cx} cy={cy} r={rOxid} fill="url(#rimSheen)" opacity="0.3" />
          {/* Inner shadow at the verdigris inner edge */}
          <circle cx={cx} cy={cy} r={rOxid - 1} fill="none" stroke="#08221C" strokeWidth="2" opacity="0.45" />

          {/* Inner brass/gold rim — smooth beveled band with sheen from 2 o'clock */}
          <circle cx={cx} cy={cy} r={rInnerRim} fill="none" stroke="url(#innerRim)" strokeWidth="4.5" />
          <circle cx={cx} cy={cy} r={rInnerRim} fill="none" stroke="url(#innerRimSheen)" strokeWidth="4.5" />
          <circle cx={cx} cy={cy} r={rInnerRim + 2} fill="none" stroke="#1A0A04" strokeWidth="1" opacity="0.4" />
          <circle cx={cx} cy={cy} r={rInnerRim - 2} fill="none" stroke="#1A0A04" strokeWidth="1" opacity="0.5" />

          {/* Maroon face */}
          <circle cx={cx} cy={cy} r={rFace} fill="url(#maroonFace)" stroke="#1A0404" strokeWidth="0.6" />
          <circle cx={cx} cy={cy} r={rFace - 1} fill="none" stroke="#1A0404" strokeWidth="6" opacity="0.35" />

          {/* Colored zone band — green / yellow / red beneath the numbers */}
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

          {/* Bottom labels — active one glows in its zone color */}
          <text x={cx - 48} y={cy + 82} textAnchor="middle" fontSize={truthfulActive ? "8.5" : "7"} fontFamily={SERIF} fill={truthfulActive ? "#5BE584" : GOLD} opacity={truthfulActive ? 1 : 0.35} fontWeight="700" filter={truthfulActive ? "url(#labelGlow)" : undefined}>Truthful</text>
          <text x={cx} y={cy + 82} textAnchor="middle" fontSize={uncertainActive ? "8.5" : "7"} fontFamily={SERIF} fill={uncertainActive ? "#F7DC6F" : GOLD} opacity={uncertainActive ? 1 : 0.35} fontWeight="700" filter={uncertainActive ? "url(#labelGlow)" : undefined}>Uncertain</text>
          <text x={cx + 48} y={cy + 82} textAnchor="middle" fontSize={deceitfulActive ? "8.5" : "7"} fontFamily={SERIF} fill={deceitfulActive ? "#FF6B6B" : GOLD} opacity={deceitfulActive ? 1 : 0.35} fontWeight="700" filter={deceitfulActive ? "url(#labelGlow)" : undefined}>Deceitful</text>
          <text x={cx} y={cy + 95} textAnchor="middle" fontSize="9" fontFamily={SERIF} fill={GOLD} fontWeight="700">{display} / 90</text>

          {/* Soft face sheen */}
          <ellipse cx={cx - 30} cy={cy - 52} rx="44" ry="20" fill="#FFFFFF" opacity="0.05" filter="url(#faceSheen)" />

          {/* Sun medallion — 12 pointed rays, brushed brass, light from 2 o'clock */}
          <g>
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * 360;
              const rad = (a * Math.PI) / 180;
              const sx = Math.sin(rad);
              const c = Math.cos(rad);
              const baseR = rMedal;
              const tipR = rMedal + 12;
              const w = 3.4;
              const tx = cx + tipR * sx;
              const ty = cy - tipR * c;
              const bx1 = cx + baseR * sx + w * c;
              const by1 = cy - baseR * c + w * sx;
              const bx2 = cx + baseR * sx - w * c;
              const by2 = cy - baseR * c - w * sx;
              return <polygon key={`ray${i}`} points={`${tx},${ty} ${bx1},${by1} ${bx2},${by2}`} fill="#C5A059" stroke="#7A5A2E" strokeWidth="0.3" />;
            })}
            <circle cx={cx} cy={cy} r={rMedal} fill="url(#medal)" stroke="#5C3522" strokeWidth="0.8" />
            {/* Brushed finish — concentric rings on the hub */}
            {[rMedal - 4, rMedal - 8, rMedal - 12].map((rr, i) => (
              <circle key={`brush${i}`} cx={cx} cy={cy} r={rr} fill="none" stroke="#A88A4A" strokeWidth="0.3" opacity="0.25" />
            ))}
            {/* 6 rivets around the hub */}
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
            {/* Thin red line running down the center of the needle */}
            <line x1={tip.x} y1={tip.y} x2={cx} y2={cy + 10} stroke="#9A1B1B" strokeWidth="0.9" strokeLinecap="round" opacity="0.85" />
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
          <span className={truthfulActive ? "text-emerald-500" : "text-stone-400"} style={truthfulActive ? { textShadow: "0 0 10px rgba(46,204,113,0.7)", fontSize: "13px" } : {}}>Truthful</span>
          <span className={uncertainActive ? "text-amber-500" : "text-stone-400"} style={uncertainActive ? { textShadow: "0 0 10px rgba(241,196,15,0.7)", fontSize: "13px" } : {}}>Uncertain</span>
          <span className={deceitfulActive ? "text-rose-500" : "text-stone-400"} style={deceitfulActive ? { textShadow: "0 0 10px rgba(231,76,60,0.7)", fontSize: "13px" } : {}}>Deceitful</span>
        </div>
      </div>
    </div>
  );
}