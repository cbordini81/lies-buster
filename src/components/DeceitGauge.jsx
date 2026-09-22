import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Gauge maps deceit score (0-100) to a 0-90 meter scale.
// 0 = completely truthful, 90 = absolute deceit.
export default function DeceitGauge({ deceitScore }) {
  const MAX = 90;
  const value = Math.min(MAX, Math.round((deceitScore / 100) * MAX));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    setDisplay(value);
  }, [value]);

  // Geometry
  const cx = 110;
  const cy = 110;
  const r = 88;
  const startAngle = 180; // left
  const endAngle = 0; // right
  const angleFor = (v) => startAngle - (v / MAX) * (startAngle - endAngle);

  const polar = (angle, radius) => {
    const rad = (angle * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy - radius * Math.sin(rad) };
  };

  const arcPath = (a0, a1, radius) => {
    const p0 = polar(a0, radius);
    const p1 = polar(a1, radius);
    const large = Math.abs(a0 - a1) > 180 ? 1 : 0;
    const sweep = a0 > a1 ? 1 : 0;
    return `M ${p0.x} ${p0.y} A ${radius} ${radius} 0 ${large} ${sweep} ${p1.x} ${p1.y}`;
  };

  // Zone arcs
  const zones = [
    { from: 0, to: 30, fromColor: "#34d399", toColor: "#059669", glow: "#10b981" }, // truthful
    { from: 30, to: 60, fromColor: "#fbbf24", toColor: "#d97706", glow: "#f59e0b" }, // uncertain
    { from: 60, to: 90, fromColor: "#fb7185", toColor: "#e11d48", glow: "#f43f5e" }, // deceit
  ];

  const activeZone = display < 30 ? zones[0] : display < 60 ? zones[1] : zones[2];

  const needleAngle = angleFor(display);
  // Needle is drawn pointing left (base angle 180°) and rotated to the target.
  const BASE = 180;
  const needleEnd = polar(BASE, r - 12);
  const needleBase1 = polar(BASE + 90, 5);
  const needleBase2 = polar(BASE - 90, 5);
  const needleRotation = BASE - needleAngle;

  const label = display < 30 ? "Truthful" : display < 60 ? "Uncertain" : "Deceitful";
  const labelColor = display < 30 ? "text-emerald-600" : display < 60 ? "text-amber-600" : "text-rose-600";

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 220 160" className="w-full max-w-[300px]">
        <defs>
          <radialGradient id="truthHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#bbf7d0" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#bbf7d0" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#bbf7d0" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="deceitHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fecdd3" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#fecdd3" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#fecdd3" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="zone0" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={zones[0].fromColor} />
            <stop offset="100%" stopColor={zones[0].toColor} />
          </linearGradient>
          <linearGradient id="zone1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={zones[1].fromColor} />
            <stop offset="100%" stopColor={zones[1].toColor} />
          </linearGradient>
          <linearGradient id="zone2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={zones[2].fromColor} />
            <stop offset="100%" stopColor={zones[2].toColor} />
          </linearGradient>
          <radialGradient id="hubGrad" cx="35%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="60%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </radialGradient>
          <filter id="zoneGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="needleGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="softShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="1.6" floodColor="#0f172a" floodOpacity="0.28" />
          </filter>
          <clipPath id="logoClip">
            <circle cx="14" cy="14" r="11" />
          </clipPath>
        </defs>

        {/* Soft backdrop glow */}
        <circle cx={cx} cy={cy} r={r + 6} fill={activeZone.glow} opacity="0.07" />

        {/* Track */}
        <path d={arcPath(startAngle, endAngle, r)} fill="none" stroke="#e2e8f0" strokeWidth="18" strokeLinecap="round" />
        <path d={arcPath(startAngle, endAngle, r)} fill="none" stroke="#0f172a" strokeWidth="18" strokeLinecap="round" opacity="0.04" />

        {/* Zone arcs with gradient + glow */}
        {zones.map((z, i) => (
          <path
            key={i}
            d={arcPath(angleFor(z.from), angleFor(z.to), r)}
            fill="none"
            stroke={`url(#zone${i})`}
            strokeWidth="14"
            strokeLinecap="butt"
            filter="url(#zoneGlow)"
            opacity={0.95}
          />
        ))}

        {/* Inner highlight line */}
        <path d={arcPath(startAngle, endAngle, r - 7)} fill="none" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />

        {/* Tick marks */}
        {Array.from({ length: 19 }, (_, i) => i * 5).map((t) => {
          const outer = polar(angleFor(t), r + 9);
          const inner = polar(angleFor(t), r + 4);
          const major = t % 30 === 0;
          return (
            <line
              key={t}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke="#94a3b8"
              strokeWidth={major ? 1.8 : 1}
              strokeLinecap="round"
              opacity={major ? 0.9 : 0.5}
            />
          );
        })}

        {/* Tick labels */}
        {[0, 30, 60, 90].map((t) => {
          const p = polar(angleFor(t), r + 20);
          return (
            <text key={t} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle" className="fill-slate-500" style={{ fontSize: 11, fontWeight: 700 }}>
              {t}
            </text>
          );
        })}

        {/* Truth end — white heart with halo (left) */}
        <g transform="translate(2, 84)" filter="url(#softShadow)">
          <circle cx="14" cy="14" r="15" fill="url(#truthHalo)" />
          <circle cx="14" cy="14" r="11" fill="#ffffff" stroke="#10b981" strokeWidth="1.8" />
          <path
            d="M14 19.5 C 6.5 14.5, 6.5 8, 10.5 6.4 C 12.6 5.6, 14 7.2, 14 8.8 C 14 7.2, 15.4 5.6, 17.5 6.4 C 21.5 8, 21.5 14.5, 14 19.5 Z"
            fill="#ffffff"
            stroke="#10b981"
            strokeWidth="0.9"
          />
        </g>

        {/* Deceit end — app logo (right) */}
        <g transform="translate(192, 84)" filter="url(#softShadow)">
          <circle cx="14" cy="14" r="15" fill="url(#deceitHalo)" />
          <circle cx="14" cy="14" r="11" fill="#ffffff" stroke="#f43f5e" strokeWidth="1.8" />
          <image
            href="https://media.base44.com/images/public/6aafd5c24c489833c29eef62/672fec1de_generated_image.png"
            x="3"
            y="3"
            width="22"
            height="22"
            clipPath="url(#logoClip)"
            preserveAspectRatio="xMidYMid slice"
          />
        </g>

        {/* Needle */}
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <motion.path
            d={`M ${needleBase1.x} ${needleBase1.y} L ${needleEnd.x} ${needleEnd.y} L ${needleBase2.x} ${needleBase2.y} Z`}
            fill="#0f172a"
            initial={false}
            animate={{ rotate: needleRotation }}
            style={{ originX: `${cx}px`, originY: `${cy}px` }}
            transition={{ type: "spring", stiffness: 60, damping: 14 }}
            filter="url(#needleGlow)"
          />
          {/* Colored needle tip */}
          <motion.circle
            cx={needleEnd.x}
            cy={needleEnd.y}
            r="2.4"
            fill={activeZone.glow}
            initial={false}
            animate={{ rotate: needleRotation }}
            style={{ originX: `${cx}px`, originY: `${cy}px` }}
            transition={{ type: "spring", stiffness: 60, damping: 14 }}
          />
          <circle cx={cx} cy={cy} r="11" fill="url(#hubGrad)" stroke="#0f172a" strokeWidth="1" filter="url(#softShadow)" />
          <circle cx={cx} cy={cy} r="4.5" fill="#fff" />
          <circle cx={cx - 1.4} cy={cy - 1.4} r="1.6" fill="#cbd5e1" opacity="0.7" />
        </motion.g>
      </svg>

      <div className="-mt-6 text-center">
        <div className="flex items-baseline justify-center gap-1">
          <motion.span
            key={display}
            initial={{ opacity: 0, y: 4, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="text-5xl font-extrabold tracking-tighter text-slate-900"
            style={{ textShadow: `0 2px 18px ${activeZone.glow}55` }}
          >
            {display}
          </motion.span>
          <span className="text-sm font-bold text-slate-400">/ 90</span>
        </div>
        <p className={`text-sm font-bold mt-0.5 uppercase tracking-wider ${labelColor}`}>{label}</p>
      </div>
    </div>
  );
}