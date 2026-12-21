import React, { useState } from "react";
import { X } from "lucide-react";
import AppleIcon from "@/components/AppleIcon";
import { APP_STORE_URL } from "@/components/AppStoreBadge";
import { isNativeMobileApp } from "@/lib/nativeApp";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { playClickSound } from "@/lib/clickSound";

// Shown only to someone browsing on an iPhone or iPad in a browser: the store
// build has no use for it, and a desktop visitor gets nothing but noise. It is
// an invitation, never a wall — the analyser underneath stays fully usable, and
// the second button says so.
const COPY = {
  en: {
    title: "Lies Buster is on the App Store",
    body: "Get the iPhone app — or keep using it free right here in your browser.",
    open: "Open App Store",
    stay: "Keep using the browser",
  },
  it: {
    title: "Lies Buster è sull'App Store",
    body: "Scarica l'app per iPhone — oppure continua a usarla gratis qui nel browser.",
    open: "Apri l'App Store",
    stay: "Continua nel browser",
  },
  es: {
    title: "Lies Buster está en el App Store",
    body: "Descarga la app para iPhone — o sigue usándola gratis aquí en el navegador.",
    open: "Abrir el App Store",
    stay: "Seguir en el navegador",
  },
};

const DISMISS_KEY = "lb_appstore_prompt_dismissed";

function isIosBrowser() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export default function AppStorePrompt({ className = "" }) {
  const { lang } = useLanguage();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch (e) {
      return false;
    }
  });

  if (dismissed || !isIosBrowser() || isNativeMobileApp()) return null;

  const copy = COPY[lang] || COPY.en;

  const dismiss = () => {
    playClickSound();
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch (e) {
      // Private mode — it simply shows again next time.
    }
    setDismissed(true);
  };

  return (
    <div className={`mb-4 rounded-2xl border border-amber-500/25 bg-neutral-900 px-4 py-3.5 shadow-lg ${className}`}>
      <div className="flex items-start gap-3">
        <AppleIcon className="mt-0.5 w-5 h-5 shrink-0 text-white" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-amber-300">{copy.title}</p>
          <p className="mt-1 text-[13px] leading-relaxed text-neutral-300">{copy.body}</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <a
              href={APP_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playClickSound()}
              className="rounded-full bg-amber-400 px-4 py-2 text-[13px] font-semibold text-black active:scale-95"
            >
              {copy.open}
            </a>
            <button
              onClick={dismiss}
              className="rounded-full px-3 py-2 text-[13px] font-medium text-neutral-300 underline underline-offset-2 active:scale-95"
            >
              {copy.stay}
            </button>
          </div>
        </div>
        <button onClick={dismiss} aria-label={copy.stay} className="p-1 text-neutral-400 active:scale-90">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}