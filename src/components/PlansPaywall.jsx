import React from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Lock, Check } from "lucide-react";

const FEATURES = [
  "Unlimited deception & behaviour analyses",
  "Full 600+ parameters breakdown",
  "Save & compare history",
  "Unlimited interactive Tarot reading",
  "Full access to the community board",
  "Astro, Twin Flames & Full Moon tools"
];

export default function PlansPaywall() {
  // Inside the native webview, window.location.origin is the published web
  // origin — opening it in the system browser loads the same site where
  // Stripe checkout is allowed to run.
  const webUrl = `${window.location.origin}/?tab=plans`;

  return localize(
    <Card className="p-8 rounded-2xl shadow-sm border-slate-200/80 text-center max-w-md mx-auto">
      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
        <Lock className="w-6 h-6 text-slate-500" />
      </div>
      <h3 className="text-2xl font-semibold text-slate-900">Subscribe on our website</h3>
      <p className="mt-2 text-slate-500 text-[15px] leading-relaxed">
        Apple and Google require digital subscriptions to be completed through our website. Tap below to open it in your browser, choose a plan, and your Premium access will unlock here automatically.
      </p>
      <ul className="text-left mt-5 space-y-2 mb-6">
        {FEATURES.map((f) => (
          <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
            <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> {f}
          </li>
        ))}
      </ul>
      <Button asChild className="w-full rounded-full bg-slate-900 hover:bg-slate-800 text-white">
        <a href={webUrl} target="_blank" rel="noopener noreferrer">
          <ExternalLink className="w-4 h-4 mr-2" /> Continue to website
        </a>
      </Button>
      <p className="text-xs text-slate-400 mt-3">Opens in your browser. Cancel anytime.</p>
    </Card>
  );
}