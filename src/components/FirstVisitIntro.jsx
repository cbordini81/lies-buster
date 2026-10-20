import React, { useState, useEffect } from "react";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Eye, AlertCircle, LogIn, X } from "lucide-react";
import { Image } from "@/components/ui/image";

const LOGO_URL = "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/1be59fbf7_davinci__image1__i_want_actual_binary_code_to_show_through2.png";

const STORAGE_KEY = "lb_intro_dismissed";
const IS_PREVIEW = import.meta.env.DEV || window.location.hostname.startsWith("preview-sandbox--");

export default function FirstVisitIntro({ forceOpen = false, onClose }) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(IS_PREVIEW);

  useEffect(() => {
    if (IS_PREVIEW) {
      setVisible(true);
      return;
    }
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setVisible(true);
    } catch (e) {
      setVisible(true);
    }
  }, []);

  useEffect(() => {
    if (forceOpen) setVisible(true);
  }, [forceOpen]);

  const dismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch (e) {
      // ignore
    }
    setVisible(false);
    if (onClose) onClose();
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-amber-500/20 bg-neutral-900 p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 ring-1 ring-amber-500/20">
            <Image src={LOGO_URL} alt="Lies Buster logo" className="w-full h-full" fittingType="fill" />
          </div>
          <h3 className="text-lg font-semibold text-amber-300">{t("intro.title")}</h3>
        </div>
        <div className="space-y-4 text-sm leading-relaxed text-neutral-300">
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
          className="mt-6 w-full px-5 py-3 rounded-full bg-amber-500/15 text-amber-200 text-sm font-medium hover:bg-amber-500/25 transition"
        >
          {t("intro.dismiss")}
        </button>
      </div>
    </div>
  );
}