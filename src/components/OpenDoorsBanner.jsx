import React, { useEffect, useState } from "react";
import { X, ArrowRight } from "lucide-react";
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
    closes: "Closes",
    left: "Time left",
  },
  it: {
    badge: "Porte aperte",
    title: "Ogni porta è aperta per le prossime 24 ore",
    body: "Nessuna carta, nessuna attesa. Ogni funzione — Astro, Fiamme Gemelle, Luna Piena, Anima e Tarocchi — è aperta a tutti con un account gratuito, e chi visita senza account ha dodici letture gratuite finché le porte restano aperte.",
    cta: "Entra",
    closes: "Chiudono",
    left: "Tempo rimasto",
  },
  es: {
    badge: "Puertas abiertas",
    title: "Todas las puertas están abiertas durante las próximas 24 horas",
    body: "Sin tarjeta, sin esperas. Todas las funciones — Astro, Llamas Gemelas, Luna Llena, Alma y Tarot — están abiertas para todos con una cuenta gratis, y quien visita sin cuenta tiene doce lecturas gratis mientras las puertas sigan abiertas.",
    cta: "Entrar",
    closes: "Cierran",
    left: "Tiempo restante",
  },
};

const LOCALES = { en: "en-AU", it: "it-IT", es: "es-ES" };
// Closing the banner puts it away for a few hours, not for the life of the
// browser tab: a dismissal used to be remembered in sessionStorage, so once it
// was closed the countdown was gone until the tab was shut, which read as the
// banner having been deleted from the app.
const DISMISS_KEY = "lb_open_doors_hidden_until";
const DISMISS_HOURS = 6;

// The digits of the countdown, in the brand's own metal: lit at the top, the
// body of the gold through the middle, its shadow at the foot.
function Dial({ value }) {
  return (
    <span className="bg-gradient-to-b from-gold-light via-gold to-gold-deep bg-clip-text text-[34px] font-semibold leading-none tabular-nums text-transparent sm:text-[38px]">
      {String(value).padStart(2, "0")}
    </span>
  );
}

export default function OpenDoorsBanner({ onStart }) {
  const { lang } = useLanguage();
  const copy = COPY[lang] || COPY.en;
  const [now, setNow] = useState(() => Date.now());
  const [hidden, setHidden] = useState(() => {
    try {
      return Date.now() < (Number(localStorage.getItem(DISMISS_KEY)) || 0);
    } catch {
      return false;
    }
  });

  // A countdown that ticks twice a minute is enough: it shows hours and minutes.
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
      localStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_HOURS * 3600 * 1000));
    } catch {}
    setHidden(true);
  };

  return (
    <div className="relative mb-6">
      {/* The metal: a hairline of gold around a black card, with its light
          bleeding a little into the page behind it. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-[1.5px] rounded-[26px] bg-gradient-to-r from-gold-deep/70 via-gold-light/80 to-gold-deep/70 opacity-60 blur-[5px]"
      />

      <section className="relative overflow-hidden rounded-3xl border border-gold/25 bg-neutral-950 shadow-2xl shadow-black/60">
        {/* Two pools of warm light in the corners, and one slow sheen across
            the face — enough to read as lit metal rather than a grey box. */}
        <div aria-hidden className="pointer-events-none absolute -left-20 -top-28 h-64 w-64 rounded-full bg-gold/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -right-12 h-64 w-64 rounded-full bg-gold-deep/30 blur-3xl" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,0.07)_45%,transparent_58%)]"
        />

        <div className="relative grid gap-5 p-5 sm:p-6 md:grid-cols-[1fr_auto] md:items-center md:gap-8">
          <div className="pr-7 md:pr-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-gold-light">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-light opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold-light" />
                </span>
                {copy.badge}
              </span>
              <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-neutral-500">
                {copy.closes} {closesAt}
              </span>
            </div>

            <h3 className="mt-3 text-[22px] font-semibold leading-[1.15] tracking-tight text-white sm:text-[26px]">
              {copy.title}
            </h3>
            <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-neutral-400 sm:text-sm">
              {copy.body}
            </p>
          </div>

          <div className="flex items-center gap-3 md:flex-col md:items-stretch">
            <div className="rounded-2xl border border-gold/25 bg-black/50 px-5 py-3 text-center backdrop-blur-sm">
              <div className="text-[9.5px] font-bold uppercase tracking-[0.22em] text-gold-light/70">
                {copy.left}
              </div>
              <div className="mt-1.5 flex items-baseline justify-center gap-1.5">
                <Dial value={hours} />
                <span className="text-lg font-semibold text-gold/50">:</span>
                <Dial value={minutes} />
              </div>
              <div className="mt-1 text-[9.5px] font-medium uppercase tracking-[0.22em] text-neutral-600">
                h · m
              </div>
            </div>

            {onStart && (
              <button
                onClick={onStart}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-light via-gold to-gold-deep px-5 py-2.5 text-sm font-bold text-neutral-950 shadow-lg shadow-black/50 transition hover:brightness-110 active:scale-95"
              >
                {copy.cta}
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </button>
            )}
          </div>
        </div>

        <button
          onClick={dismiss}
          aria-label="Close"
          className="absolute right-2 top-2 rounded-full p-2 text-neutral-500 transition hover:bg-white/5 hover:text-neutral-200"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </section>
    </div>
  );
}