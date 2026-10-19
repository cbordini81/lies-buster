import React from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Lock, Check } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const FEATURE_KEYS = [
  "paywall.feature1",
  "paywall.feature2",
  "paywall.feature3",
  "paywall.feature4",
  "paywall.feature5",
  "paywall.feature6",
];

export default function PlansPaywall() {
  const { t } = useTranslation();
  // Inside the native webview, window.location.origin is the published web
  // origin — opening it in the system browser loads the same site where
  // Stripe checkout is allowed to run.
  const webUrl = `${window.location.origin}/?tab=plans`;

  return localize(
    <Card className="p-8 rounded-2xl shadow-sm border-slate-200/80 text-center max-w-md mx-auto">
      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
        <Lock className="w-6 h-6 text-slate-500" />
      </div>
      <h3 className="text-2xl font-semibold text-slate-900">{t("paywall.heading")}</h3>
      <p className="mt-2 text-slate-500 text-[15px] leading-relaxed">
        {t("paywall.body")}
      </p>
      <ul className="text-left mt-5 space-y-2 mb-6">
        {FEATURE_KEYS.map((fk) => (
          <li key={fk} className="flex items-start gap-2 text-sm text-slate-600">
            <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> {t(fk)}
          </li>
        ))}
      </ul>
      <Button asChild className="w-full rounded-full bg-slate-900 hover:bg-slate-800 text-white">
        <a href={webUrl} target="_blank" rel="noopener noreferrer">
          <ExternalLink className="w-4 h-4 mr-2" /> {t("paywall.continue")}
        </a>
      </Button>
      <p className="text-xs text-slate-400 mt-3">{t("paywall.opensInBrowser")}</p>
    </Card>
  );
}