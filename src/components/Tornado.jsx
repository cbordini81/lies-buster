import React from "react";
import localize from "@/lib/i18n/localize";
import { motion } from "framer-motion";
import { TORNADO_IMG, TORNADO_BANDS } from "@/lib/tornadoMilestones";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const PINK = "#FFB8D4";
const GOLD_BRIGHT = "#FFF0C0";
const INDIGO_BRIGHT = "#9CAAF5";

export default function Tornado({ cx, groundY, total = 0 }) {
  const { t } = useTranslation();
  const topY = groundY - 270;

  // Milestone markers run down the funnel — shared with the phone layout so
  // both read the same milestones.
  const bands = TORNADO_BANDS.map((b) => ({ ...b, y: topY + b.dy }));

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
        const label = b.labelKey ? t(b.labelKey) : null;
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