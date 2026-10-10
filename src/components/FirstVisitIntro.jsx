import React, { useState, useEffect } from "react";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { ShieldCheck, Eye, AlertCircle, LogIn, X } from "lucide-react";

const STORAGE_KEY = "lb_intro_dismissed";

export default function FirstVisitIntro() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setVisible(true);
    } catch (e) {
      // ignore storage errors
    }
  }, []);

  const dismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch (e) {
      // ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="mb-6 rounded-2xl border border-amber-500/20 bg-neutral-900/60 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-amber-300" />
          <h3 className="text-base font-semibold text-amber-300">{t("intro.title")}</h3>
        </div>
        <button
          onClick={dismiss}
          className="text-neutral-500 hover:text-neutral-300 transition shrink-0"
          aria-label={t("intro.dismiss")}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="space-y-3 text-sm leading-relaxed text-neutral-300">
        <p className="flex items-start gap-2.5">
          <Eye className="w-4 h-4 mt-0.5 text-neutral-400 shrink-0" />
          <span>{t("intro.whatItDoes")}</span>
        </p>
        <p className="flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 mt-0.5 text-neutral-400 shrink-0" />
          <span>{t("intro.whatItDoesnt")}</span>
        </p>
        <p className="flex items-start gap-2.5">
          <LogIn className="w-4 h-4 mt-0.5 text-neutral-400 shrink-0" />
          <span>{t("intro.signIn")}</span>
        </p>
      </div>
      <button
        onClick={dismiss}
        className="mt-4 w-full sm:w-auto px-5 py-2 rounded-full bg-amber-500/15 text-amber-200 text-sm font-medium hover:bg-amber-500/25 transition"
      >
        {t("intro.dismiss")}
      </button>
    </div>
  );
}