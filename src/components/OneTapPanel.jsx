import { useEffect, useState } from "react";
import { Settings, Smartphone, Zap } from "lucide-react";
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
    // The same sentence, told truthfully, for the two places the Android copy
    // below would be a lie. It was rendered to every visitor regardless of
    // phone: an iPhone and a desktop browser were both told to long-press a
    // message and tap a chip that does not exist on them.
    iphoneSub: "Copy the message, then tap Bust on the Lies Buster keyboard. The steps are below.",
    webSub: "Paste a message above and it goes straight into the box.",
    // Everything the chip itself says. Android only: iOS has no accessibility
    // service, so an iPhone is never shown a word of it. It sits under a key
    // that says so instead of beside the copy every platform reads.
    android: {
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
    },
    iphoneTitle: "Share with Lies Buster",
    iphone: "A received message in WhatsApp, Messenger, Instagram or Messages offers only Copy — there is no Share button there. The Lies Buster keyboard turns that copy into one tap. Mail, Safari, photos and social posts do have Share: choose Lies Buster there.",
    iphoneSteps: [
      "Add the keyboard once: Settings → General → Keyboard → Keyboards → Add New Keyboard → Lies Buster, then allow Full Access.",
      "To reach it: press and hold the globe key at the bottom left of the keyboard, then pick Lies Buster. After that, tapping the globe switches straight to it.",
      "Long-press the message in the other app and tap Copy.",
      "Tap the message field so the keyboard appears — the Bust button only exists while this keyboard is open — then tap the gold Bust button.",
    ],
    keyboardBtn: "Open Settings",
    keyboardNote: "Settings opens on this app's page. From there: General → Keyboard → Keyboards → Add New Keyboard → Lies Buster.",
    web: "Tap-to-bust lives in the phone app. Here, tap Paste above and the message goes straight in.",
  },
  it: {
    title: "Tocca un messaggio, aprilo qui",
    iphoneSub: "Copia il messaggio, poi tocca Bust sulla tastiera Lies Buster. I passaggi sono qui sotto.",
    webSub: "Incolla un messaggio qui sopra ed entra subito nel riquadro.",
    // Solo Android: iOS non ha un servizio di accessibilità, quindi su iPhone
    // niente di questo viene mai mostrato.
    android: {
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
    },
    iphoneTitle: "Condividi con Lies Buster",
    iphone: "Un messaggio ricevuto su WhatsApp, Messenger, Instagram o Messaggi offre solo Copia: non c'è un pulsante Condividi. La tastiera Lies Buster trasforma quella copia in un tocco. Mail, Safari, le foto e i post hanno Condividi: scegli Lies Buster lì.",
    iphoneSteps: [
      "Aggiungi la tastiera una volta: Impostazioni → Generali → Tastiera → Tastiere → Aggiungi nuova tastiera → Lies Buster, poi consenti Accesso completo.",
      "Per raggiungerla: tieni premuto il tasto del globo in basso a sinistra sulla tastiera, poi scegli Lies Buster. Dopo, toccando il globo si passa subito a quella.",
      "Tieni premuto il messaggio nell'altra app e tocca Copia.",
      "Tocca il campo del messaggio così compare la tastiera — il pulsante Bust esiste solo mentre la tastiera è aperta — poi tocca il pulsante dorato Bust.",
    ],
    keyboardBtn: "Apri Impostazioni",
    keyboardNote: "Le Impostazioni si aprono sulla pagina di questa app. Da lì: Generali → Tastiera → Tastiere → Aggiungi nuova tastiera → Lies Buster.",
    web: "Il tocco diretto è nell'app del telefono. Qui tocca Incolla qui sopra e il messaggio entra subito.",
  },
  es: {
    title: "Toca un mensaje, ábrelo aquí",
    iphoneSub: "Copia el mensaje y toca Bust en el teclado de Lies Buster. Los pasos están abajo.",
    webSub: "Pega un mensaje arriba y entra directo en el cuadro.",
    // Solo Android: iOS no tiene servicio de accesibilidad, así que en un
    // iPhone no se muestra nada de esto.
    android: {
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
    },
    iphoneTitle: "Compartir con Lies Buster",
    iphone: "Un mensaje recibido en WhatsApp, Messenger, Instagram o Mensajes solo ofrece Copiar: no hay botón Compartir. El teclado de Lies Buster convierte esa copia en un toque. Mail, Safari, las fotos y las publicaciones sí tienen Compartir: elige Lies Buster allí.",
    iphoneSteps: [
      "Añade el teclado una vez: Ajustes → General → Teclado → Teclados → Añadir teclado nuevo → Lies Buster, y permite Acceso completo.",
      "Para llegar a él: mantén pulsada la tecla del globo abajo a la izquierda del teclado y elige Lies Buster. Después, tocar el globo cambia directamente a ese teclado.",
      "Mantén pulsado el mensaje en la otra app y toca Copiar.",
      "Toca el campo del mensaje para que aparezca el teclado — el botón Bust solo existe mientras el teclado está abierto — y toca el botón dorado Bust.",
    ],
    keyboardBtn: "Abrir Ajustes",
    keyboardNote: "Ajustes se abre en la página de esta app. Desde ahí: General → Teclado → Teclados → Añadir teclado nuevo → Lies Buster.",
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
  // The keyboard switch is iOS only: the shell opens Settings for it.
  const keyboardBridge = typeof window !== "undefined" && !!window.LiesBusterKeyboard;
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
          {/* Each platform is told the thing that is true on it. This line used
              to be the Android instruction for everyone. */}
          <p className="mt-1 text-[13px] text-neutral-400">
            {!native ? text.webSub : android ? text.android.sub : text.iphoneSub}
          </p>
        </div>
      </div>

      {native && android && (
        <>
          {stepList(text.android.steps, "text-[13px]")}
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
        </>
      )}

      {native && !android && (
        <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-light">
            {text.iphoneTitle}
          </p>
          <p className="mt-1.5 text-[12px] leading-relaxed text-neutral-400">{text.iphone}</p>
          {stepList(text.iphoneSteps, "text-[12px]")}
          {keyboardBridge && (
            <>
              <button
                type="button"
                onClick={() => { try { window.LiesBusterKeyboard?.openSettings(); } catch (e) {} }}
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-gradient-to-b from-gold-light via-gold to-gold-deep px-3 py-2 text-[13px] font-semibold text-neutral-950 active:scale-95"
              >
                <Settings className="h-3.5 w-3.5" />
                {text.keyboardBtn}
              </button>
              <p className="mt-2 text-[11px] leading-relaxed text-neutral-500">{text.keyboardNote}</p>
            </>
          )}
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