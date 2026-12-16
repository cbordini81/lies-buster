import { useEffect, useState } from "react";
import { Smartphone, Zap } from "lucide-react";
import { isNativeMobileApp } from "@/lib/nativeApp";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// Tapping a message in another app and having Lies Buster open with it.
//
// Android: the chip that appears over a long-pressed message. It is the only way
// any app can be present inside WhatsApp, Messenger, Instagram, Telegram,
// Facebook, Messages or a mail app — Android gives no app a row in another app's
// own long-press menu, but an accessibility overlay can be drawn over one, and
// the switch is answered by the phone rather than assumed.
//
// iPhone: Apple lets no app read another app's screen, so the keyboard is the
// only place a third-party app can stand inside another one. Its steps are here
// because a keyboard nobody added is a keyboard nobody uses.
const COPY = {
  en: {
    title: "Tap a message, open it here",
    sub: "Long-press any message in WhatsApp, Messenger, Instagram, Telegram, Facebook, Messages or your mail, then tap Bust this.",
    steps: [
      "Switch it on once, below.",
      "Long-press any message in the other app.",
      "Tap Bust this — it opens here, already in the box.",
    ],
    on: "On. Long-press a message and tap Bust this.",
    off: "Turn on tap-to-bust",
    offHint: "Android asks once, in Accessibility. It reads only the words you select.",
    stale: "This copy of the app is older than tap-to-bust. Update it from the store and the switch appears here.",
    iphoneTitle: "On iPhone and iPad",
    iphone: "Apple lets no app read another app's messages, so the keyboard is the way in: it sits inside WhatsApp, Mail and the rest, and the message you copied is already waiting on it. Or skip the keyboard — copy the message, open Lies Buster and tap Paste. The phone asks your permission that once, because your tap is what allows it.",
    iphoneSteps: [
      "Settings → General → Keyboard → Keyboards → Add New Keyboard → Lies Buster.",
      "Tap Lies Buster and allow Full Access — that is what lets it see a message you copied.",
      "In WhatsApp or Mail, long-press the message → Copy, then tap the globe key.",
      "The message is already on the gold button. One tap and it opens here, in the box.",
    ],
    web: "Tap-to-bust lives in the phone app. Here, tap Paste above and the message goes straight in.",
  },
  it: {
    title: "Tocca un messaggio, aprilo qui",
    sub: "Tieni premuto un messaggio in WhatsApp, Messenger, Instagram, Telegram, Facebook, Messaggi o nella posta, poi tocca Bust this.",
    steps: [
      "Attivalo una volta, qui sotto.",
      "Tieni premuto un messaggio nell'altra app.",
      "Tocca Bust this: si apre qui, già nel riquadro.",
    ],
    on: "Attivo. Tieni premuto un messaggio e tocca Bust this.",
    off: "Attiva il tocco diretto",
    offHint: "Android lo chiede una volta, in Accessibilità. Legge solo le parole che selezioni.",
    stale: "Questa copia dell'app è più vecchia del tocco diretto. Aggiornala dallo store e il pulsante compare qui.",
    iphoneTitle: "Su iPhone e iPad",
    iphone: "Apple non permette a nessuna app di leggere i messaggi di un'altra, quindi la via è la tastiera: sta dentro WhatsApp, Mail e le altre, e il messaggio che hai copiato è già lì ad aspettarti. Oppure salta la tastiera: copia il messaggio, apri Lies Buster e tocca Incolla. Il telefono ti chiede il permesso quella volta sola, perché è il tuo tocco a renderlo lecito.",
    iphoneSteps: [
      "Impostazioni → Generali → Tastiera → Tastiere → Aggiungi nuova tastiera → Lies Buster.",
      "Tocca Lies Buster e consenti Accesso completo: è ciò che gli permette di vedere un messaggio che hai copiato.",
      "In WhatsApp o Mail, tieni premuto il messaggio → Copia, poi tocca il tasto del globo.",
      "Il messaggio è già sul pulsante dorato. Un tocco e si apre qui, nel riquadro.",
    ],
    web: "Il tocco diretto è nell'app del telefono. Qui tocca Incolla qui sopra e il messaggio entra subito.",
  },
  es: {
    title: "Toca un mensaje, ábrelo aquí",
    sub: "Mantén pulsado un mensaje en WhatsApp, Messenger, Instagram, Telegram, Facebook, Mensajes o tu correo, y toca Bust this.",
    steps: [
      "Actívalo una vez, abajo.",
      "Mantén pulsado un mensaje en la otra app.",
      "Toca Bust this: se abre aquí, ya en el cuadro.",
    ],
    on: "Activado. Mantén pulsado un mensaje y toca Bust this.",
    off: "Activar el toque directo",
    offHint: "Android lo pide una vez, en Accesibilidad. Solo lee las palabras que seleccionas.",
    stale: "Esta copia de la app es anterior al toque directo. Actualízala desde la tienda y el interruptor aparece aquí.",
    iphoneTitle: "En iPhone y iPad",
    iphone: "Apple no permite que ninguna app lea los mensajes de otra, así que la vía es el teclado: está dentro de WhatsApp, Correo y las demás, y el mensaje que copiaste ya te está esperando. O sáltate el teclado: copia el mensaje, abre Lies Buster y toca Pegar. El teléfono te pide permiso esa única vez, porque es tu toque el que lo permite.",
    iphoneSteps: [
      "Ajustes → General → Teclado → Teclados → Añadir nuevo teclado → Lies Buster.",
      "Toca Lies Buster y permite Acceso completo: es lo que le deja ver un mensaje que hayas copiado.",
      "En WhatsApp o Correo, mantén pulsado el mensaje → Copiar, y toca la tecla del globo.",
      "El mensaje ya está en el botón dorado. Un toque y se abre aquí, en el cuadro.",
    ],
    web: "El toque directo está en la app del teléfono. Aquí toca Pegar arriba y el mensaje entra al instante.",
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

  const stepList = (items, size) => (
    <ol className="mt-3 space-y-1.5 pl-1">
      {items.map((step, index) => (
        <li key={step} className={`flex gap-2.5 ${size} leading-relaxed text-neutral-300`}>
          <span className="mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-neutral-800 text-[10px] font-semibold text-gold-light">
            {index + 1}
          </span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="mt-8 rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
      <div className="flex items-start gap-3">
        <Zap className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-white">{text.title}</h2>
          <p className="mt-1 text-[13px] text-neutral-400">{text.sub}</p>
        </div>
      </div>

      {native && android && (
        <>
          {stepList(text.steps, "text-[13px]")}
          <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
            {!bridgePresent ? (
              <p className="text-[12px] leading-relaxed text-neutral-400">{text.stale}</p>
            ) : chipOn ? (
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
                  <Zap className="h-3.5 w-3.5" />
                  {text.off}
                </button>
                <p className="mt-2 text-[12px] text-neutral-500">{text.offHint}</p>
              </>
            )}
          </div>
        </>
      )}

      {native && !android && (
        <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-light">
            {text.iphoneTitle}
          </p>
          <p className="mt-1.5 text-[12px] leading-relaxed text-neutral-400">{text.iphone}</p>
          {stepList(text.iphoneSteps, "text-[12px]")}
        </div>
      )}

      {!native && (
        <p className="mt-3 flex items-start gap-2 text-[12px] leading-relaxed text-neutral-500">
          <Smartphone className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {text.web}
        </p>
      )}
    </div>
  );
}