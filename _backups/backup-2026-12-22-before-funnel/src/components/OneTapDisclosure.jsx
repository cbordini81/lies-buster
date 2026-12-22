import { useEffect } from "react";
import { ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// The prominent disclosure Android and Play require before an accessibility
// service is switched on.
//
// It is shown inside the app, before the phone's own Accessibility screen is
// opened, and the switch is only reached after the person has read it and
// agreed. Play reviews this use from a recording of exactly this screen, so the
// words here are the ones the review turns on: what is read, what is never read,
// and what is kept. Nothing here is decoration — each line answers a question
// the review asks.
const COPY = {
  en: {
    title: "Why Lies Buster uses Accessibility",
    lead: "The pill that appears over a message in another app is drawn by Android's Accessibility Service. Android asks you to see this before you switch it on.",
    points: [
      ["What it reads", "The one message you tap, in whichever app it is in. Nothing else on the screen."],
      ["What it never reads", "Passwords, and anything you are typing in a text field. A screen with no message on it is left alone."],
      ["What leaves the phone", "The message you tap is sent to Lies Buster to be scored, and is not kept. On this phone, only a short fingerprint and the score remain, never the words."],
      ["You stay in control", "It can be switched off at any time in Android's Accessibility settings. Paste and share keep working without it."],
    ],
    agree: "Agree and open Accessibility settings",
    cancel: "Not now",
  },
  it: {
    title: "Perché Lies Buster usa l'Accessibilità",
    lead: "La pillola che compare sopra un messaggio in un'altra app è disegnata dal Servizio Accessibilità di Android. Android chiede di mostrarti questo prima di attivarlo.",
    points: [
      ["Cosa legge", "Il solo messaggio che tocchi, in qualunque app si trovi. Nient'altro sullo schermo."],
      ["Cosa non legge mai", "Le password e tutto ciò che stai scrivendo in un campo di testo. Una schermata senza messaggi resta intatta."],
      ["Cosa esce dal telefono", "Il messaggio che tocchi viene inviato a Lies Buster per essere valutato e non viene conservato. Su questo telefono restano solo un'impronta breve e il punteggio, mai le parole."],
      ["Resti tu al comando", "Si disattiva in qualsiasi momento nelle Impostazioni Accessibilità di Android. Incolla e condividi continuano a funzionare senza."],
    ],
    agree: "Accetto e apro le Impostazioni Accessibilità",
    cancel: "Non ora",
  },
  es: {
    title: "Por qué Lies Buster usa Accesibilidad",
    lead: "La píldora que aparece sobre un mensaje en otra app la dibuja el Servicio de Accesibilidad de Android. Android pide mostrarte esto antes de activarlo.",
    points: [
      ["Qué lee", "Solo el mensaje que tocas, en la app en la que esté. Nada más de la pantalla."],
      ["Qué no lee nunca", "Las contraseñas y todo lo que escribes en un campo de texto. Una pantalla sin mensajes se deja intacta."],
      ["Qué sale del teléfono", "El mensaje que tocas se envía a Lies Buster para puntuarlo y no se conserva. En este teléfono solo quedan una huella corta y la puntuación, nunca las palabras."],
      ["Tú sigues al mando", "Se puede desactivar en cualquier momento en los Ajustes de Accesibilidad de Android. Pegar y compartir siguen funcionando sin él."],
    ],
    agree: "Acepto y abro los Ajustes de Accesibilidad",
    cancel: "Ahora no",
  },
};

export default function OneTapDisclosure({ onAgree, onCancel }) {
  const { lang } = useLanguage();
  const text = COPY[lang] || COPY.en;

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="one-tap-disclosure-title"
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/85 p-4 sm:items-center"
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-neutral-800 bg-neutral-900 p-5 shadow-2xl">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-light" />
          <div className="min-w-0">
            <h2
              id="one-tap-disclosure-title"
              className="text-base font-semibold tracking-tight text-white"
            >
              {text.title}
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-neutral-400">{text.lead}</p>
          </div>
        </div>

        <ul className="mt-4 space-y-3">
          {text.points.map(([label, detail]) => (
            <li key={label} className="text-[13px] leading-relaxed text-neutral-400">
              <span className="font-semibold text-neutral-200">{label}. </span>
              {detail}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={onAgree}
            className="w-full rounded-lg bg-gradient-to-b from-gold-light via-gold to-gold-deep px-4 py-3 text-[14px] font-semibold text-neutral-950 active:scale-95"
          >
            {text.agree}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="w-full rounded-lg border border-neutral-800 px-4 py-2.5 text-[13px] font-medium text-neutral-400 active:scale-95"
          >
            {text.cancel}
          </button>
        </div>
      </div>
    </div>
  );
}