import React, { useState, useEffect, useRef } from "react";
import localize from "@/lib/i18n/localize";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { selectQuotes } from "@/lib/inspirationQuotes";
import { RefreshCw } from "lucide-react";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

export default function InspirationFeed({ text, result }) {
  const { lang } = useLanguage();
  const [quotes, setQuotes] = useState([]);
  const [nonce, setNonce] = useState(0);
  const reqId = useRef(0);

  // The seed is passed in, never read from state: setNonce has not applied yet
  // when Refresh calls this, so reading `nonce` re-picked the same four quotes
  // and the button looked dead.
  const pickQuotes = (seed = nonce) => {
    if (!text || text.trim().length < 12) return;
    const id = ++reqId.current;
    const picked = selectQuotes(text + "::" + seed, 4);
    if (id !== reqId.current) return;
    setQuotes(picked);
  };

  useEffect(() => {
    pickQuotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  if (!text || text.trim().length < 12) return null;

  return localize(
    <div className="mt-8">
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => { const next = nonce + 1; setNonce(next); pickQuotes(next); }}
          className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {lang === "it" ? "Rinnova" : lang === "es" ? "Renovar" : "Refresh"}
        </button>
      </div>

      <p className="text-xs text-slate-400 mb-4 italic" style={{ fontFamily: SERIF }}>
        {lang === "it"
          ? "Parole scelte per rispondere al cuore del messaggio che hai portato alla luce."
          : lang === "es"
            ? "Palabras elegidas para responder al corazón del mensaje que has sacado a la luz."
            : "Words chosen to answer the heart of the message you brought to light."}
      </p>

      {quotes.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-3">
          {quotes.map((q, i) => (
            <div
              key={i}
              className="relative p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow"
            >
              <span
                className="absolute top-3 left-3 text-3xl leading-none text-slate-200 select-none"
                style={{ fontFamily: SERIF }}
              >
                &ldquo;
              </span>
              <p
                className="relative pl-6 text-[15px] leading-relaxed text-slate-700"
                style={{ fontFamily: SERIF }}
              >
                {q.text}
              </p>
              <p className="mt-3 text-[10px] uppercase tracking-wider text-slate-400 pl-6">
                {q.author} — {q.theme}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}