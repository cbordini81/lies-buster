import React, { useMemo } from "react";
import localize from "@/lib/i18n/localize";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const TRUTH_COLOR = "#5C7A4E";
const DECEIT_COLOR = "#A0522D";
const INK = "#4A3728";
const MUTE = "#8B7355";
const RULE = "#E0D4C0";
const TRACK = "#F0E6D2";

export default function VintageScoreChart({ data }) {
  const rows = useMemo(
    () =>
      data
        .filter((d) => d.count > 0)
        .slice(-12)
        .map((d) => ({ ...d })),
    [data]
  );

  if (rows.length === 0) {
    return localize(
      <p className="text-sm italic" style={{ fontFamily: SERIF, color: MUTE }}>
        No scores recorded yet.
      </p>
    );
  }

  const W = 640;
  const H = 280;
  const padL = 28;
  const padR = 12;
  const padT = 16;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const groupW = plotW / rows.length;
  const barW = Math.min(18, groupW * 0.32);
  const gap = 3;

  const y = (v) => padT + plotH - (v / 100) * plotH;

  return localize(
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: 480 }}>
        {/* Horizontal rules */}
        {[0, 25, 50, 75, 100].map((tick) => (
          <g key={tick}>
            <line
              x1={padL}
              x2={W - padR}
              y1={y(tick)}
              y2={y(tick)}
              stroke={RULE}
              strokeDasharray={tick === 50 ? "4 4" : "2 4"}
            />
            <text
              x={padL - 6}
              y={y(tick) + 3}
              textAnchor="end"
              fontSize="9"
              fill={MUTE}
              fontFamily={SERIF}
            >
              {tick}
            </text>
          </g>
        ))}

        {/* Bars */}
        {rows.map((d, i) => {
          const cx = padL + groupW * i + groupW / 2;
          const truthX = cx - barW - gap / 2;
          const deceitX = cx + gap / 2;
          const truthH = (d.truth / 100) * plotH;
          const deceitH = (d.deceit / 100) * plotH;
          return localize(
            <g key={i}>
              <rect
                x={truthX}
                y={y(d.truth)}
                width={barW}
                height={Math.max(0, truthH)}
                rx={1.5}
                fill={TRUTH_COLOR}
                opacity={0.92}
              />
              <rect
                x={deceitX}
                y={y(d.deceit)}
                width={barW}
                height={Math.max(0, deceitH)}
                rx={1.5}
                fill={DECEIT_COLOR}
                opacity={0.92}
              />
              <text
                x={cx}
                y={H - padB + 14}
                textAnchor="middle"
                fontSize="9"
                fill={MUTE}
                fontFamily={SERIF}
              >
                {d.date}
              </text>
            </g>
          );
        })}

        {/* Baseline */}
        <line x1={padL} x2={W - padR} y1={y(0)} y2={y(0)} stroke={INK} strokeWidth={1} />
      </svg>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-3">
        <div className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-sm" style={{ background: TRUTH_COLOR }} />
          <span className="text-xs" style={{ fontFamily: SERIF, color: INK }}>Truthful</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-sm" style={{ background: DECEIT_COLOR }} />
          <span className="text-xs" style={{ fontFamily: SERIF, color: INK }}>Deceitful</span>
        </div>
      </div>
    </div>
  );
}