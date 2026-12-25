import React, { useEffect, useState } from "react";
import { X, Sparkles, ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { OPEN_UNTIL, openDoorsActive, doorsTimeLeft } from "@/lib/openDoors";

// The open doors, announced. Shown while the window is running and never after
// it: the component renders nothing once OPEN_UNTIL has passed, so the banner
// needs no one to take it down.
const COPY = {
  en: {
    badge: "Doors open",
    title: "Every door is open for the next 24 hours",
    body: "No card, no waiting. Every feature — Astro, Twin Flames, Full Moon, Soul and Tarot — is open to everyone with a free account, and visitors get twelve free readings while the doors are open.",
    cta: "Walk in",
  },
  it: {
    badge: "Porte aperte",
    title: "Ogni porta è aperta per le prossime 24 ore",
    body: "Nessuna carta, nessuna attesa. Ogni funzione — Astro, Fiamme Gemelle, Luna Piena, Anima e Tarocchi — è aperta a tutti con un account gratuito, e chi visita senza account ha dodici letture gratuite finché le porte restano aperte.",
    cta: "Entra",
  },
  es: {
    badge: "Puertas abiertas",
    title: "Todas las puertas están abiertas durante las próximas 24 horas",
    body: "Sin tarjeta, sin esperas. Todas las funciones — Astro, Llamas Gemelas, Luna Llena, Alma y Tarot — están abiertas para todos con una cuenta gratis, y quien visita sin cuenta tiene doce lecturas gratis mientras las puertas sigan abiertas.",
    cta: "Entrar",
  },
};

const LOCALES = { en: "en-AU", it: "it-IT", es: "es-ES" };
const DISMISS_KEY = "lb_open_doors_dismissed";

export default function OpenDoorsBanner({ onStart }) {
  const { lang } = useLanguage();
  const copy = COPY[lang] || COPY.en;
  const [now, setNow] = useState(() => Date.now());
  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  });

  // A countdown that ticks once a minute is enough: it shows hours and minutes.
  useEffect(() => {
    if (!openDoorsActive()) return;
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  if (hidden || !openDoorsActive(now)) return null;

  const { hours, minutes } = doorsTimeLeft(now);
  const closesAt = new Date(OPEN_UNTIL).toLocaleString(LOCALES[lang] || LOCALES.en, {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  });

  const dismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {}
    setHidden(true);
  };

  return (
    <div className="relative mb-5 overflow-hidden rounded-2xl border border-amber-500/40 bg-gradient-to-br from-amber-500/15 via-neutral-900 to-neutral-900 px-4 py-4 sm:px-5">
      <button
        onClick={dismiss}
        aria-label="Close"
        className="absolute right-2.5 top-2.5 rounded-full p-1.5 text-neutral-400 transition hover:bg-white/5 hover:text-neutral-200"
      >
        <X className="h-3.5 w-3.5" />
      </button>

      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-300">
        <Sparkles className="h-3.5 w-3.5" />
        {copy.badge}
        <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold tracking-normal text-amber-200">
          {hours}h {minutes}m
        </span>
      </div>

      <h3 className="mt-2 pr-6 text-[17px] font-semibold leading-snug text-white sm:text-lg">
        {copy.title}
      </h3>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-neutral-300">{copy.body}</p>
      <p className="mt-1.5 text-[12px] text-neutral-500">
        {lang === "it" ? "Chiudono" : lang === "es" ? "Cierran" : "Doors close"} {closesAt}
      </p>

      {onStart && (
        <button
          onClick={onStart}
          className="mt-3 inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-gold-light via-gold to-gold-deep px-4 py-2 text-sm font-bold text-neutral-950 transition hover:brightness-110 active:scale-95"
        >
          {copy.cta}
          <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}