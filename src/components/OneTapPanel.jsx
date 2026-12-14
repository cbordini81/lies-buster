import { useEffect, useState } from "react";
import { ClipboardPaste, Smartphone, Zap } from "lucide-react";
import { isNativeMobileApp } from "@/lib/nativeApp";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// How a message gets out of WhatsApp, Messenger, Instagram, Telegram, Facebook,
// Messages or a mail app and into the analyser.
//
// None of those apps lets another app inside its own long-press menu, so the
// route that reaches all of them is the one already in that menu: Copy. What
// this panel adds is the switch that makes it one tap — on Android the chip that
// appears over a selection, and the honest state of that switch, read from the
// phone rather than assumed.
const COPY = {
  en: {
    title: "One tap from every app",
    sub: "WhatsApp, Messenger, Instagram, Telegram, Facebook, Messages and email.",
    steps: [
      "Long-press the message in the other app.",
      "Tap Copy, or Share and choose Lies Buster.",
      "Come back here: it is waiting above the box.",
    ],
    on: "One-tap reading is on.",
    off: "Turn on one-tap reading",
    offHint: "A small chip appears over a selection in those apps.",
    iphone: "On iPhone the Lies Buster keyboard and Back Tap set to Bust this do the same.",
    web: "Copy the message in the other app, then tap Paste above. In the phone app the chip does it for you.",
  },
  it: {
    title: "Un tocco da ogni app",
    sub: "WhatsApp, Messenger, Instagram, Telegram, Facebook, Messaggi ed email.",
    steps: [
      "Tieni premuto il messaggio nell'altra app.",
      "Tocca Copia, oppure Condividi e scegli Lies Buster.",
      "Torna qui: lo trovi sopra il riquadro.",
    ],
    on: "La lettura con un tocco è attiva.",
    off: "Attiva la lettura con un tocco",
    offHint: "Compare una piccola linguetta sopra il testo selezionato in quelle app.",
    iphone: "Su iPhone fanno lo stesso la tastiera Lies Buster e Back Tap impostato su Bust this.",
    web: "Funziona dall'app del telefono. Da computer, copia il messaggio e incollalo qui sopra.",
  },
  es: {
    title: "Un toque desde cualquier app",
    sub: "WhatsApp, Messenger, Instagram, Telegram, Facebook, Mensajes y correo.",
    steps: [
      "Mantén pulsado el mensaje en la otra app.",
      "Toca Copiar, o Compartir y elige Lies Buster.",
      "Vuelve aquí: está esperando sobre el cuadro.",
    ],
    on: "La lectura con un toque está activada.",
    off: "Activar la lectura con un toque",
    offHint: "Aparece una pequeña pestaña sobre el texto seleccionado en esas apps.",
    iphone: "En iPhone hacen lo mismo el teclado de Lies Buster y Back Tap con Bust this.",
    web: "Funciona desde la app del teléfono. En un ordenador, copia el mensaje y pégalo arriba.",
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
          <p className="mt-1 text-[13px] text-neutral-400">{text.sub}</p>
        </div>
      </div>

      <ol className="mt-4 space-y-1.5 pl-1">
        {text.steps.map((step, index) => (
          <li key={step} className="flex gap-2.5 text-[13px] leading-relaxed text-neutral-300">
            <span className="mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-neutral-800 text-[10px] font-semibold text-gold-light">
              {index + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      {native && android && (
        <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
          {chipOn ? (
            <p className="flex items-center gap-2 text-[13px] font-medium text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {text.on}
            </p>
          ) : (
            <>
              <button
                type="button"
                onClick={() => { try { window.LiesBusterOneTap?.openChipSettings(); } catch (e) {} }}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-b from-gold-light via-gold to-gold-deep px-3 py-2 text-[13px] font-semibold text-neutral-950 active:scale-95"
              >
                <ClipboardPaste className="h-3.5 w-3.5" />
                {text.off}
              </button>
              <p className="mt-2 text-[12px] text-neutral-500">{text.offHint}</p>
            </>
          )}
        </div>
      )}

      {(!native || !android) && (
        <p className="mt-3 flex items-start gap-2 text-[12px] leading-relaxed text-neutral-500">
          <Smartphone className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {native ? text.iphone : text.web}
        </p>
      )}
    </div>
  );
}