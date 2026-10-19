import React, { Suspense } from "react";
import { Lock } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { trialDaysLeft } from "@/lib/accessCheck";

const PricingPlans = React.lazy(() => import("@/components/PricingPlans"));

export default function AccessGate({ accessStatus, trialEnded }) {
  const { t } = useTranslation();
  const daysLeft = trialDaysLeft(accessStatus);

  return (
    <div className="rounded-2xl p-6 sm:p-8 bg-neutral-900 border border-neutral-800 shadow-xl shadow-black/20">
      <div className="flex flex-col items-center text-center mb-6">
        <div className="w-14 h-14 rounded-2xl bg-red-600/15 border border-red-500/25 flex items-center justify-center mb-4">
          <Lock className="w-7 h-7 text-red-500" />
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-white">
          {trialEnded ? t("gate.trialEnded") : t("gate.subscribeToContinue")}
        </h2>
        <p className="mt-2 text-neutral-400 text-[15px] leading-relaxed max-w-md">
          {trialEnded
            ? t("gate.trialEndedBody")
            : daysLeft > 0
            ? t("gate.trialActiveBody", { n: daysLeft })
            : t("gate.subscribeBody")}
        </p>
      </div>
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-12">
            <div className="w-7 h-7 border-4 border-neutral-700 border-t-amber-400 rounded-full animate-spin" />
          </div>
        }
      >
        <PricingPlans />
      </Suspense>
    </div>
  );
}