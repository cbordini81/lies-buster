import React, { useMemo } from "react";
import localize from "@/lib/i18n/localize";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const SCALE_MAX = 1111;
const TICKS = [111, 150, 250, 400, 600, 850, 1111];

function StarMark() {
  return localize(
    <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF0C0" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#D4A86A" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#8B6F47" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="starFill" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FFE9A8" />
          <stop offset="55%" stopColor="#D4A86A" />
          <stop offset="100%" stopColor="#8B6F47" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="17" fill="url(#starGlow)" />
      <path
        d="M18 4 L21.6 13.2 L31.4 13.9 L23.9 20.2 L26.3 29.8 L18 24.6 L9.7 29.8 L12.1 20.2 L4.6 13.9 L14.4 13.2 Z"
        fill="url(#starFill)"
        stroke="#8B6F47"
        strokeWidth="0.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const GOLD = "#a8843e";   // reached milestone tick
const LOCKED = "#b8a98a"; // unreached milestone tick

export default function VolumeLedger({ data, total: totalProp }) {
  const computedTotal = useMemo(
    () => data.filter((d) => d.count > 0).reduce((s, d) => s + d.count, 0),
    [data]
  );
  const total = totalProp != null ? totalProp : computedTotal;

  if (total === 0) {
    return localize(
      <p className="text-sm italic" style={{ fontFamily: SERIF, color: "#8B7355" }}>
        No analyses yet — start checking texts to fill your ledger.
      </p>
    );
  }

  const widthPct = Math.min(100, (total / SCALE_MAX) * 100);

  return localize(
    <div>
      {/* Quill header */}
      <div
        className="flex items-center gap-3 mb-4 pb-3 border-b border-dashed"
        style={{ borderColor: "#E0D4C0" }}
      >
        <StarMark />
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl" style={{ fontFamily: SERIF, color: "#4A3728" }}>
            {total}
          </span>
          <span className="text-sm" style={{ fontFamily: SERIF, color: "#8B7355" }}>
            analyses in total
          </span>
        </div>
      </div>

      {/* Single progress line */}
      <div className="py-2">
        <div
          className="h-4 rounded-sm overflow-hidden"
          style={{ background: "#F4ECF6" }}
        >
          <div
            className="h-full rounded-sm"
            style={{
              width: `${widthPct}%`,
              background: "linear-gradient(90deg, #D4A86A, #8B6F47)",
            }}
          />
        </div>
      </div>

      {/* 111–1111 milestone scale */}
      <div className="mt-1">
        <div
          className="flex justify-between pt-1 border-t"
          style={{ borderColor: "#D4C4A8" }}
        >
          {TICKS.map((tick) => {
            const reached = total >= tick;
            return localize(
              <span
                key={tick}
                className="text-[10px] leading-tight transition-colors"
                style={{ fontFamily: SERIF, color: reached ? GOLD : LOCKED, fontWeight: reached ? 700 : 400 }}
              >
                {tick}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}