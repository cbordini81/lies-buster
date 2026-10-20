import React from "react";
import localize from "@/lib/i18n/localize";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { Check, Settings } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import PricingPlans from "@/components/PricingPlans";

const LOGO_URL = "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/1be59fbf7_davinci__image1__i_want_actual_binary_code_to_show_through2.png";

const FEATURE_KEYS = [
  "plans.feature.unlimitedFeatures",
  "plans.feature.unlimited",
  "plans.feature.breakdown",
  "plans.feature.history",
  "plans.feature.tarot",
  "plans.feature.community",
  "plans.feature.priority",
  "plans.feature.cancel",
];

// The membership window opened from the profile menu: the app's brand, what
// membership unlocks, and every plan — all inside the app, never a redirect.
export default function MembershipDialog({ open, onOpenChange, manageUrl }) {
  const { t } = useTranslation();

  return localize(
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] w-[95vw] max-w-4xl overflow-y-auto rounded-3xl border-slate-200 p-0 [&>button]:text-white [&>button]:opacity-80">
        <DialogTitle className="sr-only">{t("subDialog.title")}</DialogTitle>

        <div className="relative overflow-hidden bg-slate-900 px-6 pb-7 pt-9 text-center">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-52 w-52 -translate-x-1/2 rounded-full bg-white/10 blur-3xl" />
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

        <div className="px-5 pb-8 pt-7 sm:px-8">
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            {t("subDialog.features")}
          </p>
          <ul className="mx-auto mt-4 grid max-w-2xl gap-2 sm:grid-cols-2">
            {FEATURE_KEYS.map((key) => (
              <li key={key} className="flex items-start gap-2.5 text-sm text-slate-700">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {t(key)}
              </li>
            ))}
          </ul>

          <div className="mt-8 border-t border-slate-100 pt-7">
            <PricingPlans />
          </div>

          {manageUrl && (
            <a
              href={manageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400 underline-offset-4 transition hover:text-slate-600 hover:underline"
            >
              <Settings className="h-3.5 w-3.5" /> {t("subDialog.manageExisting")}
            </a>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}