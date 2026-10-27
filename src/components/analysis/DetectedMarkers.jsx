import React from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { ScanSearch } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// The markers that fired, each with the exact wording it matched, so the score
// can be read back to the words on the page instead of taken on trust.
export default function DetectedMarkers({ parameters }) {
  const { t } = useLanguage();
  const triggered = (parameters || []).filter((p) => p && p.triggered);
  if (!triggered.length) return null;

  return localize(
    <Card className="p-5 sm:p-6 rounded-2xl border-border shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center shrink-0">
          <ScanSearch className="w-5 h-5 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-foreground">{t("markers.title")}</h4>
          <p className="text-xs text-muted-foreground">{t("markers.subtitle")}</p>
        </div>
        <span className="text-xs font-semibold text-muted-foreground shrink-0">
          {triggered.length}
        </span>
      </div>

      <ul className="mt-4 space-y-3.5">
        {triggered.map((p) => (
          <li key={p.number}>
            <div className="flex items-baseline gap-2">
              <span className="text-[11px] font-semibold text-muted-foreground tabular-nums shrink-0">
                {p.number}
              </span>
              <span className="text-sm font-medium text-foreground leading-snug">{p.name}</span>
            </div>
            {Array.isArray(p.matches) && p.matches.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 mt-1.5 pl-5">
                {p.matches.map((m, i) => (
                  <span
                    key={`${p.number}-${i}`}
                    className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-[11px] font-medium text-rose-700"
                  >
                    “{m}”
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1 pl-5 text-xs text-muted-foreground leading-relaxed">{p.detail}</p>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}