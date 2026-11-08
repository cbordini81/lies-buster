import React from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Lock, Check } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import StorePlans from "@/components/store/StorePlans";
import { storePurchaseAvailable } from "@/lib/iap";

const FEATURE_KEYS = [
  "paywall.feature1",
  "paywall.feature2",
  "paywall.feature3",
  "paywall.feature4",
  "paywall.feature5",
  "paywall.feature6",
];

/**
 * The plans screen inside the native App Store / Play Store build. Premium is
 * sold through the store's own in-app purchase, so there is no web checkout, no
 * outside link and no price taken from the website: the store supplies its own
 * local prices through StorePlans, which also carries Restore Purchases, the
 * renewal line and the legal links.
 */
export default function PlansPaywall({ onPurchased, planTrialAvailable }) {
  const { t } = useTranslation();
  const buyable = storePurchaseAvailable();

  return localize(
    <Card className="p-5 sm:p-7 rounded-2xl shadow-sm border-slate-200/80 text-center max-w-md mx-auto">
      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
        <Lock className="w-5 h-5 text-slate-500" />
      </div>
      <h3 className="text-xl font-semibold text-slate-900">{t("paywall.heading")}</h3>
      <p className="mt-1.5 text-slate-500 text-sm leading-relaxed">{t("paywall.body")}</p>
      <ul className="text-left mt-4 space-y-1.5">
        {FEATURE_KEYS.map((key) => (
          <li key={key} className="flex items-start gap-2 text-[13px] text-slate-600">
            <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> {t(key)}
          </li>
        ))}
      </ul>
      {buyable && <StorePlans onPurchased={onPurchased} planTrialAvailable={planTrialAvailable} />}
    </Card>
  );
}