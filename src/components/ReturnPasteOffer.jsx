import { useEffect, useRef, useState } from "react";
import { ClipboardPaste, X } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { isNativeMobileApp } from "@/lib/nativeApp";

// The message just copied in WhatsApp, Messenger, Facebook, Instagram, Telegram,
// Messages or mail, taken in one tap.
//
// The share sheet needs an entry inside the app bundle, and only a store build
// can add one. This needs nothing at all: "Copy" already sits in every one of
// those apps' long-press menus, so the only missing piece was a place to put it.
// The card is waiting the moment the person comes back with it — it is drawn
// when the app returns to the front after being away, and on a cold start on the
// phone, which is the same moment in a different wrapper.
//
// The clipboard is read inside the tap and nowhere else. A read made on its own
// could pick up a password, and every browser refuses one anyway.
const COPY = {
  en: {
    title: "Read what you copied",
    body: "Long-press the message in the other app, tap Copy, then tap here.",
    action: "Use it",
    empty: "Nothing was copied",
    emptyHint: "Long-press the message in the other app, tap Copy, then tap here again.",
  },
  it: {
    title: "Leggi quello che hai copiato",
    body: "Tieni premuto il messaggio nell'altra app, tocca Copia, poi tocca qui.",
    action: "Usalo",
    empty: "Non c'è niente negli appunti",
    emptyHint: "Tieni premuto il messaggio nell'altra app, tocca Copia e tocca di nuovo qui.",
  },
  es: {
    title: "Lee lo que has copiado",
    body: "Mantén pulsado el mensaje en la otra app, toca Copiar y luego toca aquí.",
    action: "Usarlo",
    empty: "No hay nada copiado",
    emptyHint: "Mantén pulsado el mensaje en la otra app, toca Copiar y toca aquí otra vez.",
  },
};

export default function ReturnPasteOffer({ onUse, hasText }) {
  const { lang } = useLanguage();
  const { toast } = useToast();
  const text = COPY[lang] || COPY.en;
  const [show, setShow] = useState(false);
  const awayAt = useRef(0);
  const dismissed = useRef(false);
  // Read inside the listener without making the effect re-run on every keystroke.
  const filled = useRef(hasText);
  filled.current = hasText;

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        awayAt.current = Date.now();
        return;
      }
      if (dismissed.current || filled.current) return;
      // Back from another app, not from a glance at the home screen.
      if (awayAt.current && Date.now() - awayAt.current > 2000) setShow(true);
    };
    document.addEventListener("visibilitychange", onVisibility);
    // A cold start on the phone is the same moment: the app was opened to read
    // something that was just copied somewhere else.
    if (isNativeMobileApp() && !filled.current) setShow(true);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  if (!show) return null;

  const close = () => {
    dismissed.current = true;
    setShow(false);
  };

  const read = async () => {
    try {
      const copied = await navigator.clipboard.readText();
      if (!copied || !copied.trim()) {
        toast({ title: text.empty, description: text.emptyHint });
        return;
      }
      onUse(copied.slice(0, 20000));
      close();
    } catch (e) {
      // A refused read is the field's own long-press → Paste, so say so and stop.
      toast({ title: text.empty, description: text.emptyHint });
    }
  };

  return (
    <div className="mb-3 flex items-start gap-3 rounded-xl border border-gold/50 bg-gradient-to-b from-neutral-800/70 to-neutral-900/70 px-3.5 py-3">
      <ClipboardPaste className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold text-gold-light">{text.title}</p>
        <p className="mt-0.5 text-[12px] leading-relaxed text-neutral-400">{text.body}</p>
        <button
          type="button"
          onClick={read}
          className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-b from-gold-light via-gold to-gold-deep px-3 py-1.5 text-[13px] font-semibold text-neutral-950 active:scale-95"
        >
          <ClipboardPaste className="h-3.5 w-3.5" />
          {text.action}
        </button>
      </div>
      <button
        type="button"
        onClick={close}
        aria-label={lang === "it" ? "Chiudi" : lang === "es" ? "Cerrar" : "Dismiss"}
        className="rounded-md p-1 text-neutral-500 transition hover:text-neutral-200 active:scale-95"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}