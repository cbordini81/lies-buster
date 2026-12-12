import React from "react";
import { Clipboard } from "lucide-react";
import { Button } from "@/components/ui/button";

// The shortest way in on every phone and every browser, with nothing installed
// and nothing set up: copy the message where it was written, open the app, and
// this puts it in the box in one tap.
//
// Reading the clipboard needs the person's own tap, which is exactly what this
// button is. When a browser refuses the read anyway, the box is focused instead
// so the phone's own Paste is one long-press away — the tap is never wasted.
export default function PasteButton({ onPaste, lang, disabled }) {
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