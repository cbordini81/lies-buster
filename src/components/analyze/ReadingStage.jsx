import React from "react";
import { ShieldCheck } from "lucide-react";

// What is on screen while a reading is being made.
//
// This is the moment the whole app is sold on: a message was handed over from
// another app — the chip over a selection in WhatsApp, the share sheet — the app
// opened, and the reading is already running. Until now that moment was an empty
// column under the tool, which read as nothing happening at all. So the stage
// holds the message that is being read, in the app's own metal, and says what is
// being done with it. It carries no score and no progress bar: the engine answers
// in one go, so a filling bar would be a number invented on this screen.
const COPY = {
  en: {
    title: "Reading the message",
    note: "Weighed against the 25 markers. Most readings land in a few seconds.",
  },
  it: {
    title: "Lettura del messaggio",
    note: "Confrontato con i 25 indicatori. La maggior parte delle letture arriva in pochi secondi.",
  },
  es: {
    title: "Leyendo el mensaje",
    note: "Comparado con los 25 indicadores. La mayoría de las lecturas llega en unos segundos.",
  },
};

export default function ReadingStage({ text, lang }) {
  const copy = COPY[lang] || COPY.en;
  const full = (text || "").trim();
  const shown = full.slice(0, 240);

  return (
    <div className="mt-6 animate-in fade-in rounded-2xl border border-gold/30 bg-neutral-900 p-5 shadow-xl shadow-black/30 ring-1 ring-white/5">
      <p className="flex items-center gap-2 text-[13px] font-semibold tracking-wide text-gold-light">
        <ShieldCheck className="h-4 w-4 animate-pulse" />
        {copy.title}
      </p>

      {shown && (
        <p className="mt-2.5 border-l-2 border-gold/40 pl-3 font-quote text-[15px] italic leading-relaxed text-neutral-300">
          “{shown}{full.length > shown.length ? "…" : ""}”
        </p>
      )}

      {/* The 25 markers, as themselves: a row of marks, breathing, not a bar
          pretending to know how far along the engine is. */}
      <div className="mt-4 flex gap-1 animate-pulse" aria-hidden="true">
        {Array.from({ length: 25 }).map((_, i) => (
          <span key={i} className="h-1 flex-1 rounded-full bg-gold/70" />
        ))}
      </div>

      <p className="mt-3 text-[12px] leading-relaxed text-neutral-500">{copy.note}</p>
    </div>
  );
}