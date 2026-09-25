import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

const REF_IMG =
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/f70c16195_f056c2b61_generated_9f729ce7.png";

// Deceit gauge — the reference photo provides the three outer rims (bronze,
// verdigris, bronze-gold) and the central sun dial.  A CSS background-image
// renders the photo; an SVG overlay covers the photo's face text/needle with a
// maroon ring (leaving the rims and sun dial visible), then draws the dynamic
// face, zone band, text, numerals, and animated needle on top.
//
// Sweep: 0 at 8 o'clock (240°), 90 at 4 o'clock (120°), 240° CW across the top.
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
  const rFace = 116;
  const rArcText = 102;
  const rGlyph = 96;
  const rNum = 88;
  const rTickOut = 82;
  const rTickIn = 76;
  const rMajorIn = 70;
  const rBand = 64;
  const rBotText = 70;
  const rSun = 40;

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

  const GOLD = "#D4AF37";
  const SERIF = "'Goudy Old Style', 'Big Caslon', 'Book Antiqua', Palatino, Georgia, serif";

  const topArc = `M ${pt(rArcText, 320).x} ${pt(rArcText, 320).y} A ${rArcText} ${rArcText} 0 0 1 ${pt(rArcText, 40).x} ${pt(rArcText, 40).y}`;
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

  const GLYPHS = [
    { deg: 280, ch: "△" },
    { deg: 350, ch: "♆" },
    { deg: 20, ch: "☿" },
    { deg: 80, ch: "♀" },
  ];

  // Photo's needle points to ~2 o'clock (60° clockwise from top)
  const photoNeedleRad = (60 * Math.PI) / 180;

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative w-full max-w-[340px] rounded-full overflow-hidden"
        style={{ aspectRatio: "1 / 1", filter: "drop-shadow(0 5px 7px rgba(20,5,5,0.4))" }}
      >
        {/* Reference photo — provides the 3 rims and sun dial */}
        <div
          className="absolute inset-0 w-full h-full"
          style={{
            backgroundImage: `url("${REF_IMG}")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />

        {/* SVG overlay — dynamic face, text, and needle */}
        <svg viewBox={`0 0 ${VB} ${VB}`} className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            {/* Mask: show maroon only in a ring (r=40 to r=116), leaving the
                rims (outside r=116) and sun dial (inside r=40) visible from the
                background photo. */}
            <mask id="faceRingMask">
              <rect x="0" y="0" width={VB} height={VB} fill="black" />
              <circle cx={cx} cy={cy} r={rFace} fill="white" />
              <circle cx={cx} cy={cy} r={rSun} fill="black" />
            </mask>
            <radialGradient id="maroonFace" cx="50%" cy="42%" r="62%">
              <stop offset="0%" stopColor="#6D1116" />
              <stop offset="55%" stopColor="#5D0B0B" />
              <stop offset="100%" stopColor="#2E0606" />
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
            <path id="topArcPath" d={topArc} fill="none" />
            <path id="botArcPath" d={botArc} fill="none" />
          </defs>

          {/* Maroon face ring — covers the photo's face text/numbers while
              leaving the rims and sun dial visible from the background */}
          <rect x="0" y="0" width={VB} height={VB} fill="url(#maroonFace)" mask="url(#faceRingMask)" />

          {/* Inner shadow at the face edge */}
          <circle cx={cx} cy={cy} r={rFace - 1} fill="none" stroke="#1A0404" strokeWidth="6" opacity="0.35" />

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

          {/* Cover the photo's needle — brass strip at 60° (blends with sun ray) */}
          <line
            x1={cx}
            y1={cy}
            x2={cx + rSun * Math.sin(photoNeedleRad)}
            y2={cy - rSun * Math.cos(photoNeedleRad)}
            stroke="#D4AF37"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Hub circle to cover the needle base */}
          <circle cx={cx} cy={cy} r="10" fill="url(#medal)" stroke="#5C3522" strokeWidth="0.6" />

          {/* The needle — metallic with thin red center line */}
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