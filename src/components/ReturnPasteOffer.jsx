import { useEffect, useState } from "react";
import { ClipboardPaste, X } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { takeClipboardText } from "@/lib/shareHandoff";

// The message just copied in WhatsApp, Messenger, Facebook, Instagram, Telegram,
// Messages or mail, taken in one tap.
//
// The card is drawn whenever the box is empty. That is the whole condition —
// no waiting for the app to come back to the front, no two-second timer, no
// "was it away long enough". Those conditions are why it appeared nowhere: the
// phone's web view reports the app's return late or not at all, and a copy and
// return that took under two seconds showed nothing at all.
//
// The clipboard is read inside the tap and nowhere else: a read made on its own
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
  const [dismissed, setDismissed] = useState(false);

  // Leaving the app forgets a dismissal: coming back with something copied is
  // exactly the moment the card is wanted again.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") setDismissed(false);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  if (hasText || dismissed) return null;

  const read = async () => {
    let copied = "";
    try {
      if (navigator.clipboard?.readText) copied = await navigator.clipboard.readText();
    } catch (e) {
      copied = "";
    }
    // The phone's own shell can hand over what it saw copied, which is the route
    // left when the web view refuses the read.
    if (!copied || !copied.trim()) copied = takeClipboardText();
    if (!copied || !copied.trim()) {
      toast({ title: text.empty, description: text.emptyHint });
      return;
    }
    onUse(copied.slice(0, 20000));
    setDismissed(true);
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
        onClick={() => setDismissed(true)}
        aria-label={lang === "it" ? "Chiudi" : lang === "es" ? "Cerrar" : "Dismiss"}
        className="rounded-md p-1 text-neutral-500 transition hover:text-neutral-200 active:scale-95"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}