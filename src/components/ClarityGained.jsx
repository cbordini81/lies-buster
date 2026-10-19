import React, { useMemo } from "react";
import localize from "@/lib/i18n/localize";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#4A3728";
const MUTE = "#8B7355";
const RULE = "#E0D4C0";
const GOLD = "#B8865A";
const FILL = "#D4A86A";

const MESSAGE_KEYS = [
  { min: 0, key: "clarity.msg0" },
  { min: 3, key: "clarity.msg3" },
  { min: 8, key: "clarity.msg8" },
  { min: 15, key: "clarity.msg15" },
  { min: 25, key: "clarity.msg25" },
  { min: 40, key: "clarity.msg40" },
];

export default function ClarityGained({ data }) {
  const { t } = useLanguage();
  const rows = useMemo(
    () => data.filter((d) => d.count > 0).slice(-14),
    [data]
  );

  const cumulative = useMemo(() => {
    let run = 0;
    return rows.map((d) => {
      run += d.count;
      return { date: d.date, value: run };
    });
  }, [rows]);

  const total = cumulative.length ? cumulative[cumulative.length - 1].value : 0;
  let msgKey = MESSAGE_KEYS[0].key;
  for (const m of MESSAGE_KEYS) if (total >= m.min) msgKey = m.key;
  const message = t(msgKey);

  if (cumulative.length === 0) {
    return localize(
      <p className="text-sm italic" style={{ fontFamily: SERIF, color: MUTE }}>
        {t("clarity.begins")}
      </p>
    );
  }

  const W = 640;
  const H = 240;
  const padL = 16;
  const padR = 12;
  const padT = 16;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = cumulative[cumulative.length - 1].value || 1;

  const x = (i) => padL + (plotW * i) / Math.max(1, cumulative.length - 1);
  const y = (v) => padT + plotH - (v / maxVal) * plotH;

  const points = cumulative.map((d, i) => `${x(i)},${y(d.value)}`);
  const areaPath = `M ${x(0)},${y(0)} L ${points.join(" L ")} L ${x(cumulative.length - 1)},${y(0)} Z`;
  const linePath = `M ${points.join(" L ")}`;

  return localize(
    <div>
      {/* Affirming message */}
      <p
        className="text-sm italic mb-4 leading-relaxed"
        style={{ fontFamily: SERIF, color: INK }}
      >
        “{message}”
      </p>

      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: 480 }}>
          <defs>
            <linearGradient id="clarityGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={FILL} stopOpacity={0.55} />
              <stop offset="100%" stopColor={FILL} stopOpacity={0.05} />
            </linearGradient>
          </defs>

          {/* Baseline */}
          <line x1={padL} x2={W - padR} y1={y(0)} y2={y(0)} stroke={INK} strokeWidth={1} />

          {/* Filled growth area */}
          <path d={areaPath} fill="url(#clarityGrad)" />

          {/* Rising line */}
          <path d={linePath} fill="none" stroke={GOLD} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />

          {/* Milestone dots */}
          {cumulative.map((d, i) => (
            <g key={i}>
              <circle cx={x(i)} cy={y(d.value)} r={3.5} fill={GOLD} stroke="#FAF4EA" strokeWidth={1.5} />
              <text
                x={x(i)}
                y={H - padB + 14}
                textAnchor="middle"
                fontSize="9"
                fill={MUTE}
                fontFamily={SERIF}
              >
                {d.date}
              </text>
            </g>
          ))}

          {/* Latest value label */}
          <text
            x={x(cumulative.length - 1)}
            y={y(cumulative[cumulative.length - 1].value) - 8}
            textAnchor="end"
            fontSize="11"
            fontWeight="bold"
            fill={INK}
            fontFamily={SERIF}
          >
            {total}
          </text>
        </svg>
      </div>

      <div className="flex items-center justify-between mt-3">
        <span className="text-xs" style={{ fontFamily: SERIF, color: MUTE }}>
          {t("clarity.gainedOverTime")}
        </span>
        <span className="text-xs" style={{ fontFamily: SERIF, color: INK }}>
          {total} {total === 1 ? t("clarity.insightSingular") : t("clarity.insightPlural")} {t("clarity.earned")}
        </span>
      </div>
    </div>
  );
}