import { ClipboardPaste } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { focusMessageBox, isIOSDevice, readCopiedText } from "@/lib/iosPaste";
import { takeClipboardText } from "@/lib/shareHandoff";

// One tap on what was just copied in another app.
//
// A website cannot read the clipboard on its own, and should not: a read made
// without a tap could pick up a password. This reads it inside the person's own
// tap, which is the one moment every browser allows, and puts it in the box.
//
// It is the door that works from WhatsApp, Messenger, Instagram, Telegram,
// Facebook, Messages and every mail app, on every platform, with no store build
// and nothing to install: long-press the message there, Copy, come back, Paste.
export default function PasteMessageButton({ onPaste, disabled, className }) {
  const { lang } = useLanguage();
  const { toast } = useToast();

  const read = async () => {
    const title = lang === "it" ? "Negli appunti non c'è testo"
      : lang === "es" ? "No hay texto en el portapapeles"
        : "There is no text to paste";
    const description = lang === "it"
      ? "Tieni premuto il messaggio nell'altra app, tocca Copia e riprova."
      : lang === "es"
        ? "Mantén pulsado el mensaje en la otra app, toca Copiar y reintenta."
        : "Long-press the message in the other app, tap Copy, then try again.";
    // The live read first, so a message copied a second ago is the one that
    // lands. The phone's own shell is the fallback: it read the board when the
    // app came to the front, and a web view is allowed to refuse the read
    // outright — that hand-off is the copy that still arrives when the browser
    // says no. Until now nothing on the page took it, so the shell's work was
    // dropped and a refused read was a dead end.
    const live = await readCopiedText();
    const text = live && live.trim() ? live : takeClipboardText();
    if (text && text.trim()) {
      onPaste(text.slice(0, 20000));
      return;
    }
    // An iPhone may refuse the read every time. Rather than only saying nothing
    // was found, open the field: the keyboard brings the phone's own Paste menu
    // with it, which is the route the system always allows.
    if (isIOSDevice() && focusMessageBox()) {
      const iosNote = lang === "it"
        ? "La tastiera è aperta: tieni premuto il riquadro e tocca Incolla."
        : lang === "es"
          ? "El teclado está abierto: mantén pulsado el cuadro y toca Pegar."
          : "The keyboard is up: touch and hold the box, then tap Paste.";
      toast({ title: iosNote });
      return;
    }
    toast({ title, description });
  };

  return (
    <button type="button" onClick={read} disabled={disabled} className={className}>
      <ClipboardPaste className="h-4 w-4" />
      {lang === "it" ? "Incolla" : lang === "es" ? "Pegar" : "Paste"}
    </button>
  );
}