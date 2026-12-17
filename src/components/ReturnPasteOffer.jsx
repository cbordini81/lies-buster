import { useEffect, useRef, useState } from "react";
import { Check, ClipboardPaste } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { onClipboardText, takeClipboardText } from "@/lib/shareHandoff";
import { focusMessageBox, isIOSDevice, readCopiedText } from "@/lib/iosPaste";

// One door in for a message written somewhere else.
//
// It replaces two competing offers that used to sit on this screen at once (a
// card that read the clipboard blind, and a strip that previewed what the phone
// had handed over). Now there is a single control, and it says what it is about
// to do:
//
//   - nothing copied yet  -> it explains the one gesture, in one line.
//   - the phone handed something over -> it shows the words, so the person sees
//     the message before it lands in the box.
//   - tapped -> the words go into the box, and the control answers with a
//     confirmation instead of vanishing silently.
//
// The whole card is the button: no small target to hunt for. The clipboard is
// read inside the tap and nowhere else, because a read made on its own could
// pick up a password, and every browser refuses one anyway.
const COPY = {
  en: {
    title: "Paste the message you copied",
    hint: "Long-press it in the other app, tap Copy, then tap here.",
    previewTitle: "Use what you copied",
    action: "Paste",
    empty: "Nothing copied yet. Long-press the message, tap Copy, then tap here again.",
    manual: "The keyboard is up. Touch and hold the box, then tap Paste.",
    pasted: "Message in the box",
  },
  it: {
    title: "Incolla il messaggio che hai copiato",
    hint: "Tienilo premuto nell'altra app, tocca Copia, poi tocca qui.",
    previewTitle: "Usa quello che hai copiato",
    action: "Incolla",
    empty: "Non c'è ancora niente negli appunti. Tieni premuto il messaggio, tocca Copia e tocca di nuovo qui.",
    manual: "La tastiera è aperta. Tieni premuto il riquadro, poi tocca Incolla.",
    pasted: "Messaggio nel riquadro",
  },
  es: {
    title: "Pega el mensaje que copiaste",
    hint: "Manténlo pulsado en la otra app, toca Copiar y luego toca aquí.",
    previewTitle: "Usar lo que has copiado",
    action: "Pegar",
    empty: "Todavía no hay nada copiado. Mantén pulsado el mensaje, toca Copiar y toca aquí otra vez.",
    manual: "El teclado está abierto. Mantén pulsado el cuadro y toca Pegar.",
    pasted: "Mensaje en el cuadro",
  },
};

export default function ReturnPasteOffer({ onUse, hasText }) {
  const { lang } = useLanguage();
  const copy = COPY[lang] || COPY.en;

  // What the phone's own shell handed over, shown as a preview before use.
  const [handed, setHanded] = useState("");
  // The tap found an empty clipboard: the card says so in place of the hint.
  const [empty, setEmpty] = useState(false);
  // On an iPhone the phone refused the read and its own Paste menu was opened
  // over the keyboard instead. The card says which, so the person is never
  // looking at a tap that appeared to do nothing.
  const [manual, setManual] = useState(false);
  // The words went in: the card confirms it, then steps out of the way.
  const [pasted, setPasted] = useState(false);
  const flash = useRef(null);

  useEffect(() => {
    const read = () => {
      const next = takeClipboardText();
      if (next) setHanded(next);
    };
    // A copy made before this screen mounted is picked up here; one made while
    // it is open arrives through the event.
    read();
    return onClipboardText(read);
  }, []);

  useEffect(() => () => window.clearTimeout(flash.current), []);

  const paste = async (known) => {
    let copied = typeof known === "string" ? known : "";
    if (!copied) copied = await readCopiedText();
    // The phone's shell can hand over what it saw copied, which is the route
    // left when the web view refuses the read.
    if (!copied || !copied.trim()) copied = takeClipboardText();
    if (!copied || !copied.trim()) {
      // iOS: never a dead end. Opening the field raises the keyboard and with
      // it the phone's own Paste menu, which is the route the system always
      // allows — so the message goes in even when the read was refused.
      if (isIOSDevice() && focusMessageBox()) {
        setEmpty(false);
        setManual(true);
        return;
      }
      setManual(false);
      setEmpty(true);
      return;
    }
    setEmpty(false);
    setManual(false);
    onUse(copied.slice(0, 20000));
    setHanded("");
    setPasted(true);
    flash.current = window.setTimeout(() => setPasted(false), 2600);
  };

  if (pasted) {
    return (
      <div className="mb-3 flex items-center gap-2 rounded-xl border border-emerald-700/60 bg-emerald-950/40 px-3.5 py-2.5 text-[13px] font-medium text-emerald-300">
        <Check className="h-4 w-4 shrink-0" />
        {copy.pasted}
      </div>
    );
  }

  if (hasText) return null;

  const preview = handed.replace(/\s+/g, " ").trim().slice(0, 64);
  const clipped = handed.trim().length > preview.length;

  return (
    <button
      type="button"
      onClick={() => paste(handed)}
      className="mb-3 flex w-full items-center gap-3 rounded-xl border border-gold/50 bg-gradient-to-b from-neutral-800/70 to-neutral-900/70 px-3.5 py-3 text-left transition hover:border-gold/80 hover:from-neutral-800 hover:to-neutral-900 active:scale-[0.995]"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold/15 ring-1 ring-gold/30">
        <ClipboardPaste className="h-4 w-4 text-gold-light" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13.5px] font-semibold text-gold-light">
          {preview ? copy.previewTitle : copy.title}
        </span>
        <span
          className={`mt-0.5 block text-[12px] leading-relaxed ${manual ? "text-gold-light" : "text-neutral-400"} ${preview || !(empty || manual) ? "truncate" : ""}`}
        >
          {preview
            ? `“${preview}${clipped ? "…" : ""}”`
            : manual
              ? copy.manual
              : empty
                ? copy.empty
                : copy.hint}
        </span>
      </span>
      <span className="shrink-0 rounded-lg bg-gradient-to-b from-gold-light via-gold to-gold-deep px-3 py-1.5 text-[13px] font-semibold text-neutral-950">
        {copy.action}
      </span>
    </button>
  );
}