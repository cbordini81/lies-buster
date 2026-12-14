import { useEffect, useState } from "react";
import { ClipboardPaste, X } from "lucide-react";
import { takeClipboardText, onClipboardText } from "@/lib/shareHandoff";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// The message the person just copied in another app, offered as one tap.
//
// This exists because of the one thing Android does not allow: no app can put
// itself inside WhatsApp's or Instagram's own long-press menu, so "Copy" in that
// menu is the only door out of those apps. The Android shell reads what was
// copied when the app comes to the front and hands it here.
//
// It is an offer, never an action: nothing is put in the box and nothing is
// analysed until the person taps it. A password or an address copied earlier
// must never be read as a message on its own.
export default function ClipboardOffer({ onUse }) {
  const [text, setText] = useState("");
  const { lang } = useLanguage();

  useEffect(() => {
    const read = () => {
      const next = takeClipboardText();
      if (next) setText(next);
    };
    // A copy made before this screen mounted is picked up here, and one made
    // while it is open arrives through the event.
    read();
    return onClipboardText(read);
  }, []);

  if (!text) return null;

  const preview = text.replace(/\s+/g, " ").trim().slice(0, 72);
  const clipped = text.trim().length > preview.length;

  return (
    <div className="mb-3 mt-3 flex items-start gap-2 rounded-xl border border-gold/40 bg-neutral-900/70 px-3 py-2.5">
      <ClipboardPaste className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
      <button
        type="button"
        onClick={() => { onUse(text); setText(""); }}
        className="min-w-0 flex-1 text-left active:scale-[0.99]"
      >
        <span className="block text-[13px] font-semibold text-gold-light">
          {lang === "it" ? "Usa quello che hai copiato"
            : lang === "es" ? "Usar lo que has copiado"
              : "Use what you copied"}
        </span>
        <span className="mt-0.5 block truncate text-[12px] text-neutral-400">
          {preview}{clipped ? "…" : ""}
        </span>
      </button>
      <button
        type="button"
        onClick={() => setText("")}
        aria-label={lang === "it" ? "Chiudi" : lang === "es" ? "Cerrar" : "Dismiss"}
        className="rounded-md p-1 text-neutral-500 transition hover:text-neutral-200 active:scale-95"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}