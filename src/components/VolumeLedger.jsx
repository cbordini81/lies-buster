import React, { useMemo } from "react";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

export default function VolumeLedger({ data }) {
  const entries = useMemo(
    () =>
      data
        .filter((d) => d.count > 0)
        .sort((a, b) => b.sortKey - a.sortKey)
        .slice(0, 14),
    [data]
  );

  const maxCount = useMemo(
    () => Math.max(1, ...entries.map((e) => e.count)),
    [entries]
  );

  if (entries.length === 0) {
    return (
      <p className="text-sm italic" style={{ fontFamily: SERIF, color: "#8B7355" }}>
        No analyses yet — start checking texts to fill your ledger.
      </p>
    );
  }

  return (
    <div>
      <div>
        {entries.map((entry, i) => {
          const widthPct = Math.max(6, (entry.count / maxCount) * 100);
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
              <div className="flex-1 h-4 rounded-sm overflow-hidden" style={{ background: "#F0E6D2" }}>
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

      <div
        className="flex items-center justify-end gap-2 mt-4 text-[10px]"
        style={{ fontFamily: SERIF, color: "#8B7355" }}
      >
        <span>less</span>
        <div className="flex items-end gap-0.5">
          <div className="w-2 h-1.5 rounded-sm" style={{ background: "#D4A86A" }} />
          <div className="w-2 h-2.5 rounded-sm" style={{ background: "#B8865A" }} />
          <div className="w-2 h-3.5 rounded-sm" style={{ background: "#9A7040" }} />
          <div className="w-2 h-5 rounded-sm" style={{ background: "#8B6F47" }} />
        </div>
        <span>more</span>
      </div>
    </div>
  );
}