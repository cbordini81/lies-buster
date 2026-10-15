import React from "react";
import localize from "@/lib/i18n/localize";
import { motion } from "framer-motion";

const TORNADO_IMG =
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/fefac995a_tornado.png/v1/fit/w_1520,h_1520,q_92,usm_0.66_1.00_0.01,enc_webp,quality_auto/fefac995a_tornado.webp";

const PINK = "#FFB8D4";
const GOLD_BRIGHT = "#FFF0C0";
const INDIGO_BRIGHT = "#9CAAF5";

// Feature unlock labels shown beside their milestone number
const FEATURE_LABELS = {
  111: "Full Moon",
  250: "Twin Flames",
  400: "Soul",
};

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
    { y: topY + 268, w: topW * 0.02, milestone: 111 },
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

      {/* Milestone numbers — dim until reached, then luminous silver */}
      {bands.map((b, i) => {
        const reached = total >= b.milestone;
        const label = FEATURE_LABELS[b.milestone];
        return localize(
          <g key={`band${i}`}>
            <motion.text
              x={cx + 108}
              y={b.y + 3}
              textAnchor="start"
              fontSize="8"
              fontWeight={reached ? "700" : "500"}
              fontFamily="'Goudy Old Style', 'Bookman Old Style', Georgia, 'Times New Roman', serif"
              fontStyle="italic"
              fill={reached ? "#F4F2FA" : "#6E6E80"}
              stroke="#050608"
              strokeWidth="2.4"
              paintOrder="stroke"
              animate={
                reached
                  ? { opacity: [0.85, 1, 0.85] }
                  : { opacity: 1 }
              }
              transition={
                reached
                  ? { duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }
                  : { duration: 0 }
              }
              style={{
                letterSpacing: "1.6px",
                filter: reached
                  ? "drop-shadow(0 0 6px rgba(230,225,250,0.95)) drop-shadow(0 0 12px rgba(200,195,235,0.55))"
                  : "drop-shadow(0 0 3px rgba(0,0,0,0.85))",
              }}
            >
              {b.milestone}
            </motion.text>
            {label && (
              <motion.text
                x={cx + 108}
                y={b.y + 13}
                textAnchor="start"
                fontSize="6.5"
                fontWeight={reached ? "600" : "400"}
                fontFamily="'Goudy Old Style', 'Bookman Old Style', Georgia, 'Times New Roman', serif"
                fontStyle="italic"
                fill={reached ? "#C4B8E8" : "#5A5A6E"}
                stroke="#050608"
                strokeWidth="2"
                paintOrder="stroke"
                animate={reached ? { opacity: [0.7, 1, 0.7] } : { opacity: 1 }}
                transition={reached ? { duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 } : { duration: 0 }}
                style={{ letterSpacing: "0.6px" }}
              >
                {label}
              </motion.text>
            )}
          </g>
        );
      })}

    </g>
  );
}