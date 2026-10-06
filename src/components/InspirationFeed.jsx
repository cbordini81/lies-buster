import React, { useState, useEffect, useRef } from "react";
import localize from "@/lib/i18n/localize";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { base44 } from "@/api/base44Client";
import { Quote, RefreshCw, Loader2 } from "lucide-react";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

export default function InspirationFeed({ text, result }) {
  const { lang } = useLanguage();
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const reqId = useRef(0);

  const verdict = result
    ? lang === "it"
      ? `Punteggio verità ${result.truth_score}/100, inganno ${result.deceit_score}/100.`
      : `Truth score ${result.truth_score}/100, deceit ${result.deceit_score}/100.`
    : "";

  const fetchQuotes = async () => {
    if (!text || text.trim().length < 12) return;
    const id = ++reqId.current;
    setLoading(true);
    setError("");
    setQuotes([]);
    try {
      const prompt =
        lang === "it"
          ? `Sei una guida saggia e compassionevole, e scrivi con l'anima dei grandi cantautori. Lasciati ispirare dallo spirito lirico di artisti come U2, Queen, blink-182, Good Charlotte, INXS, Tiziano Ferro, Vasco Rossi, John Lennon, Amy Winehouse e Nirvana: la loro capacità di trasformare dolore in inno, dubbio in coraggio, solitudine in appartenenza. Leggi questo messaggio scritto all'utente e genera 4 brevi citazioni ispirazionali originali che rispondono al tono emotivo e ai temi del messaggio, con quella stessa voce cruda, poetica e diretta. Ogni citazione deve offrire conforto, chiarezza o forza interiore, in massimo 18 parole. Restituisci anche un tema di 2-4 parole per ciascuna.\n\nMessaggio:\n"""\n${text.slice(0, 1200)}\n"""\n\n${verdict}`
          : `You are a wise, compassionate guide, and you write with the soul of the great songwriters. Draw inspiration from the lyrical spirit of artists like U2, Queen, blink-182, Good Charlotte, INXS, Tiziano Ferro, Vasco Rossi, John Lennon, Amy Winehouse, and Nirvana: their gift for turning pain into anthem, doubt into courage, loneliness into belonging. Read this message written to the user and generate 4 short original inspirational quotes that respond to the emotional tone and themes of the message, in that same raw, poetic, direct voice. Each quote should offer comfort, clarity, or inner strength, in 18 words or fewer. Also return a 2-4 word theme for each.\n\nMessage:\n"""\n${text.slice(0, 1200)}\n"""\n\n${verdict}`;
      const res = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            quotes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  text: { type: "string" },
                  theme: { type: "string" },
                },
                required: ["text", "theme"],
              },
            },
          },
          required: ["quotes"],
        },
      });
      if (id !== reqId.current) return;
      const list = Array.isArray(res?.quotes) ? res.quotes.filter((q) => q && q.text) : [];
      setQuotes(list.slice(0, 4));
    } catch (e) {
      if (id !== reqId.current) return;
      setError(e?.message || "—");
    }
    if (id === reqId.current) setLoading(false);
  };

  useEffect(() => {
    fetchQuotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  if (!text || text.trim().length < 12) return null;

  return localize(
    <div className="mt-8">
      <div className="flex items-center justify-between mb-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Quote className="w-4 h-4 text-slate-400" />
          {lang === "it" ? "Feed ispirazionale" : "Inspiration Feed"}
        </h3>
        <button
          onClick={fetchQuotes}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 disabled:opacity-40 transition"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
          {lang === "it" ? "Rinnova" : "Refresh"}
        </button>
      </div>

      <p className="text-xs text-slate-400 mb-4 italic" style={{ fontFamily: SERIF }}>
        {lang === "it"
          ? "Parole scelte per rispondere al cuore del messaggio che hai portato alla luce."
          : "Words chosen to answer the heart of the message you brought to light."}
      </p>

      {loading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
        </div>
      )}

      {!loading && error && (
        <p className="text-xs text-slate-400 italic text-center py-4">
          {lang === "it" ? "Le stelle tacciono per ora — riprova tra un istante." : "The stars are quiet for now — try again in a moment."}
        </p>
      )}

      {!loading && !error && quotes.length > 0 && (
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
                {q.theme}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}