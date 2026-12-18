import { useEffect, useState } from "react";
import { Zap } from "lucide-react";
import { isNativeMobileApp } from "@/lib/nativeApp";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// What the app can do with a message from another app — said as a statement,
// never as a set of steps. The person is not told what to press: Paste sits on
// the analyser and reads the clipboard inside their own tap, and a message
// shared into the app lands in the box by itself.
//
// Android has the chip: an accessibility overlay drawn over a long-pressed
// message, which is the only way an app can appear inside WhatsApp, Messenger,
// Instagram, Telegram, Facebook, Messages or a mail app. The switch is answered
// by the phone rather than assumed.
const COPY = {
  en: {
    title: "Any message, from any app",
    one: "Lies Buster reads whatever you copy: WhatsApp, Messenger, Instagram, Telegram, Facebook, Messages, or your mail.",
    share: "Or share it straight in: in any app tap Share, then choose Lies Buster.",
    keyboard: "The Lies Buster keyboard puts a Bust this button on any chat. Turn it on in Settings, General, Keyboard, Keyboards.",
    android: {
      sub: "Bust this sits over the message you select, in any app.",
      on: "On. Bust this is ready over any message.",
      off: "Turn on tap-to-bust",
      offHint: "Android asks once, in Accessibility. It reads only the words you select.",
      stale: "This copy of the app is older than tap-to-bust. Update it from the store and the switch appears here.",
    },
  },
  it: {
    title: "Qualsiasi messaggio, da qualsiasi app",
    one: "Lies Buster legge ciò che copi: WhatsApp, Messenger, Instagram, Telegram, Facebook, Messaggi o la posta.",
    share: "Oppure condividilo direttamente: in qualsiasi app tocca Condividi, poi scegli Lies Buster.",
    keyboard: "La tastiera Lies Buster aggiunge un pulsante Bust this a ogni chat. Attivala in Impostazioni, Generali, Tastiera, Tastiere.",
    android: {
      sub: "Bust this compare sopra il messaggio che selezioni, in qualsiasi app.",
      on: "Attivo. Bust this è pronto su ogni messaggio.",
      off: "Attiva il tocco diretto",
      offHint: "Android lo chiede una volta, in Accessibilità. Legge solo le parole che selezioni.",
      stale: "Questa copia dell'app è più vecchia del tocco diretto. Aggiornala dallo store e il pulsante compare qui.",
    },
  },
  es: {
    title: "Cualquier mensaje, desde cualquier app",
    one: "Lies Buster lee lo que copias: WhatsApp, Messenger, Instagram, Telegram, Facebook, Mensajes o tu correo.",
    share: "O compártelo directamente: en cualquier app toca Compartir y elige Lies Buster.",
    keyboard: "El teclado de Lies Buster añade un botón Bust this a cualquier chat. Actívalo en Ajustes, General, Teclado, Teclados.",
    android: {
      sub: "Bust this aparece sobre el mensaje que seleccionas, en cualquier app.",
      on: "Activado. Bust this está listo sobre cualquier mensaje.",
      off: "Activar el toque directo",
      offHint: "Android lo pide una vez, en Accesibilidad. Solo lee las palabras que seleccionas.",
      stale: "Esta copia de la app es anterior al toque directo. Actualízala desde la tienda y el interruptor aparece aquí.",
    },
  },
};

export default function OneTapPanel() {
  const { lang } = useLanguage();
  const text = COPY[lang] || COPY.en;
  const native = isNativeMobileApp();
  const android = typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent || "");

  // The chip's real state, asked of the phone. It is only meaningful on Android:
  // iOS has no accessibility service, so nothing there answers and nothing here
  // is shown.
  // The bridge only exists in a build that carries the chip. Without it the
  // switch could not do anything, so it is not shown: the app says to update
  // instead of offering a button that leads nowhere.
  const bridgePresent = typeof window !== "undefined" && !!window.LiesBusterOneTap;
  const [chipOn, setChipOn] = useState(false);
  const readChip = () => {
    try {
      setChipOn(!!window.LiesBusterOneTap?.chipEnabled());
    } catch (e) {
      setChipOn(false);
    }
  };

  useEffect(() => {
    if (!native || !android) return undefined;
    readChip();
    // Coming back from the phone's settings: the switch may have just changed.
    const onVisible = () => { if (document.visibilityState === "visible") readChip(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [native, android]);

  return (
    <div className="mt-8 rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
      <div className="flex items-start gap-3">
        <Zap className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-white">{text.title}</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-neutral-400">
            {native && android ? text.android.sub : text.one}
          </p>
          {/* The other two doors, in the app's own words. The card used to
              describe copying only, so a person on the phone was never told the
              share sheet or the keyboard existed — the app offered one route
              and looked like it had no sharing at all. */}
          {native && (
            <p className="mt-2 text-[13px] leading-relaxed text-neutral-400">{text.share}</p>
          )}
          {native && !android && (
            <p className="mt-2 text-[12px] leading-relaxed text-neutral-500">{text.keyboard}</p>
          )}
        </div>
      </div>

      {native && android && (
        <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
          {!bridgePresent ? (
            <p className="text-[12px] leading-relaxed text-neutral-400">{text.android.stale}</p>
          ) : chipOn ? (
            <p className="flex items-center gap-2 text-[13px] font-medium text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {text.android.on}
            </p>
          ) : (
            <>
              <button
                type="button"
                onClick={() => { try { window.LiesBusterOneTap?.openChipSettings(); } catch (e) {} }}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-b from-gold-light via-gold to-gold-deep px-3 py-2 text-[13px] font-semibold text-neutral-950 active:scale-95"
              >
                <Zap className="h-3.5 w-3.5" />
                {text.android.off}
              </button>
              <p className="mt-2 text-[12px] text-neutral-500">{text.android.offHint}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}