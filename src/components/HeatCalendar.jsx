import React, { useMemo } from "react";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// 5-level intensity scale, lavender → deep indigo
const LEVELS = [
  { bg: "#E0E0F0", label: "Empty" },      // 0
  { bg: "#B4B4DC", label: "Low" },         // 1
  { bg: "#7D7DAB", label: "Medium" },      // 2
  { bg: "#3D3D6E", label: "High" },        // 3
  { bg: "#191932", label: "Peak" },        // 4+
];

function levelFor(count, max) {
  if (!count) return 0;
  if (max <= 0) return 1;
  const ratio = count / max;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

export default function HeatCalendar({ data }) {
  // data: [{ sortKey, count, date }]
  const { weeks, maxCount } = useMemo(() => {
    const counts = new Map();
    data.forEach((d) => {
      const dayKey = new Date(d.sortKey).toISOString().slice(0, 10);
      counts.set(dayKey, d.count);
    });

    // Determine the visible window: last ~17 weeks ending this week's Sunday.
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    // Find the most recent Saturday (end of week, Mon-start weeks)
    const end = new Date(today);
    const dow = (today.getDay() + 6) % 7; // 0 = Mon
    end.setDate(today.getDate() + (6 - dow));

    const start = new Date(end);
    start.setDate(end.getDate() - (7 * 17 - 1)); // ~17 weeks

    // Build columns (weeks). Each column = 7 days Mon→Sun.
    const cols = [];
    let cursor = new Date(start);
    while (cursor <= end) {
      const col = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(cursor);
        d.setDate(cursor.getDate() + i);
        const key = d.toISOString().slice(0, 10);
        col.push({
          date: d,
          count: counts.get(key) || 0,
          future: d > today,
        });
      }
      cols.push(col);
      cursor.setDate(cursor.getDate() + 7);
    }

    const maxCount = Math.max(1, ...data.map((d) => d.count || 0));
    return { weeks: cols, maxCount };
  }, [data]);

  // Month labels positioned above the first column that starts a new month.
  const monthMarkers = useMemo(() => {
    const markers = [];
    let lastMonth = -1;
    weeks.forEach((week, colIdx) => {
      const m = week[0].date.getMonth();
      if (m !== lastMonth) {
        markers.push({ col: colIdx, label: MONTH_LABELS[m] });
        lastMonth = m;
      }
    });
    return markers;
  }, [weeks]);

  return (
    <div className="w-full">
      <div className="relative overflow-x-auto pb-1">
        <div className="inline-block min-w-full">
          {/* Month labels row */}
          <div className="flex pl-7 mb-1.5 relative h-4">
            {monthMarkers.map((m, i) => (
              <span
                key={i}
                className="absolute text-[10px] font-medium text-slate-400"
                style={{ left: `calc(1.75rem + ${m.col} * 15px)` }}
              >
                {m.label}
              </span>
            ))}
          </div>

          <div className="flex gap-1">
            {/* Day-of-week labels */}
            <div className="flex flex-col gap-[3px] pr-1 shrink-0">
              {["Mon", "", "Wed", "", "Fri", "", ""].map((label, i) => (
                <span key={i} className="h-3 text-[10px] leading-3 text-slate-400 text-right w-6">
                  {label}
                </span>
              ))}
            </div>

            {/* Heat grid */}
            <div className="flex gap-[3px]">
              {weeks.map((week, colIdx) => (
                <div key={colIdx} className="flex flex-col gap-[3px]">
                  {week.map((day, rowIdx) => {
                    const lvl = day.future ? 0 : levelFor(day.count, maxCount);
                    return (
                      <div
                        key={rowIdx}
                        title={`${day.date.toLocaleDateString("en-AU", { day: "numeric", month: "short" })}: ${day.count} ${day.count === 1 ? "analysis" : "analyses"}`}
                        className="w-3 h-3 rounded-[3px] transition-colors"
                        style={{ backgroundColor: LEVELS[lvl].bg }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-1.5 mt-3 text-[10px] text-slate-400">
        <span>less</span>
        <span className="text-slate-300">→</span>
        {LEVELS.map((l, i) => (
          <div
            key={i}
            className="w-3 h-3 rounded-[3px]"
            style={{ backgroundColor: l.bg }}
            title={l.label}
          />
        ))}
        <span>more</span>
      </div>
    </div>
  );
}