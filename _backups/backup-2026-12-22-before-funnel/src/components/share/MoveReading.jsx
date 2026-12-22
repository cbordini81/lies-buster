import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { moveQuestion, moveTitle, pickMove } from "@/lib/moveQuestions";

// The part of a reading nobody has ever been given: not a score, not a list of
// markers — the move the message is running, named in plain words, the exact
// words that give it away, and the one question it cannot answer.
//
// It costs nothing and waits for nothing: the engine already decided all of it
// when the reading was made, and the move's sentence comes back with the
// reading. So a share answers in the time the screen takes to paint.

const LABEL = {
  en: { move: "The move", ask: "Ask this next", copy: "Copy the question", copied: "Copied" },
  it: { move: "La mossa", ask: "Chiedi questo", copy: "Copia la domanda", copied: "Copiata" },
  es: { move: "La jugada", ask: "Pregunta esto", copy: "Copiar la pregunta", copied: "Copiada" },
};

export default function MoveReading({ result }) {
  const { lang } = useLanguage();
  const t = LABEL[lang] || LABEL.en;
  const [copied, setCopied] = useState(false);

  const move = pickMove(result?.parameters);
  if (!move) return null;

  const title = moveTitle(move, lang);
  const question = moveQuestion(move, lang);
  const evidence = (move.matches || []).filter(Boolean).slice(0, 4);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(question);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch (e) {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gold/40 bg-gradient-to-b from-gold/10 to-transparent p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold/80">{t.move}</p>
      <h2 className="mt-2 font-heading text-[19px] font-semibold leading-snug text-foreground">{title}</h2>
      {move.detail && (
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{move.detail}</p>
      )}
      {evidence.length > 0 && (
        <p className="mt-3 text-[13px] leading-snug">
          {evidence.map((word) => (
            <span
              key={word}
              className="mr-1.5 inline-block rounded bg-gold/25 px-1.5 py-0.5 font-medium text-gold-light"
            >
              {word}
            </span>
          ))}
        </p>
      )}

      {question && (
        <div className="mt-4 border-t border-gold/25 pt-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold/80">{t.ask}</p>
          <p className="mt-2 text-[15px] font-medium leading-snug text-foreground">“{question}”</p>
          <button
            type="button"
            onClick={copy}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-gold/40 px-3 py-1.5 text-[12px] font-medium text-gold-light active:scale-95"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? t.copied : t.copy}
          </button>
        </div>
      )}
    </div>
  );
}