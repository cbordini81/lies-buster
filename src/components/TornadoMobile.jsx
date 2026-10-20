import React from "react";
import { Image } from "@/components/ui/image";
import { TORNADO_IMG, TORNADO_BANDS } from "@/lib/tornadoMilestones";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const SERIF = "'Goudy Old Style', 'Bookman Old Style', Georgia, 'Times New Roman', serif";
const NIGHT = "#1A1A2E";
const LIT = "#F4F2FA";
const LIT_LABEL = "#C4B8E8";
const DIM = "#6E6E80";
const DIM_LABEL = "#5A5A6E";

// Phone-sized tornado stage: the funnel is centred in the card and its
// milestones are listed beneath it, so nothing is clipped by a wide canvas.
export default function TornadoMobile({ total = 0 }) {
  const { t } = useTranslation();

  return (
    <div className="w-full rounded-xl px-4 py-5" style={{ background: NIGHT }}>
      <Image
        src={TORNADO_IMG}
        alt="Tornado"
        fittingType="fit"
        className="mx-auto w-full max-w-[230px] h-auto"
      />

      <ul className="mt-4 space-y-2.5">
        {TORNADO_BANDS.map((band) => {
          const reached = total >= band.milestone;
          return (
            <li key={band.milestone} className="flex items-baseline justify-center gap-2.5">
              <span
                className="text-sm font-bold tabular-nums"
                style={{
                  fontFamily: SERIF,
                  fontStyle: "italic",
                  letterSpacing: "1.6px",
                  color: reached ? LIT : DIM,
                  textShadow: reached
                    ? "0 0 6px rgba(230,225,250,0.95), 0 0 12px rgba(200,195,235,0.55)"
                    : "0 0 3px rgba(0,0,0,0.85)",
                }}
              >
                {band.milestone}
              </span>
              {band.labelKey && (
                <span
                  className="text-xs italic"
                  style={{
                    fontFamily: SERIF,
                    letterSpacing: "0.6px",
                    color: reached ? LIT_LABEL : DIM_LABEL,
                    textShadow: reached ? "0 0 6px rgba(200,195,235,0.5)" : "none",
                  }}
                >
                  {t(band.labelKey)}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}