import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Image } from "@/components/ui/image";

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
  const needleEnd = polar(needleAngle, r - 14);
  const needleBase1 = polar(needleAngle + 90, 6);
  const needleBase2 = polar(needleAngle - 90, 6);

  const label = display < 30 ? "Truthful" : display < 60 ? "Uncertain" : "Deceitful";
  const labelColor = display < 30 ? "text-emerald-600" : display < 60 ? "text-amber-600" : "text-rose-600";

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 220 140" className="w-full max-w-[260px]">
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

        {/* Halo heart at truth end (left) */}
        <g transform="translate(8, 96)">
          <circle cx="11" cy="11" r="13" fill="none" stroke="#fde68a" strokeWidth="2" opacity="0.9" />
          <path
            d="M11 17.5 C 4 13, 4 6.5, 7.5 5 C 10 3.8, 11 6, 11 7.5 C 11 6, 12 3.8, 14.5 5 C 18 6.5, 18 13, 11 17.5 Z"
            fill="#ffffff"
            stroke="#10b981"
            strokeWidth="1.4"
          />
        </g>

        {/* Mask logo at deceit end (right) */}
        <foreignObject x="186" y="80" width="28" height="28">
          <div style={{ width: 28, height: 28, borderRadius: 8, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.15)" }}>
            <Image src="https://media.base44.com/images/public/6aafd5c24c489833c29eef62/672fec1de_generated_image.png" alt="Lies Buster mask" className="w-full h-full" fittingType="fill" />
          </div>
        </foreignObject>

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
            animate={{ rotate: needleAngle - 180 }}
            style={{ originX: `${cx}px`, originY: `${cy}px` }}
            transition={{ type: "spring", stiffness: 60, damping: 14 }}
          />
          <circle cx={cx} cy={cy} r="9" fill="#1e293b" />
          <circle cx={cx} cy={cy} r="4" fill="#fff" />
        </motion.g>
      </svg>

      <div className="-mt-3 text-center">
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