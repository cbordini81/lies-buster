import React, { useEffect } from "react";
import { Clipboard } from "lucide-react";
import { Button } from "@/components/ui/button";

// Offered once per app session: the box fills itself the first time the
// analyser opens, and never again, so a message someone is typing is never
// overwritten by a later clipboard.
let autoOffered = false;

// The shortest way in on every phone and every browser, with nothing installed
// and nothing set up: copy the message where it was written, open the app, and
// this puts it in the box in one tap.
//
// Reading the clipboard needs the person's own tap, which is exactly what this
// button is. When a browser refuses the read anyway, the box is focused instead
// so the phone's own Paste is one long-press away — the tap is never wasted.
export default function PasteButton({ onPaste, lang, disabled }) {
  // Copy a message anywhere, open the app: the box is already filled when the
  // phone lets the page read the clipboard without a tap (the store app can).
  // When it refuses — Safari on the web always does — nothing is lost: this is
  // silent, and the button below is the tap the phone insists on.
  useEffect(() => {
    if (autoOffered) return;
    autoOffered = true;
    (async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text && text.trim().length >= 20 && text.includes(" ")) onPaste(text);
      } catch (e) {
        // Needs a tap: the button is the way in.
      }
    })();
  }, []);

  const paste = async () => {
    let text = "";
    try {
      text = await navigator.clipboard.readText();
    } catch (e) {
      text = "";
    }
    if (text && text.trim()) {
      onPaste(text);
      return;
    }
    document.getElementById("message-text")?.focus();
  };

  const label = lang === "it" ? "Incolla il messaggio" : lang === "es" ? "Pegar el mensaje" : "Paste message";

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={paste}
      disabled={disabled}
      className="h-10 shrink-0 rounded-full border-gold/50 px-4 text-[13px] font-semibold text-gold hover:border-gold hover:bg-neutral-900 hover:text-gold-light"
    >
      <Clipboard className="w-4 h-4 mr-1.5" /> {label}
    </Button>
  );
}