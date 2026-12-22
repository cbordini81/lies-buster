import React from "react";
import localize from "@/lib/i18n/localize";
import { Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/LanguageContext";

/**
 * Shown in place of the analysis form once the member's 7-day trial has ended
 * without a subscription. The saved history stays readable; only running a new
 * analysis is closed.
 */
export default function AnalyzeGate({ onSeePlans, onSupport }) {
  const { t } = useTranslation();

  return localize(
    <div className="rounded-2xl p-8 bg-neutral-900 border border-neutral-800 shadow-xl shadow-black/20 text-center">
      <div className="w-12 h-12 rounded-full bg-neutral-800 flex items-center justify-center mx-auto mb-4">
        <Lock className="w-6 h-6 text-amber-400" />
      </div>
      <h2 className="text-2xl font-semibold tracking-tight text-white">
        {t("trial.status.expiredTitle")}
      </h2>
      <p className="mt-2 text-neutral-400 text-[15px] leading-relaxed max-w-md mx-auto">
        {t("trial.status.expiredBody")}
      </p>
      <Button
        onClick={onSeePlans}
        className="mt-6 h-11 bg-red-600 hover:bg-red-500 text-white rounded-full px-6 shadow-lg shadow-red-900/30 active:scale-95"
      >
        {t("trial.status.seePlans")} <ArrowRight className="w-4 h-4 ml-2" />
      </Button>
      {/* Support never closes: an ended trial keeps its route to a human. */}
      {onSupport && (
        <button
          onClick={onSupport}
          className="block mx-auto mt-4 text-xs text-neutral-500 hover:text-amber-300 underline underline-offset-2"
        >
          {t("trial.status.support")}
        </button>
      )}
    </div>
  );
}