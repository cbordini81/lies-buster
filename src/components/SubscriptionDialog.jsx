import React from "react";
import localize from "@/lib/i18n/localize";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { Check, Sparkles } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const LOGO_URL = "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/1be59fbf7_davinci__image1__i_want_actual_binary_code_to_show_through2.png";

const FEATURE_KEYS = [
  "plans.feature.unlimitedFeatures",
  "plans.feature.unlimited",
  "plans.feature.breakdown",
  "plans.feature.history",
  "plans.feature.tarot",
  "plans.feature.community",
];

// Shown when the account has no subscription yet — a warm invitation to the
// plans instead of a dead-end message.
export default function SubscriptionDialog({ open, onOpenChange, onSeePlans }) {
  const { t } = useTranslation();

  return localize(
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] max-w-md overflow-y-auto rounded-3xl border-slate-200 p-0 sm:max-w-md">
        <DialogTitle className="sr-only">{t("subDialog.title")}</DialogTitle>

        <div className="relative overflow-hidden bg-slate-900 px-7 pb-7 pt-9 text-center">
          <div className="pointer-events-none absolute -top-20 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full bg-white/10 blur-3xl" />
          <Image
            src={LOGO_URL}
            alt="Lies Buster"
            className="relative mx-auto h-16 w-16"
            fittingType="fit"
          />
          <p className="relative mt-3 font-display text-base font-semibold uppercase tracking-[0.28em] text-white">
            Lies Buster
          </p>
          <p className="relative mt-1.5 text-[10px] uppercase tracking-[0.22em] text-white/50">
            {t("subDialog.eyebrow")}
          </p>
        </div>

        <div className="px-7 pb-6 pt-7">
          <h2 className="text-center text-xl font-semibold text-slate-900">{t("subDialog.title")}</h2>
          <p className="mt-2 text-center text-sm leading-relaxed text-slate-500">{t("subDialog.subtitle")}</p>

          <ul className="mt-6 space-y-2.5">
            {FEATURE_KEYS.map((key) => (
              <li key={key} className="flex items-start gap-2.5 text-sm text-slate-700">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {t(key)}
              </li>
            ))}
          </ul>

          <Button
            onClick={onSeePlans}
            className="mt-7 w-full rounded-full bg-slate-900 text-white hover:bg-slate-800"
          >
            <Sparkles className="mr-2 h-4 w-4" /> {t("subDialog.cta")}
          </Button>
          <button
            onClick={() => onOpenChange(false)}
            className="mt-3 w-full text-center text-xs text-slate-400 transition hover:text-slate-600"
          >
            {t("subDialog.later")}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}