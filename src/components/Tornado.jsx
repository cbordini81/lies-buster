import React from "react";
import localize from "@/lib/i18n/localize";
import { motion } from "framer-motion";

const TORNADO_IMG =
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/fefac995a_tornado.png";

const PINK = "#FFB8D4";
const GOLD_BRIGHT = "#FFF0C0";
const INDIGO_BRIGHT = "#9CAAF5";

export default function Tornado({ cx, groundY, total = 0 }) {
  const topY = groundY - 270;
  const topW = 85;

  // Milestone marker positions — mirror the original funnel bands so the
  // numbers keep their place beside the tornado.
  const bands = [
    { y: topY + 15, w: topW * 0.9, milestone: 1111 },
    { y: topY + 55, w: topW * 0.72, milestone: 850 },
    { y: topY + 100, w: topW * 0.52, milestone: 600 },
    { y: topY + 150, w: topW * 0.32, milestone: 400 },
    { y: topY + 200, w: topW * 0.16, milestone: 250 },
    { y: topY + 240, w: topW * 0.06, milestone: 150 },
  ];

  return localize(
    <g>
      <defs>
        <radialGradient id="baseHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={PINK} stopOpacity="0.45" />
          <stop offset="40%" stopColor={GOLD_BRIGHT} stopOpacity="0.2" />
          <stop offset="75%" stopColor={INDIGO_BRIGHT} stopOpacity="0.12" />
          <stop offset="100%" stopColor={INDIGO_BRIGHT} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* The tornado scene — replaces the procedural funnel */}
      <motion.image
        href={TORNADO_IMG}
        x={0}
        y={0}
        width={760}
        height={420}
        preserveAspectRatio="xMidYMid slice"
        animate={{ opacity: [0.92, 1, 0.93, 1, 0.92] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Soft energy halo at the base — multi-color glow */}
      <motion.ellipse
        cx={cx}
        cy={groundY - 2}
        rx={28}
        ry={9}
        fill="url(#baseHalo)"
        animate={{ opacity: [0.4, 0.75, 0.45, 0.7, 0.4], rx: [24, 34, 26, 30, 24] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Milestone numbers — aquamarine until reached, then bold deep gold */}
      {bands.map((b, i) => {
        const reached = total >= b.milestone;
        const label = String(b.milestone);
        const tx = cx + b.w + 12;
        const ty = b.y + 3;
        const padX = 5;
        const padY = 3;
        const boxW = label.length * 8 + padX * 2;
        const boxH = 20;
        return localize(
          <g key={`ms${i}`}>
            <rect
              x={tx - padX}
              y={ty - boxH + padY}
              width={boxW}
              height={boxH}
              rx={5}
              fill={reached ? "rgba(58,40,12,0.82)" : "rgba(6,24,28,0.82)"}
              stroke={reached ? "rgba(255,217,138,0.55)" : "rgba(46,232,197,0.45)"}
              strokeWidth="1"
            />
            <text
              x={tx}
              y={ty}
              textAnchor="start"
              fontSize="13"
              fontWeight={reached ? "900" : "700"}
              fontFamily="Georgia, 'Goudy Old Style', serif"
              fill={reached ? "#FFD98A" : "#5FF7D8"}
              style={{
                letterSpacing: "0.5px",
                filter: reached
                  ? "drop-shadow(0 0 4px rgba(255,217,138,0.95))"
                  : "drop-shadow(0 1px 2px rgba(0,0,0,0.95))",
              }}
            >
              {label}
            </text>
          </g>
        );
      })}

    </g>
  );
}