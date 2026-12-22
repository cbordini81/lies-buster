import { useEffect, useState } from "react";
import { Zap, Keyboard } from "lucide-react";
import { isNativeMobileApp } from "@/lib/nativeApp";
import { oneTapAccessOn } from "@/lib/oneTapAccess";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import OneTapDisclosure from "@/components/OneTapDisclosure";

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
    share: "You can share any message straight in from any app, and it lands here.",
    keyboard: "You can type with the Lies Buster keyboard in any chat, and the message comes here ready to read.",
    keyboardBtn: "Turn on the keyboard",
    check: "Check this build",
    allow: "Allow Lies Buster",
    steps: [
      "iPhone: Settings → General → Keyboard → Keyboards → Add New Keyboard → Lies Buster, then allow Full Access.",
      "Android: Settings → Accessibility → Lies Buster → On.",
    ],
    android: {
      sub: "Tap any message, in any app. It lights up gold, and a pill appears with it — one tap on that pill and the message is here, ready to read. Hold the coin instead and it reads the whole conversation.",
      on: "On. Tap any message, in any app.",
      off: "Turn on tap-to-bust",
      offHint: "Android asks once, in Accessibility. It reads the message you touch, or the conversation on screen while you hold the coin.",
      stale: "This copy of the app is older than tap-to-bust. Update it from the store and the switch appears here.",
      testBtn: "Test it now",
      testing: "Reading this screen…",
      yes: "on",
      no: "off",
      lBuild: "Build",
      lSwitch: "Switch",
      lService: "Service",
      lCoin: "Coin",
      lWindows: "windows visible",
      lCounts: "taps heard",
      lReads: "messages read",
      lRead: "Just read",
      lNothing: "Nothing under the coin right now — drag it onto a message, then test again.",
      lError: "Last error",
    },
  },
  it: {
    title: "Qualsiasi messaggio, da qualsiasi app",
    one: "Lies Buster legge ciò che copi: WhatsApp, Messenger, Instagram, Telegram, Facebook, Messaggi o la posta.",
    share: "Puoi condividere qualsiasi messaggio direttamente da qualsiasi app: arriva qui.",
    keyboard: "Puoi scrivere con la tastiera Lies Buster in ogni chat: il messaggio arriva qui, pronto da leggere.",
    keyboardBtn: "Attiva la tastiera",
    check: "Controlla questa versione",
    allow: "Consenti Lies Buster",
    steps: [
      "iPhone: Impostazioni → Generali → Tastiera → Tastiere → Aggiungi nuova tastiera → Lies Buster, poi consenti Accesso completo.",
      "Android: Impostazioni → Accessibilità → Lies Buster → Attiva.",
    ],
    android: {
      sub: "Tocca un messaggio qualsiasi, in qualsiasi app. Si illumina d'oro e compare una pillola: un tocco sulla pillola e il messaggio è qui, pronto da leggere. Tieni premuta la moneta e legge invece tutta la conversazione.",
      on: "Attivo. Tocca un messaggio qualsiasi, in qualsiasi app.",
      off: "Attiva il tocco diretto",
      offHint: "Android lo chiede una volta, in Accessibilità. Legge il messaggio che tocchi, o la conversazione sullo schermo mentre tieni premuta la moneta.",
      stale: "Questa copia dell'app è più vecchia del tocco diretto. Aggiornala dallo store e il pulsante compare qui.",
      testBtn: "Prova ora",
      testing: "Leggo questa schermata…",
      yes: "sì",
      no: "no",
      lBuild: "Versione",
      lSwitch: "Interruttore",
      lService: "Servizio",
      lCoin: "Moneta",
      lWindows: "finestre visibili",
      lCounts: "tocchi sentiti",
      lReads: "messaggi letti",
      lRead: "Letto ora",
      lNothing: "Niente sotto la moneta in questo momento: trascinala su un messaggio e riprova.",
      lError: "Ultimo errore",
    },
  },
  es: {
    title: "Cualquier mensaje, desde cualquier app",
    one: "Lies Buster lee lo que copias: WhatsApp, Messenger, Instagram, Telegram, Facebook, Mensajes o tu correo.",
    share: "Puedes compartir cualquier mensaje directamente desde cualquier app: llega aquí.",
    keyboard: "Puedes escribir con el teclado de Lies Buster en cualquier chat: el mensaje llega aquí, listo para leer.",
    keyboardBtn: "Activar el teclado",
    check: "Comprobar esta versión",
    allow: "Permitir Lies Buster",
    steps: [
      "iPhone: Ajustes → General → Teclado → Teclados → Añadir nuevo teclado → Lies Buster, y luego permite Acceso completo.",
      "Android: Ajustes → Accesibilidad → Lies Buster → Activar.",
    ],
    android: {
      sub: "Toca cualquier mensaje, en cualquier app. Se ilumina en oro y aparece una píldora: un toque en la píldora y el mensaje está aquí, listo para leer. Mantén pulsada la moneda y lee toda la conversación.",
      on: "Activado. Toca cualquier mensaje, en cualquier app.",
      off: "Activar el toque directo",
      offHint: "Android lo pide una vez, en Accesibilidad. Lee el mensaje que tocas, o la conversación en pantalla mientras mantienes pulsada la moneda.",
      stale: "Esta copia de la app es anterior al toque directo. Actualízala desde la tienda y el interruptor aparece aquí.",
      testBtn: "Probar ahora",
      testing: "Leyendo esta pantalla…",
      yes: "sí",
      no: "no",
      lBuild: "Versión",
      lSwitch: "Interruptor",
      lService: "Servicio",
      lCoin: "Moneda",
      lWindows: "ventanas visibles",
      lCounts: "toques oídos",
      lReads: "mensajes leídos",
      lRead: "Leído ahora",
      lNothing: "Ahora no hay nada bajo la moneda: arrástrala sobre un mensaje y vuelve a probar.",
      lError: "Último error",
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
  // The keyboard is switched on in the phone's own Settings, and the shell
  // exposes the one call that opens it. So the card offers a button that goes
  // there, instead of a path for the person to follow by hand.
  const keyboardBridge = typeof window !== "undefined" && !!window.LiesBusterKeyboard;
  // Read as the card is built, not a frame later: a phone that already has the
  // switch on must never show the card at all, not even for one paint.
  const [chipOn, setChipOn] = useState(() => {
    try { return !!window.LiesBusterOneTap?.chipEnabled(); } catch (e) { return false; }
  });
  // The iPhone's proof: a message that came in from another app could only have
  // come through the keyboard or the share sheet, so the access is in use.
  const [broughtIn] = useState(() => {
    try { return window.localStorage.getItem("lb-brought-in") === "1"; } catch (e) { return false; }
  });
  // The second iPhone proof: the person was taken to the one screen that turns
  // the keyboard on. iOS does not let an app read whether a keyboard extension
  // is enabled, so the tap itself is the answer — and it is remembered, so the
  // card never comes back to ask the same thing again.

  // The disclosure is read before the phone's Accessibility screen is opened:
  // Play requires it in the app, before the switch, not after it.
  const [disclosing, setDisclosing] = useState(false);
  // On a computer there is no permission to switch on — the switch and the
  // keyboard belong to the phone — so the same gold button opens the exact path
  // to that switch instead of sending the person off to another page.
  const [showSteps, setShowSteps] = useState(false);
  const readChip = () => {
    try {
      setChipOn(!!window.LiesBusterOneTap?.chipEnabled());
    } catch (e) {
      setChipOn(false);
    }
  };

  // The proof, asked of the phone rather than described here: a real read of the
  // screen in front, and the counts of what the chip has actually done. Nothing
  // in this card is inferred from the code any more.
  const [report, setReport] = useState(null);
  const [testing, setTesting] = useState(false);
  const runTest = () => {
    setTesting(true);
    let next = null;
    try {
      const raw = window.LiesBusterNative?.chipTest?.();
      next = raw ? JSON.parse(raw) : null;
    } catch (e) {
      next = null;
    }
    setReport(next);
    setTesting(false);
    readChip();
  };

  useEffect(() => {
    if (!native || !android) return undefined;
    readChip();
    // Coming back from the phone's settings: the switch may have just changed.
    const onVisible = () => { if (document.visibilityState === "visible") readChip(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [native, android]);

  const a = text.android;
  const lines = report
    ? [
        `${a.lBuild}: ${report.build || "?"}`,
        `${a.lSwitch}: ${report.enabled ? a.yes : a.no}`,
        `${a.lService}: ${report.running ? a.yes : a.no}`,
        `${a.lCoin}: ${report.coin ? a.yes : a.no}`,
        `${a.lWindows}: ${report.windows ?? 0}`,
        `${report.taps ?? 0} ${a.lCounts} · ${report.reads ?? 0} ${a.lReads}`,
        report.read ? `${a.lRead}: “${report.read}”` : a.lNothing,
        ...(report.lastError ? [`${a.lError}: ${report.lastError}`] : []),
      ]
    : [];

  // The access this card asks for is already granted: Android's phone answers for
  // itself, and on the iPhone the hand-off is the proof. A computer is never part
  // of that question — the card stays there, because it is the only place that
  // says a message can be shared straight in.
  const accessOn = oneTapAccessOn({ native, android, chipOn, broughtIn });
  if (accessOn) return null;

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
            <p className="mt-2 text-[13px] leading-relaxed text-neutral-400">{text.keyboard}</p>
          )}
          {native && !android && keyboardBridge && (
            <button
              type="button"
              onClick={() => {
                // The phone goes to the screen that turns the keyboard on. The
                // card does not leave on that alone: only Full Access, proven by
                // a message that actually came in, takes its words away.
                try { window.LiesBusterKeyboard.openSettings(); } catch (e) {}
              }}
              className="mt-3 inline-flex items-center gap-2 rounded-lg bg-gradient-to-b from-gold-light via-gold to-gold-deep px-3 py-2 text-[13px] font-semibold text-neutral-950 active:scale-95"
            >
              <Keyboard className="h-3.5 w-3.5" />
              {text.keyboardBtn}
            </button>
          )}
          {/* A computer has no permission of its own to grant — the switch and
              the keyboard belong to the phone — so the same gold button opens
              the exact path to that switch, right there in the card. On the
              phone the button opens the permission screen itself. */}
          {!native && (
            <>
              <button
                type="button"
                onClick={() => setShowSteps((open) => !open)}
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-gradient-to-b from-gold-light via-gold to-gold-deep px-3 py-2 text-[13px] font-semibold text-neutral-950 active:scale-95"
              >
                <Zap className="h-3.5 w-3.5" />
                {text.allow}
              </button>
              {showSteps && (
                <ul className="mt-3 space-y-1.5 rounded-xl border border-neutral-800 bg-neutral-950/60 p-3 text-[12px] leading-relaxed text-neutral-300">
                  {text.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
              )}
            </>
          )}
          {/* One tap, and the phone answers for itself: the shell reads its own
              installed bundle and says whether this build carries the share
              entry, its rule, and which version is on the phone. Nothing in
              Settings, Xcode or the developer portal shows that. The link is the
              app's own scheme, so it comes straight back into the app. */}
          {native && (
            <a
              href="liesbuster://diag"
              className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-neutral-700 px-3 py-1.5 text-[12px] font-medium text-neutral-300 transition hover:border-gold/60 hover:text-gold-light active:scale-95"
            >
              {text.check}
            </a>
          )}
        </div>
      </div>

      {native && android && (
        <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
          {!bridgePresent ? (
            <p className="text-[12px] leading-relaxed text-neutral-400">{text.android.stale}</p>
          ) : chipOn ? (
            <div>
              <p className="flex items-center gap-2 text-[13px] font-medium text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {text.android.on}
              </p>
              <button
                type="button"
                onClick={runTest}
                className="mt-3 inline-flex items-center gap-2 rounded-lg border border-gold/50 px-3 py-2 text-[12px] font-semibold text-gold-light active:scale-95"
              >
                <Zap className="h-3.5 w-3.5" />
                {testing ? text.android.testing : text.android.testBtn}
              </button>
              {lines.length > 0 && (
                <ul className="mt-3 space-y-1 text-[12px] leading-relaxed text-neutral-400">
                  {lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setDisclosing(true)}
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

      {disclosing && (
        <OneTapDisclosure
          onCancel={() => setDisclosing(false)}
          onAgree={() => {
            setDisclosing(false);
            // The tap is the consent Play asks for, and it is written down with
            // its moment, so the agreement can be shown rather than assumed:
            // the disclosure was read and accepted before the phone's
            // Accessibility screen was ever opened. Nothing else is kept.
            try { window.localStorage.setItem("lb-a11y-consent", new Date().toISOString()); } catch (e) {}
            try { window.LiesBusterOneTap?.openChipSettings(); } catch (e) {}
          }}
        />
      )}
    </div>
  );
}