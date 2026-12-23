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
    lead: "The pill that appears over a message in another app is drawn by Android's Accessibility Service. Lies Buster uses it for one purpose only: to send a message you select in another app here, to be read. Before you switch it on, this is every kind of data the app collects, and why.",
    points: [
      ["What it reads", "The one message you tap, in whichever app it is in. Nothing else on the screen."],
      ["What it never reads", "Passwords, and anything you are typing in a text field. A screen with no message on it is left alone."],
      ["What leaves the phone", "The message you tap is sent to Lies Buster to be scored, and is not kept. On this phone, only a short fingerprint and the score remain, never the words."],
      ["You stay in control", "It can be switched off at any time in Android's Accessibility settings. Paste and share keep working without it."],
    ],
    // Play requires every data type the app collects to be named in this
    // disclosure, not only the ones the Accessibility Service touches, and the
    // purpose of each to be stated. These four are the whole of it.
    data: {
      label: "What Lies Buster collects, and why",
      rows: [
        ["Name", "Collected when you create an account, so your readings stay yours and the app can greet you by name."],
        ["Email address", "Collected when you create an account, to sign you in and to send receipts and service messages. Never read by the Accessibility Service."],
        ["Personal identifiers", "Your account ID and a device ID, collected so your history stays with your account, your free readings are counted and you stay signed in."],
        ["The message you tap", "Collected by the Accessibility Service, sent to Lies Buster to be scored, and not kept. Only the score and a short fingerprint stay on this phone."],
      ],
      note: "The Accessibility Service reads only the message you tap, and is used for one purpose only: to send that message here to be read. Your name, email address and personal identifiers come from the account you choose to create, and are never read from your screen. Nothing here is sold or used for advertising.",
    },
    privacy: "Privacy policy",
    agree: "Agree and open Accessibility settings",
    cancel: "Not now",
  },
  it: {
    title: "Perché Lies Buster usa l'Accessibilità",
    lead: "La pillola che compare sopra un messaggio in un'altra app è disegnata dal Servizio Accessibilità di Android. Lies Buster lo usa per un solo scopo: inviare qui il messaggio che selezioni in un'altra app, per leggerlo. Prima di attivarlo, ecco ogni tipo di dato che l'app raccoglie, e perché.",
    points: [
      ["Cosa legge", "Il solo messaggio che tocchi, in qualunque app si trovi. Nient'altro sullo schermo."],
      ["Cosa non legge mai", "Le password e tutto ciò che stai scrivendo in un campo di testo. Una schermata senza messaggi resta intatta."],
      ["Cosa esce dal telefono", "Il messaggio che tocchi viene inviato a Lies Buster per essere valutato e non viene conservato. Su questo telefono restano solo un'impronta breve e il punteggio, mai le parole."],
      ["Resti tu al comando", "Si disattiva in qualsiasi momento nelle Impostazioni Accessibilità di Android. Incolla e condividi continuano a funzionare senza."],
    ],
    data: {
      label: "Quali dati raccoglie Lies Buster, e perché",
      rows: [
        ["Nome", "Raccolto quando crei un account, così le tue letture restano tue e l'app può chiamarti per nome."],
        ["Indirizzo email", "Raccolto quando crei un account, per farti accedere e per inviarti ricevute e messaggi di servizio. Mai letto dal Servizio Accessibilità."],
        ["Identificativi personali", "L'ID del tuo account e un ID del dispositivo, raccolti per tenere la cronologia legata al tuo account, contare le letture gratuite e mantenerti connesso."],
        ["Il messaggio che tocchi", "Raccolto dal Servizio Accessibilità, inviato a Lies Buster per essere valutato e non conservato. Su questo telefono restano solo il punteggio e un'impronta breve."],
      ],
      note: "Il Servizio Accessibilità legge soltanto il messaggio che tocchi ed è usato per un solo scopo: inviare quel messaggio qui per leggerlo. Nome, indirizzo email e identificativi personali derivano dall'account che scegli di creare e non vengono mai letti dallo schermo. Nulla di tutto questo è venduto o usato per pubblicità.",
    },
    privacy: "Informativa sulla privacy",
    agree: "Accetto e apro le Impostazioni Accessibilità",
    cancel: "Non ora",
  },
  es: {
    title: "Por qué Lies Buster usa Accesibilidad",
    lead: "La píldora que aparece sobre un mensaje en otra app la dibuja el Servicio de Accesibilidad de Android. Lies Buster lo usa para un solo propósito: enviar aquí el mensaje que seleccionas en otra app, para leerlo. Antes de activarlo, esto es cada tipo de dato que recoge la app, y para qué.",
    points: [
      ["Qué lee", "Solo el mensaje que tocas, en la app en la que esté. Nada más de la pantalla."],
      ["Qué no lee nunca", "Las contraseñas y todo lo que escribes en un campo de texto. Una pantalla sin mensajes se deja intacta."],
      ["Qué sale del teléfono", "El mensaje que tocas se envía a Lies Buster para puntuarlo y no se conserva. En este teléfono solo quedan una huella corta y la puntuación, nunca las palabras."],
      ["Tú sigues al mando", "Se puede desactivar en cualquier momento en los Ajustes de Accesibilidad de Android. Pegar y compartir siguen funcionando sin él."],
    ],
    data: {
      label: "Qué datos recoge Lies Buster, y para qué",
      rows: [
        ["Nombre", "Recogido cuando creas una cuenta, para que tus lecturas sean tuyas y la app pueda llamarte por tu nombre."],
        ["Dirección de correo", "Recogida cuando creas una cuenta, para iniciar sesión y enviarte recibos y mensajes de servicio. Nunca la lee el Servicio de Accesibilidad."],
        ["Identificadores personales", "El ID de tu cuenta y un ID del dispositivo, recogidos para que tu historial siga con tu cuenta, contar tus lecturas gratuitas y mantener tu sesión."],
        ["El mensaje que tocas", "Recogido por el Servicio de Accesibilidad, enviado a Lies Buster para puntuarlo y no conservado. En este teléfono solo quedan la puntuación y una huella corta."],
      ],
      note: "El Servicio de Accesibilidad solo lee el mensaje que tocas y se usa para un solo propósito: enviar ese mensaje aquí para leerlo. Tu nombre, dirección de correo e identificadores personales vienen de la cuenta que decides crear y nunca se leen de tu pantalla. Nada de esto se vende ni se usa para publicidad.",
    },
    privacy: "Política de privacidad",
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

        {/* The data declaration comes first, above the reading detail: Play's
            review turns on these four lines, and a reviewer must meet them
            without scrolling for them. */}
        <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-neutral-300">
            {text.data.label}
          </p>
          <ul className="mt-2 space-y-2">
            {text.data.rows.map(([label, detail]) => (
              <li key={label} className="text-[12.5px] leading-relaxed text-neutral-400">
                <span className="font-semibold text-neutral-200">{label}. </span>
                {detail}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[12px] leading-relaxed text-neutral-500">{text.data.note}</p>
          <a
            href="/privacy"
            className="mt-2 inline-block text-[12px] font-medium text-gold-light underline underline-offset-2"
          >
            {text.privacy}
          </a>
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