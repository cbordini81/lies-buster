import React from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Lock, Check } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const FEATURE_KEYS = [
  "paywall.feature1",
  "paywall.feature2",
  "paywall.feature3",
  "paywall.feature4",
  "paywall.feature5",
  "paywall.feature6",
];

/**
 * Shown in place of the plan cards inside the native iOS / Android build.
 * Apple and Google do not allow digital subscriptions to be sold outside their
 * own payment system, so this screen only describes what Premium includes: no
 * button, no price, no link out to the web checkout.
 */
export default function PlansPaywall() {
  const { t } = useTranslation();

  return localize(
    <Card className="p-8 rounded-2xl shadow-sm border-slate-200/80 text-center max-w-md mx-auto">
      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
        <Lock className="w-6 h-6 text-slate-500" />
      </div>
      <h3 className="text-2xl font-semibold text-slate-900">{t("paywall.heading")}</h3>
      <p className="mt-2 text-slate-500 text-[15px] leading-relaxed">
        {t("paywall.body")}
      </p>
      <ul className="text-left mt-5 space-y-2">
        {FEATURE_KEYS.map((fk) => (
          <li key={fk} className="flex items-start gap-2 text-sm text-slate-600">
            <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> {t(fk)}
          </li>
        ))}
      </ul>
    </Card>
  );
}