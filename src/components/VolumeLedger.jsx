import React, { useMemo } from "react";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const SCALE_MAX = 1111;
const TICKS = [111, 150, 250, 400, 600, 850, 1111];

function QuillPen() {
  return (
    <svg width="34" height="48" viewBox="0 0 36 50" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="quillFeather" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#D4A86A" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#8B6F47" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      {/* Left feather half */}
      <path
        d="M18 3 C8 5 4 14 5 26 C7 22 11 20 14 20 C11 26 9 34 12 40 C14 37 16 36 18 35"
        fill="url(#quillFeather)"
        stroke="#8B6F47"
        strokeWidth="0.4"
      />
      {/* Right feather half */}
      <path
        d="M18 3 C28 5 32 14 31 26 C29 22 25 20 22 20 C25 26 27 34 24 40 C22 37 20 36 18 35"
        fill="url(#quillFeather)"
        stroke="#8B6F47"
        strokeWidth="0.4"
      />
      {/* Barbs */}
      <line x1="16" y1="8" x2="11" y2="11" stroke="#B8865A" strokeWidth="0.5" />
      <line x1="15" y1="14" x2="10" y2="17" stroke="#B8865A" strokeWidth="0.5" />
      <line x1="14" y1="20" x2="9" y2="23" stroke="#B8865A" strokeWidth="0.5" />
      <line x1="20" y1="8" x2="25" y2="11" stroke="#B8865A" strokeWidth="0.5" />
      <line x1="21" y1="14" x2="26" y2="17" stroke="#B8865A" strokeWidth="0.5" />
      <line x1="22" y1="20" x2="27" y2="23" stroke="#B8865A" strokeWidth="0.5" />
      {/* Shaft */}
      <line x1="18" y1="3" x2="18" y2="44" stroke="#5C4A3A" strokeWidth="1" strokeLinecap="round" />
      {/* Nib */}
      <path d="M16.5 44 L18 49 L19.5 44 Z" fill="#4A3728" />
    </svg>
  );
}

export default function VolumeLedger({ data }) {
  const entries = useMemo(
    () =>
      data
        .filter((d) => d.count > 0)
        .sort((a, b) => b.sortKey - a.sortKey)
        .slice(0, 14),
    [data]
  );

  const latest = entries[0];
  const maxCount = Math.max(...entries.map((e) => e.count), 1);

  if (entries.length === 0) {
    return (
      <p className="text-sm italic" style={{ fontFamily: SERIF, color: "#8B7355" }}>
        No analyses yet — start checking texts to fill your ledger.
      </p>
    );
  }

  return (
    <div>
      {/* Quill header */}
      <div
        className="flex items-center gap-3 mb-4 pb-3 border-b border-dashed"
        style={{ borderColor: "#E0D4C0" }}
      >
        <QuillPen />
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl" style={{ fontFamily: SERIF, color: "#4A3728" }}>
            {latest.count}
          </span>
          <span className="text-sm" style={{ fontFamily: SERIF, color: "#8B7355" }}>
            analyses · {latest.date}
          </span>
        </div>
      </div>

      {/* Bar rows */}
      <div>
        {entries.map((entry, i) => {
          const widthPct = Math.min(100, (entry.count / maxCount) * 100);
          return (
            <div
              key={i}
              className="flex items-center gap-3 py-2 border-b border-dashed last:border-0"
              style={{ borderColor: "#E0D4C0" }}
            >
              <span
                className="w-16 text-xs shrink-0"
                style={{ fontFamily: SERIF, color: "#6B5A4A" }}
              >
                {entry.date}
              </span>
              <div
                className="flex-1 h-4 rounded-sm overflow-hidden"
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
              <span
                className="w-6 text-sm text-right shrink-0"
                style={{ fontFamily: SERIF, color: "#5C4A3A" }}
              >
                {entry.count}
              </span>
            </div>
          );
        })}
      </div>

      {/* 111–1111 milestone scale */}
      <div className="flex items-center gap-3 mt-1">
        <span className="w-16 shrink-0" />
        <div className="flex-1">
          <div
            className="flex justify-between pt-1 border-t"
            style={{ borderColor: "#D4C4A8" }}
          >
            {TICKS.map((tick) => (
              <span
                key={tick}
                className="text-[10px] leading-tight"
                style={{ fontFamily: SERIF, color: "#8B7355" }}
              >
                {tick}
              </span>
            ))}
          </div>
        </div>
        <span className="w-6 shrink-0" />
      </div>
    </div>
  );
}