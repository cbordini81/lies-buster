import React from "react";
import localize from "@/lib/i18n/localize";
import { motion } from "framer-motion";
import { useTranslation } from "@/lib/i18n/LanguageContext";

// Deceit gauge — pure SVG, hand-drawn authentic rims and sun dial.
// 240° sweep: 0 at 8 o'clock (240°), 90 at 4 o'clock (120°).
export default function DeceitGauge({ deceitScore }) {
  const { t } = useTranslation();
  const MAX = 90;
  // The analyser's deceit score is already on this dial's own 0–90 scale, so
  // it maps straight on. Rescaling it by /100 first put the needle and the
  // printed figure below the percentage shown beside them on the results card.
  const display = Math.max(0, Math.min(MAX, Math.round(deceitScore || 0)));

  const VB = 300;
  const cx = 150;
  const cy = 150;
  const rOuter = 150;
  const rGreen = 137;
  const rInnerBrass = 128;
  const rFace = 120;
  const rTrack = 108;
  const rArcText = 104;
  const rGlyph = 96;
  const rNum = 83;
  const rTickOut = 77;
  const rTickIn = 71;
  const rMajorIn = 65;
  const rBand = 61;
  const rBotText = 72;
  const rSun = 62;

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

  const GOLD = "#C59D5B";
  const GOLD_BRIGHT = "#E8C87A";
  const SERIF = "'Goudy Old Style', 'Big Caslon', 'Book Antiqua', Palatino, Georgia, serif";

  const topArc = `M ${pt(rArcText, 300).x} ${pt(rArcText, 300).y} A ${rArcText} ${rArcText} 0 0 1 ${pt(rArcText, 60).x} ${pt(rArcText, 60).y}`;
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

  // 5 astrological symbols matching the reference image
  const GLYPHS = [
    { deg: 0, ch: "♆" },     // 12 o'clock — Neptune
    { deg: 270, ch: "☼" },   // 9 o'clock — Sun
    { deg: 90, ch: "☾" },     // 3 o'clock — Moon
    { deg: 225, ch: "♁" },  // 7:30 — Earth
    { deg: 135, ch: "☿" },  // 4:30 — Mercury
  ];

  // === Hammered dimples — organic, irregular pits on the outer brass rim ===
  // Each pit has a dark center + a light crescent highlight (the raised metal
  // around a real hammer mark catches light on one side).
  const dimples = [];
  for (let i = 0; i < 2000; i++) {
    const baseAngle = (i / 130) * 360;
    const angleJitter = Math.sin(i * 7.3 + 2.1) * 6;
    const angle = baseAngle + angleJitter;
    const radiusBase = (rOuter + rGreen) / 2;
    const radiusJitter = Math.sin(i * 3.7 + 1.5) * 4;
    const radius = radiusBase + radiusJitter;
    const size = 1.3 + Math.abs(Math.sin(i * 5.1)) * 2.8;
    const depth = 0.25 + Math.abs(Math.cos(i * 2.3)) * 0.4;
    const rad = (angle * Math.PI) / 180;
    const x = cx + radius * Math.sin(rad);
    const y = cy - radius * Math.cos(rad);
    // Highlight is offset toward the top-left light source
    const hlAngle = rad - 0.6;
    const hlOffset = size * 0.35;
    dimples.push({
      x, y, r: size, opacity: depth,
      hx: x + hlOffset * Math.cos(hlAngle),
      hy: y + hlOffset * Math.sin(hlAngle),
      hr: size * 0.55,
    });
  }

  // === Scratches — thin random marks across the copper rim ===
  const scratches = [];
  for (let i = 0; i < 700; i++) {
    const angle = (((i * 53 + 11) % 360) * Math.PI) / 180;
    const radius = (rOuter + rGreen) / 2 + Math.sin(i * 4.7) * 4;
    const length = 4 + Math.abs(Math.sin(i * 3.1)) * 8;
    const width = 0.3 + Math.abs(Math.cos(i * 1.9)) * 0.4;
    const scratchAngle = angle + (Math.sin(i * 2.4) * 0.5);
    const x1 = cx + radius * Math.sin(angle);
    const y1 = cy - radius * Math.cos(angle);
    const x2 = x1 + length * Math.cos(scratchAngle);
    const y2 = y1 + length * Math.sin(scratchAngle);
    scratches.push({ x1, y1, x2, y2, width, dark: i % 2 === 0 });
  }

  // === Patina patches — green oxidation spots on the copper rim ===
  const patina = [];
  for (let i = 0; i < 400; i++) {
    const angle = (((i * 37 + 13) % 360) * Math.PI) / 180;
    const radius = (rOuter + rGreen) / 2 + Math.sin(i * 4.1) * 3;
    const size = 3 + Math.abs(Math.sin(i * 2.7)) * 5;
    patina.push({
      x: cx + radius * Math.sin(angle),
      y: cy - radius * Math.cos(angle),
      r: size,
      opacity: 0.06 + Math.abs(Math.cos(i * 1.7)) * 0.08,
    });
  }

  // === Annulus dimples — hammered pits on the brass cover ring ===
  const annulusInner = 33;
  const annulusOuter = rBand - 3.5;
  const annulusDimples = [];
  for (let i = 0; i < 600; i++) {
    const baseAngle = (i / 97) * 360;
    const angleJitter = Math.sin(i * 6.1 + 3.7) * 5;
    const angle = baseAngle + angleJitter;
    const radiusBase = (annulusInner + annulusOuter) / 2;
    const radiusJitter = Math.sin(i * 4.3 + 2.8) * ((annulusOuter - annulusInner) / 2 - 2);
    const radius = radiusBase + radiusJitter;
    const size = 1.1 + Math.abs(Math.sin(i * 5.7)) * 2.2;
    const depth = 0.25 + Math.abs(Math.cos(i * 3.1)) * 0.4;
    const rad = (angle * Math.PI) / 180;
    const x = cx + radius * Math.sin(rad);
    const y = cy - radius * Math.cos(rad);
    const hlAngle = rad - 0.6;
    const hlOffset = size * 0.35;
    annulusDimples.push({
      x, y, r: size, opacity: depth,
      hx: x + hlOffset * Math.cos(hlAngle),
      hy: y + hlOffset * Math.sin(hlAngle),
      hr: size * 0.55,
    });
  }

  // === Annulus scratches — thin worn marks on the brass cover ===
  const annulusScratches = [];
  for (let i = 0; i < 250; i++) {
    const angle = (((i * 47 + 19) % 360) * Math.PI) / 180;
    const radius = (annulusInner + annulusOuter) / 2 + Math.sin(i * 3.9) * ((annulusOuter - annulusInner) / 2 - 1);
    const length = 3 + Math.abs(Math.sin(i * 2.7)) * 6;
    const width = 0.3 + Math.abs(Math.cos(i * 1.5)) * 0.35;
    const scratchAngle = angle + (Math.sin(i * 1.9) * 0.5);
    const x1 = cx + radius * Math.sin(angle);
    const y1 = cy - radius * Math.cos(angle);
    const x2 = x1 + length * Math.cos(scratchAngle);
    const y2 = y1 + length * Math.sin(scratchAngle);
    annulusScratches.push({ x1, y1, x2, y2, width, dark: i % 2 === 0 });
  }

  // === Annulus patina — oxidation spots on the brass cover ===
  const annulusPatina = [];
  for (let i = 0; i < 120; i++) {
    const angle = (((i * 31 + 5) % 360) * Math.PI) / 180;
    const radius = (annulusInner + annulusOuter) / 2 + Math.sin(i * 5.2) * ((annulusOuter - annulusInner) / 2 - 1);
    const size = 2 + Math.abs(Math.sin(i * 2.3)) * 4;
    annulusPatina.push({
      x: cx + radius * Math.sin(angle),
      y: cy - radius * Math.cos(angle),
      r: size,
      opacity: 0.05 + Math.abs(Math.cos(i * 1.4)) * 0.08,
    });
  }

  // === Verdigris mottle — organic spots on the green ring ===
  const verdigrisMottle = [];
  for (let i = 0; i < 300; i++) {
    const angle = (((i * 51 + 7) % 360) * Math.PI) / 180;
    const radius = (rGreen + rInnerBrass) / 2 + Math.sin(i * 3.3) * 2;
    const size = 1.5 + Math.abs(Math.sin(i * 2.9)) * 3;
    verdigrisMottle.push({
      x: cx + radius * Math.sin(angle),
      y: cy - radius * Math.cos(angle),
      r: size,
      opacity: 0.15 + Math.abs(Math.cos(i * 1.3)) * 0.2,
      dark: i % 3 === 0,
    });
  }

  // === Sun dial — ANCIENT ENGRAVED sun, 12 wavy flame rays + classical face ===
  // Each ray is a curved, flame-like path (quadratic bezier) — like an old
  // alchemical woodcut, not a modern geometric star.
  // === SUN DIAL — 16 alternating rays: wavy flames + straight points ===
  const sunRays = [];
  const RAY_COUNT = 16;
  for (let i = 0; i < RAY_COUNT; i++) {
    const angle = (i * (360 / RAY_COUNT) * Math.PI) / 180;
    const isWavy = i % 2 === 0;
    const r1 = rSun - 1;
    if (isWavy) {
      // Long wavy flame ray — bezier curves
      const r2 = rSun + 18;
      const halfWidth = 0.06;
      const ax = cx + r1 * Math.sin(angle - halfWidth);
      const ay = cy - r1 * Math.cos(angle - halfWidth);
      const bx = cx + r1 * Math.sin(angle + halfWidth);
      const by = cy - r1 * Math.cos(angle + halfWidth);
      const tipX = cx + r2 * Math.sin(angle);
      const tipY = cy - r2 * Math.cos(angle);
      const perpX = Math.cos(angle);
      const perpY = Math.sin(angle);
      const wave = 6;
      const midR = (r1 + r2) / 2;
      const c1x = cx + midR * Math.sin(angle - halfWidth * 0.3) + perpX * wave;
      const c1y = cy - midR * Math.cos(angle - halfWidth * 0.3) - perpY * wave;
      const c2x = cx + midR * Math.sin(angle + halfWidth * 0.3) - perpX * wave;
      const c2y = cy - midR * Math.cos(angle + halfWidth * 0.3) + perpY * wave;
      const path = `M ${ax} ${ay} Q ${c1x} ${c1y} ${tipX} ${tipY} Q ${c2x} ${c2y} ${bx} ${by} Z`;
      sunRays.push({ path, isWavy: true });
    } else {
      // Short straight pointed ray — triangle
      const r2 = rSun + 9;
      const halfWidth = 0.04;
      const ax = cx + r1 * Math.sin(angle - halfWidth);
      const ay = cy - r1 * Math.cos(angle - halfWidth);
      const bx = cx + r1 * Math.sin(angle + halfWidth);
      const by = cy - r1 * Math.cos(angle + halfWidth);
      const tipX = cx + r2 * Math.sin(angle);
      const tipY = cy - r2 * Math.cos(angle);
      const path = `M ${ax} ${ay} L ${tipX} ${tipY} L ${bx} ${by} Z`;
      sunRays.push({ path, isWavy: false });
    }
  }

  // Small 4-pointed stars between ray tips (alchemical decoration)
  const stars = [];
  for (let i = 0; i < RAY_COUNT; i++) {
    const angle = ((i + 0.5) * (360 / RAY_COUNT) * Math.PI) / 180;
    const sr = rSun + 13;
    const sx = cx + sr * Math.sin(angle);
    const sy = cy - sr * Math.cos(angle);
    const sz = 2.2;
    stars.push({
      path: `M ${sx} ${sy - sz} L ${sx + sz * 0.3} ${sy - sz * 0.3} L ${sx + sz} ${sy} L ${sx + sz * 0.3} ${sy + sz * 0.3} L ${sx} ${sy + sz} L ${sx - sz * 0.3} ${sy + sz * 0.3} L ${sx - sz} ${sy} L ${sx - sz * 0.3} ${sy - sz * 0.3} Z`,
    });
  }

  // Crosshatching lines for the sun disc (woodcut shading)
  const hatchLines = [];
  for (let i = -rSun; i < rSun; i += 3.5) {
    const y = cy + i;
    const dx = Math.sqrt(Math.max(0, rSun * rSun - i * i));
    hatchLines.push({ x1: cx - dx, y1: y, x2: cx + dx, y2: y });
  }

  // Face dimensions — refined alchemical/tarot wise sun face
  const faceR = rSun - 14;
  const eyeOffsetX = 9;
  const eyeOffsetY = -6;
  const eyeR = 4.5;

  return localize(
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${VB} ${VB}`}
        className="w-full max-w-[340px]"
        style={{ filter: "drop-shadow(0 5px 8px rgba(20,5,5,0.45))" }}
      >
        <defs>
          {/* Outer hammered copper rim — deep, rich, with 3D lighting */}
          <radialGradient id="outerBrass" cx="38%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#F5C088" />
            <stop offset="8%" stopColor="#E8A96A" />
            <stop offset="18%" stopColor="#D89050" />
            <stop offset="30%" stopColor="#C8843E" />
            <stop offset="42%" stopColor="#B06A36" />
            <stop offset="55%" stopColor="#A65E42" />
            <stop offset="68%" stopColor="#8A4A30" />
            <stop offset="80%" stopColor="#6B3A28" />
            <stop offset="90%" stopColor="#4A2818" />
            <stop offset="97%" stopColor="#3A1E0E" />
            <stop offset="100%" stopColor="#2A1408" />
          </radialGradient>

          {/* Verdigris green rim */}
          <radialGradient id="verdigris" cx="38%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#6BC4A8" />
            <stop offset="12%" stopColor="#5AB498" />
            <stop offset="25%" stopColor="#4AA88E" />
            <stop offset="38%" stopColor="#3A8A72" />
            <stop offset="52%" stopColor="#2E7058" />
            <stop offset="65%" stopColor="#2A6352" />
            <stop offset="78%" stopColor="#1A4234" />
            <stop offset="90%" stopColor="#123028" />
            <stop offset="100%" stopColor="#0D2A20" />
          </radialGradient>

          {/* Inner polished brass rim — sloped transition */}
          <radialGradient id="innerBrass" cx="38%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFF8DC" />
            <stop offset="10%" stopColor="#FFF0C8" />
            <stop offset="22%" stopColor="#F5E0A8" />
            <stop offset="35%" stopColor="#F0D89A" />
            <stop offset="48%" stopColor="#E0C078" />
            <stop offset="60%" stopColor="#C59D5B" />
            <stop offset="72%" stopColor="#B08840" />
            <stop offset="84%" stopColor="#9A7836" />
            <stop offset="94%" stopColor="#7A5826" />
            <stop offset="100%" stopColor="#5C4218" />
          </radialGradient>

          {/* Burgundy gauge face — concave, darkening at edges */}
          <radialGradient id="maroonFace" cx="42%" cy="38%" r="62%">
            <stop offset="0%" stopColor="#8B2024" />
            <stop offset="50%" stopColor="#691A1E" />
            <stop offset="100%" stopColor="#2E0A0C" />
          </radialGradient>

          {/* Sun dial brass — aged, warm, antique gold */}
          <radialGradient id="sunDial" cx="52%" cy="28%" r="68%">
            <stop offset="0%" stopColor="#FFF4D8" />
            <stop offset="15%" stopColor="#FFE9C2" />
            <stop offset="35%" stopColor="#E8C87A" />
            <stop offset="55%" stopColor="#D4AF37" />
            <stop offset="75%" stopColor="#A67C30" />
            <stop offset="90%" stopColor="#7A5224" />
            <stop offset="100%" stopColor="#5C3522" />
          </radialGradient>

          {/* Sun ray gradient — bright base, dark tip, flame-like */}
          <linearGradient id="rayGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF4D8" />
            <stop offset="25%" stopColor="#FFE9C2" />
            <stop offset="55%" stopColor="#D4AF37" />
            <stop offset="80%" stopColor="#A67C30" />
            <stop offset="100%" stopColor="#6A4A20" />
          </linearGradient>

          {/* Dimple — dark pit with light edge (hammered mark) */}
          <radialGradient id="dimple" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1A0A04" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#1A0A04" stopOpacity="0.3" />
            <stop offset="80%" stopColor="#D4A86A" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#D4A86A" stopOpacity="0" />
          </radialGradient>

          {/* Hub medal */}
          <radialGradient id="medal" cx="60%" cy="25%" r="65%">
            <stop offset="0%" stopColor="#FFE9C2" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#7A5A2E" />
          </radialGradient>

          {/* Needle */}
          <linearGradient id="needleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F0D89A" />
            <stop offset="55%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#8A6D33" />
          </linearGradient>

          {/* 3D rim highlight — top-left light source */}
          <radialGradient id="rimHighlight" cx="30%" cy="20%" r="45%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.18" />
            <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>

          {/* Global light from upper-left — bright wash that fades to shadow */}
          <radialGradient id="upperLeftLight" cx="15%" cy="12%" r="90%">
            <stop offset="0%" stopColor="#FFFAEB" stopOpacity="0.55" />
            <stop offset="20%" stopColor="#FFE8C0" stopOpacity="0.35" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="70%" stopColor="#000000" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.4" />
          </radialGradient>

          {/* Specular beam — concentrated light shaft from upper-left */}
          <radialGradient id="lightBeam" cx="10%" cy="8%" r="45%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
            <stop offset="35%" stopColor="#FFF4D0" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>

          {/* Concave face shadow — darkening at the rim edge */}
          <radialGradient id="faceConcave" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0" />
            <stop offset="70%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.5" />
          </radialGradient>

          {/* Rivet 3D gradient */}
          <radialGradient id="rivetGrad" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFE9C2" />
            <stop offset="50%" stopColor="#C59D5B" />
            <stop offset="100%" stopColor="#5C3522" />
          </radialGradient>

          {/* Hammered surface noise filter — coarse grain */}
          <filter id="hammerNoise" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.18" numOctaves="2" seed="7" result="noise" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0 0.06  0 0 0 0.35 0" />
          </filter>

          {/* Fine grain surface noise — adds micro-texture to the copper */}
          <filter id="fineGrain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="1" seed="11" result="noise" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.4  0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0.15 0" />
          </filter>

          {/* Ultra-fine grain — sub-micro pitting for extreme close-up realism */}
          <filter id="microGrain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="19" result="noise" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.3  0 0 0 0 0.15  0 0 0 0.1 0" />
          </filter>
          <filter id="microGrain2" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="1" seed="29" result="noise" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.32  0 0 0 0 0.18  0 0 0 0.09 0" />
          </filter>
          <filter id="microGrain3" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="3.6" numOctaves="1" seed="37" result="noise" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.38  0 0 0 0 0.2  0 0 0 0.08 0" />
          </filter>

          {/* Crushed striation — aggressive, irregular grooves for the inner rim */}
          <filter id="crushedStriation" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="turbulence" baseFrequency="0.015 1.2" numOctaves="2" seed="9" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" result="displaced" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.75  0 0 0 0 0.6  0 0 0 0 0.32  0 0 0 0.25 0" result="grain" />
            <feMerge>
              <feMergeNode in="displaced" />
              <feMergeNode in="grain" />
            </feMerge>
          </filter>

          {/* Verdigris surface noise */}
          <filter id="verdigrisNoise" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.1" numOctaves="2" seed="3" result="noise" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.08  0 0 0 0 0.22  0 0 0 0 0.16  0 0 0 0.3 0" />
          </filter>

          {/* Brushed metal for sun dial */}
          <filter id="brushed" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="1" seed="2" result="noise" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.65  0 0 0 0 0.5  0 0 0 0 0.28  0 0 0 0.12 0" />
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

          {/* Mask for outer rim area only */}
          <mask id="outerRimMask">
            <rect x="0" y="0" width={VB} height={VB} fill="black" />
            <circle cx={cx} cy={cy} r={rOuter} fill="white" />
            <circle cx={cx} cy={cy} r={rGreen} fill="black" />
          </mask>
          {/* Mask for verdigris rim area */}
          <mask id="verdigrisRimMask">
            <rect x="0" y="0" width={VB} height={VB} fill="black" />
            <circle cx={cx} cy={cy} r={rGreen} fill="white" />
            <circle cx={cx} cy={cy} r={rInnerBrass} fill="black" />
          </mask>
          {/* Mask for sun dial area */}
          <mask id="sunDialMask">
            <rect x="0" y="0" width={VB} height={VB} fill="black" />
            <circle cx={cx} cy={cy} r={rSun} fill="white" />
          </mask>
          {/* Clip path for the ancient sun illustration */}
          <clipPath id="sunImageClip">
            <circle cx={cx} cy={cy} r={rSun + 14} />
          </clipPath>
          {/* Clip path for the sun disc (crosshatching) */}
          <clipPath id="sunDialClip">
            <circle cx={cx} cy={cy} r={rSun} />
          </clipPath>
          {/* Mask for brass annulus that covers the image's built-in numbers & second indicator */}
          <mask id="numberCoverMask">
            <rect x="0" y="0" width={VB} height={VB} fill="black" />
            <circle cx={cx} cy={cy} r={rBand - 3.5} fill="white" />
            <circle cx={cx} cy={cy} r={33} fill="black" />
          </mask>
          {/* Mask for inner brass rim area */}
          <mask id="innerBrassMask">
            <rect x="0" y="0" width={VB} height={VB} fill="black" />
            <circle cx={cx} cy={cy} r={rInnerBrass} fill="white" />
            <circle cx={cx} cy={cy} r={rFace} fill="black" />
          </mask>

          <path id="topArcPath" d={topArc} fill="none" />
          <path id="botArcPath" d={botArc} fill="none" />
        </defs>

        {/* ═══ Rim 1 — Outer hammered copper (thick, hand-beaten) ═══ */}
        <circle cx={cx} cy={cy} r={rOuter} fill="url(#outerBrass)" />
        {/* Surface noise texture — coarse grain */}
        <rect x="0" y="0" width={VB} height={VB} fill="white" filter="url(#hammerNoise)" mask="url(#outerRimMask)" opacity="0.35" />
        {/* Fine micro-texture overlay */}
        <rect x="0" y="0" width={VB} height={VB} fill="white" filter="url(#fineGrain)" mask="url(#outerRimMask)" opacity="0.15" />
        {/* Ultra-fine sub-micro pitting — triple layered for deep texture */}
        <rect x="0" y="0" width={VB} height={VB} fill="white" filter="url(#microGrain)" mask="url(#outerRimMask)" opacity="0.08" />
        <rect x="0" y="0" width={VB} height={VB} fill="white" filter="url(#microGrain2)" mask="url(#outerRimMask)" opacity="0.07" />
        <rect x="0" y="0" width={VB} height={VB} fill="white" filter="url(#microGrain3)" mask="url(#outerRimMask)" opacity="0.06" />
        {/* Individual hammered dimples — dark pit + light crescent highlight */}
        {dimples.map((d, i) => (
          <g key={`dim${i}`}>
            <circle cx={d.x} cy={d.y} r={d.r} fill="url(#dimple)" opacity={d.opacity} />
            <circle cx={d.hx} cy={d.hy} r={d.hr} fill="#E8C87A" opacity={d.opacity * 0.3} />
          </g>
        ))}
        {/* Scratches — thin worn marks across the copper */}
        {scratches.map((s, i) => (
          <line
            key={`scr${i}`}
            x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2}
            stroke={s.dark ? "#1A0A04" : "#E8C87A"}
            strokeWidth={s.width}
            opacity={s.dark ? 0.3 : 0.15}
            strokeLinecap="round"
          />
        ))}
        {/* Patina / oxidation patches */}
        {patina.map((p, i) => (
          <circle key={`pat${i}`} cx={p.x} cy={p.y} r={p.r} fill="#2A6352" opacity={p.opacity} />
        ))}
        {/* 3D highlight from top-left light source */}
        <circle cx={cx} cy={cy} r={rOuter} fill="url(#rimHighlight)" />
        {/* Outer edge — dark bevel + bright inner edge */}
        <circle cx={cx} cy={cy} r={rOuter} fill="none" stroke="#2A150A" strokeWidth="1.5" opacity="0.8" />
        <circle cx={cx} cy={cy} r={rOuter - 0.5} fill="none" stroke="#5C3522" strokeWidth="0.8" opacity="0.5" />
        <circle cx={cx} cy={cy} r={rOuter - 2} fill="none" stroke="#D4A86A" strokeWidth="0.4" opacity="0.25" />

        {/* ═══ Rim 2 — Verdigris green (thin, recessed, oxidized) ═══ */}
        <circle cx={cx} cy={cy} r={rGreen} fill="url(#verdigris)" />
        {/* Mottled patina noise */}
        <rect x="0" y="0" width={VB} height={VB} fill="white" filter="url(#verdigrisNoise)" mask="url(#verdigrisRimMask)" opacity="0.3" />
        {/* Fine verdigris micro-texture */}
        <rect x="0" y="0" width={VB} height={VB} fill="white" filter="url(#fineGrain)" mask="url(#verdigrisRimMask)" opacity="0.12" />
        {/* Organic mottle spots */}
        {verdigrisMottle.map((m, i) => (
          <circle
            key={`vm${i}`}
            cx={m.x}
            cy={m.y}
            r={m.r}
            fill={m.dark ? "#1A4234" : "#3A8A72"}
            opacity={m.opacity}
          />
        ))}
        {/* Recessed shadow — top edge of green ring (sunk below brass) */}
        <circle cx={cx} cy={cy} r={rGreen} fill="none" stroke="#0D1F18" strokeWidth="2" opacity="0.7" />
        <circle cx={cx} cy={cy} r={rGreen - 1} fill="none" stroke="#0A1A14" strokeWidth="1" opacity="0.4" />
        {/* Bottom edge highlight (where green meets inner brass) */}
        <circle cx={cx} cy={cy} r={rGreen - 2} fill="none" stroke="#4AA88E" strokeWidth="0.6" opacity="0.3" />

        {/* ═══ Rim 3 — Inner polished brass (slim, sloped transition) ═══ */}
        <circle cx={cx} cy={cy} r={rInnerBrass} fill="url(#innerBrass)" />
        {/* Crushed striation — aggressive, irregular grooves */}
        <rect x="0" y="0" width={VB} height={VB} fill="white" filter="url(#crushedStriation)" mask="url(#innerBrassMask)" opacity="0.28" />
        {/* Sloped highlight — bright top, dark bottom */}
        <circle cx={cx} cy={cy} r={rInnerBrass} fill="url(#rimHighlight)" />
        {/* Bevel layers — dark outer edge, bright inner edge, then dark into face */}
        <circle cx={cx} cy={cy} r={rInnerBrass} fill="none" stroke="#5C3522" strokeWidth="1" opacity="0.6" />
        <circle cx={cx} cy={cy} r={rInnerBrass - 1} fill="none" stroke="#FFE9C2" strokeWidth="0.5" opacity="0.4" />
        <circle cx={cx} cy={cy} r={rInnerBrass - 2} fill="none" stroke="#8A6D33" strokeWidth="0.4" opacity="0.3" />

        {/* ═══ Gauge face — burgundy, concave bowl ═══ */}
        <circle cx={cx} cy={cy} r={rFace} fill="url(#maroonFace)" />
        {/* Concave depth shadow at the rim edge */}
        <circle cx={cx} cy={cy} r={rFace} fill="url(#faceConcave)" />
        <circle cx={cx} cy={cy} r={rFace - 1} fill="none" stroke="#1A0404" strokeWidth="4" opacity="0.5" />

        {/* Thin gold tracking line inside the face */}
        <circle cx={cx} cy={cy} r={rTrack} fill="none" stroke={GOLD} strokeWidth="0.5" opacity="0.4" />

        {/* Arc text */}
        <text fontFamily={SERIF} fontSize="10" fill={GOLD_BRIGHT} letterSpacing="2.4" fontWeight="700">
          <textPath href="#topArcPath" startOffset="50%" textAnchor="middle">{t("gauge.deceitIndex")}</textPath>
        </text>
        <text fontFamily={SERIF} fontSize="8" fill={GOLD} letterSpacing="1.2" fontWeight="700">
          <textPath href="#botArcPath" startOffset="50%" textAnchor="middle">{t("gauge.heal")}</textPath>
        </text>


        {/* 3 esoteric symbols around the tracking line */}
        {GLYPHS.map((g, i) => {
          const p = pt(rGlyph, g.deg);
          return localize(
            <text key={`gl${i}`} x={p.x} y={p.y + 4} textAnchor="middle" fontSize="13" fill={GOLD_BRIGHT} fontFamily={SERIF}>
              {g.ch}
            </text>
          );
        })}

        {/* Numerals 0 / 30 / 60 / 90 */}
        {[0, 30, 60, 90].map((v) => {
          const a = angleFor(v);
          const p = pt(rNum, a);
          return localize(
            <text key={`num${v}`} x={p.x} y={p.y + 4.5} textAnchor="middle" fontSize="14" fontFamily={SERIF} fill={GOLD_BRIGHT} fontWeight="700">
              {v}
            </text>
          );
        })}

        {/* Bottom labels — active one glows in its zone color */}
        <text x={cx - 52} y={cy + 82} textAnchor="middle" fontSize={truthfulActive ? "10" : "8.5"} fontFamily={SERIF} fill={truthfulActive ? "#5BE584" : GOLD} opacity={truthfulActive ? 1 : 0.35} fontWeight="700" filter={truthfulActive ? "url(#labelGlow)" : undefined}>{t("gauge.truthful")}</text>
        <text x={cx} y={cy + 82} textAnchor="middle" fontSize={uncertainActive ? "10" : "8.5"} fontFamily={SERIF} fill={uncertainActive ? "#F7DC6F" : GOLD} opacity={uncertainActive ? 1 : 0.35} fontWeight="700" filter={uncertainActive ? "url(#labelGlow)" : undefined}>{t("gauge.uncertain")}</text>
        <text x={cx + 52} y={cy + 82} textAnchor="middle" fontSize={deceitfulActive ? "10" : "8.5"} fontFamily={SERIF} fill={deceitfulActive ? "#FF6B6B" : GOLD} opacity={deceitfulActive ? 1 : 0.35} fontWeight="700" filter={deceitfulActive ? "url(#labelGlow)" : undefined}>{t("gauge.deceitful")}</text>
        <text x={cx} y={cy + 96} textAnchor="middle" fontSize="11" fontFamily={SERIF} fill={GOLD_BRIGHT} fontWeight="700">{display} / 90</text>

        {/* Tick marks */}
        {ticks.map((t, i) => (
          <line key={`tk${i}`} x1={t.pOut.x} y1={t.pOut.y} x2={t.pIn.x} y2={t.pIn.y} stroke={GOLD} strokeWidth={t.major ? 1.8 : 0.9} strokeLinecap="round" opacity={t.major ? 0.95 : 0.7} />
        ))}



        {/* Soft face sheen */}
        <ellipse cx={cx - 30} cy={cy - 52} rx="44" ry="20" fill="#FFFFFF" opacity="0.04" filter="url(#faceSheen)" />

        {/* ═══ SUN DIAL — reference image, clipped to center circle ═══ */}
        <image
          href="https://media.base44.com/images/public/6aafd5c24c489833c29eef62/7b780e796_f056c2b61_generated_9f729ce7.png"
          x="0" y="0" width={VB} height={VB}
          clipPath="url(#sunDialClip)"
          preserveAspectRatio="xMidYMid slice"
        />

        {/* Brass annulus — aged hammered cover matching the outer rims */}
        <circle cx={cx} cy={cy} r={rBand - 3.5} fill="url(#sunDial)" mask="url(#numberCoverMask)" />
        {/* Coarse hammer noise */}
        <rect x="0" y="0" width={VB} height={VB} fill="white" filter="url(#hammerNoise)" mask="url(#numberCoverMask)" opacity="0.3" />
        {/* Fine grain micro-texture */}
        <rect x="0" y="0" width={VB} height={VB} fill="white" filter="url(#fineGrain)" mask="url(#numberCoverMask)" opacity="0.15" />
        {/* Ultra-fine sub-micro pitting */}
        <rect x="0" y="0" width={VB} height={VB} fill="white" filter="url(#microGrain)" mask="url(#numberCoverMask)" opacity="0.08" />
        <rect x="0" y="0" width={VB} height={VB} fill="white" filter="url(#microGrain2)" mask="url(#numberCoverMask)" opacity="0.07" />
        {/* Brushed metal sheen */}
        <rect x="0" y="0" width={VB} height={VB} fill="white" filter="url(#brushed)" mask="url(#numberCoverMask)" opacity="0.12" />
        {/* Individual hammered dimples — dark pit + light crescent highlight */}
        {annulusDimples.map((d, i) => (
          <g key={`adim${i}`}>
            <circle cx={d.x} cy={d.y} r={d.r} fill="url(#dimple)" opacity={d.opacity} />
            <circle cx={d.hx} cy={d.hy} r={d.hr} fill="#FFE9C2" opacity={d.opacity * 0.3} />
          </g>
        ))}
        {/* Scratches — thin worn marks */}
        {annulusScratches.map((s, i) => (
          <line
            key={`ascr${i}`}
            x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2}
            stroke={s.dark ? "#1A0A04" : "#FFE9C2"}
            strokeWidth={s.width}
            opacity={s.dark ? 0.3 : 0.15}
            strokeLinecap="round"
          />
        ))}
        {/* Patina / oxidation patches */}
        {annulusPatina.map((p, i) => (
          <circle key={`apat${i}`} cx={p.x} cy={p.y} r={p.r} fill="#2A6352" opacity={p.opacity} />
        ))}
        {/* 3D highlight from top-left light source */}
        <circle cx={cx} cy={cy} r={rBand - 3.5} fill="url(#rimHighlight)" mask="url(#numberCoverMask)" />
        {/* Edge bevels — dark inner edge, bright outer edge */}
        <circle cx={cx} cy={cy} r={rBand - 3.5} fill="none" stroke="#5C3522" strokeWidth="1" opacity="0.6" />
        <circle cx={cx} cy={cy} r={rBand - 4.5} fill="none" stroke="#FFE9C2" strokeWidth="0.4" opacity="0.3" />
        <circle cx={cx} cy={cy} r={33} fill="none" stroke="#2A150A" strokeWidth="1.2" opacity="0.7" />
        <circle cx={cx} cy={cy} r={34} fill="none" stroke="#7A5224" strokeWidth="0.5" opacity="0.4" />

        {/* Colored zone band — green / yellow / red (on top of sun dial to cover its numbers) */}
        <path d={arcPath(rBand, 0, 30)} fill="none" stroke="#2ECC71" strokeWidth="7" strokeLinecap="round" opacity="0.8" />
        <path d={arcPath(rBand, 30, 60)} fill="none" stroke="#F1C40F" strokeWidth="7" strokeLinecap="round" opacity="0.8" />
        <path d={arcPath(rBand, 60, 90)} fill="none" stroke="#C0392B" strokeWidth="7" strokeLinecap="round" opacity="0.8" />

        {/* ═══ SINGLE NEEDLE ═══ */}
        <motion.g
          initial={false}
          animate={{ rotate: needleRotation }}
          style={{ originX: `${cx}px`, originY: `${cy}px` }}
          transition={{ type: "tween", duration: 0.5, ease: "easeOut" }}
        >
          {/* Counterweight tail */}
          <circle cx={cx} cy={cy + 18} r="3.2" fill="#8A6D33" stroke="#5C3522" strokeWidth="0.4" />
          {/* Needle body — slender brass with bevel */}
          <path
            d={`M ${tip.x} ${tip.y} L ${cx + 2.4} ${cy + 4} L ${cx} ${cy + 10} L ${cx - 2.4} ${cy + 4} Z`}
            fill="url(#needleGrad)"
            stroke="#5C3522"
            strokeWidth="0.3"
          />
          {/* Thin red center line */}
          <line x1={tip.x} y1={tip.y} x2={cx} y2={cy + 10} stroke="#9A1B1B" strokeWidth="0.9" strokeLinecap="round" opacity="0.85" />
        </motion.g>

        {/* Center cap */}
        <circle cx={cx} cy={cy} r="4.5" fill="#3E2410" stroke="#FFE9C2" strokeWidth="0.7" />
        <circle cx={cx - 1} cy={cy - 1} r="1.5" fill="#5C3522" />

        {/* ═══ GLOBAL LIGHT from upper-left — washes over the whole mechanism ═══ */}
        <circle cx={cx} cy={cy} r={rOuter} fill="url(#upperLeftLight)" />
        <circle cx={cx} cy={cy} r={rOuter} fill="url(#lightBeam)" />
      </svg>
    </div>
  );
}