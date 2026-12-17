import { useEffect, useState } from "react";
import { Zap } from "lucide-react";
import { isNativeMobileApp } from "@/lib/nativeApp";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// Getting a message from another app into the analyser.
//
// One direction, and the app does the rest. On iPhone no app can be installed
// into another app's menu and none can read another app's screen, so the only
// true route is Copy — which every app already offers — and Paste, which reads
// the clipboard inside the person's own tap and fills the box. Nothing is asked
// of the person beyond those two taps, and nothing about keyboards.
//
// Android has the chip: an accessibility overlay drawn over a long-pressed
// message, which is the only way an app can appear inside WhatsApp, Messenger,
// Instagram, Telegram, Facebook, Messages or a mail app. The switch is answered
// by the phone rather than assumed.
const COPY = {
  en: {
    title: "Tap a message, open it here",
    one: "Long-press the message, tap Copy, then tap Paste above.",
    android: {
      sub: "Long-press any message, then tap Bust this — it opens here, already in the box.",
      on: "On. Long-press a message and tap Bust this.",
      off: "Turn on tap-to-bust",
      offHint: "Android asks once, in Accessibility. It reads only the words you select.",
      stale: "This copy of the app is older than tap-to-bust. Update it from the store and the switch appears here.",
    },
  },
  it: {
    title: "Tocca un messaggio, aprilo qui",
    one: "Tieni premuto il messaggio, tocca Copia, poi tocca Incolla qui sopra.",
    android: {
      sub: "Tieni premuto un messaggio, poi tocca Bust this: si apre qui, già nel riquadro.",
      on: "Attivo. Tieni premuto un messaggio e tocca Bust this.",
      off: "Attiva il tocco diretto",
      offHint: "Android lo chiede una volta, in Accessibilità. Legge solo le parole che selezioni.",
      stale: "Questa copia dell'app è più vecchia del tocco diretto. Aggiornala dallo store e il pulsante compare qui.",
    },
  },
  es: {
    title: "Toca un mensaje, ábrelo aquí",
    one: "Mantén pulsado el mensaje, toca Copiar y luego toca Pegar arriba.",
    android: {
      sub: "Mantén pulsado un mensaje y toca Bust this: se abre aquí, ya en el cuadro.",
      on: "Activado. Mantén pulsado un mensaje y toca Bust this.",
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