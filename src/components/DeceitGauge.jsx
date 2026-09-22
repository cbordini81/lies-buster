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
    { from: 0, to: 30, color: "#10b981" }, // truthful
    { from: 30, to: 60, color: "#f59e0b" }, // uncertain
    { from: 60, to: 90, color: "#f43f5e" }, // deceit
  ];

  const needleAngle = angleFor(display);
  // Needle is drawn pointing left (base angle 180°) and rotated to the target.
  const BASE = 180;
  const needleEnd = polar(BASE, r - 14);
  const needleBase1 = polar(BASE + 90, 6);
  const needleBase2 = polar(BASE - 90, 6);
  const needleRotation = BASE - needleAngle;

  const label = display < 30 ? "Truthful" : display < 60 ? "Uncertain" : "Deceitful";
  const labelColor = display < 30 ? "text-emerald-600" : display < 60 ? "text-amber-600" : "text-rose-600";

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 220 150" className="w-full max-w-[280px]">
        <defs>
          <radialGradient id="truthHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#fde68a" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="deceitHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fecdd3" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#fecdd3" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#fecdd3" stopOpacity="0" />
          </radialGradient>
          <filter id="softShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="1" stdDeviation="1.2" floodColor="#0f172a" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* Track */}
        <path d={arcPath(startAngle, endAngle, r)} fill="none" stroke="#f1f5f9" strokeWidth="16" strokeLinecap="round" />

        {/* Zone arcs */}
        {zones.map((z, i) => (
          <path
            key={i}
            d={arcPath(angleFor(z.from), angleFor(z.to), r)}
            fill="none"
            stroke={z.color}
            strokeWidth="16"
            strokeLinecap="butt"
            opacity={0.9}
          />
        ))}

        {/* Tick labels */}
        {[0, 30, 60, 90].map((t) => {
          const p = polar(angleFor(t), r + 16);
          return (
            <text key={t} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle" className="fill-slate-400" style={{ fontSize: 11, fontWeight: 600 }}>
              {t}
            </text>
          );
        })}

        {/* Truth end — heart with halo (left) */}
        <g transform="translate(2, 84)" filter="url(#softShadow)">
          <circle cx="14" cy="14" r="14" fill="url(#truthHalo)" />
          <circle cx="14" cy="14" r="11" fill="#ffffff" stroke="#10b981" strokeWidth="1.6" />
          <path
            d="M14 19.5 C 6.5 14.5, 6.5 8, 10.5 6.4 C 12.6 5.6, 14 7.2, 14 8.8 C 14 7.2, 15.4 5.6, 17.5 6.4 C 21.5 8, 21.5 14.5, 14 19.5 Z"
            fill="#ef4444"
            stroke="#b91c1c"
            strokeWidth="0.8"
          />
        </g>

        {/* Deceit end — opera mask (right) */}
        <g transform="translate(192, 84)" filter="url(#softShadow)">
          <circle cx="14" cy="14" r="14" fill="url(#deceitHalo)" />
          <circle cx="14" cy="14" r="11" fill="#1e1b2e" stroke="#f43f5e" strokeWidth="1.6" />
          {/* Tragedy opera mask */}
          <g transform="translate(14, 14)" fill="#ffffff">
            <path
              d="M0 -8 C -5.5 -8, -7 -3, -7 1 C -7 6, -3.5 8.5, 0 8.5 C 3.5 8.5, 7 6, 7 1 C 7 -3, 5.5 -8, 0 -8 Z"
              fill="#ffffff"
            />
            {/* sad almond eyes */}
            <path d="M-4 -1.5 Q -2 -3, 0 -1.3 Q -2 0.3, -4 -1.5 Z" fill="#1e1b2e" />
            <path d="M0 -1.5 Q 2 -3, 4 -1.3 Q 2 0.3, 0 -1.5 Z" fill="#1e1b2e" />
            {/* downturned mouth */}
            <path d="M-2.6 3.6 Q 0 1.8, 2.6 3.6" fill="none" stroke="#1e1b2e" strokeWidth="1.1" strokeLinecap="round" />
          </g>
        </g>

        {/* Needle */}
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <motion.path
            d={`M ${needleBase1.x} ${needleBase1.y} L ${needleEnd.x} ${needleEnd.y} L ${needleBase2.x} ${needleBase2.y} Z`}
            fill="#1e293b"
            initial={false}
            animate={{ rotate: needleRotation }}
            style={{ originX: `${cx}px`, originY: `${cy}px` }}
            transition={{ type: "spring", stiffness: 60, damping: 14 }}
          />
          <circle cx={cx} cy={cy} r="9" fill="#1e293b" />
          <circle cx={cx} cy={cy} r="4" fill="#fff" />
        </motion.g>
      </svg>

      <div className="-mt-4 text-center">
        <div className="flex items-baseline justify-center gap-1">
          <motion.span
            key={display}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold tracking-tight text-slate-900"
          >
            {display}
          </motion.span>
          <span className="text-sm font-medium text-slate-400">/ 90</span>
        </div>
        <p className={`text-sm font-semibold mt-0.5 ${labelColor}`}>{label}</p>
      </div>
    </div>
  );
}