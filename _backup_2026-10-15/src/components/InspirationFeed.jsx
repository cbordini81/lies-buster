import React, { useState, useEffect, useRef } from "react";
import localize from "@/lib/i18n/localize";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { base44 } from "@/api/base44Client";
import { RefreshCw, Loader2 } from "lucide-react";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

export default function InspirationFeed({ text, result }) {
  const { lang } = useLanguage();
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const reqId = useRef(0);

  const fetchQuotes = async () => {
    if (!text || text.trim().length < 12) return;
    const id = ++reqId.current;
    setLoading(true);
    setError("");
    setQuotes([]);
    try {
      const res = await base44.functions.invoke("inspiration-feed", {
        text: text.slice(0, 1200),
        truth_score: result?.truth_score,
        deceit_score: result?.deceit_score,
        lang,
      });
      if (id !== reqId.current) return;
      const list = Array.isArray(res?.data?.quotes) ? res.data.quotes.filter((q) => q && q.text) : [];
      setQuotes(list.slice(0, 4));
    } catch (e) {
      if (id !== reqId.current) return;
      const status = e?.status || e?.response?.status;
      if (status === 401) {
        setError("auth");
      } else {
        setError(e?.message || "—");
      }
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
        <button
          onClick={fetchQuotes}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 disabled:opacity-40 transition"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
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

      {loading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
        </div>
      )}

      {!loading && error && (
        <p className="text-xs text-slate-400 italic text-center py-4">
          {error === "auth"
            ? (lang === "it"
                ? "Accedi per ricevere le tue citazioni ispirazionali."
                : lang === "es"
                  ? "Inicia sesión para recibir tus citas inspiradoras."
                  : "Sign in to receive your inspirational quotes.")
            : (lang === "it"
                ? "Le stelle tacciono per ora — riprova tra un istante."
                : lang === "es"
                  ? "Las estrellas guardan silencio por ahora — inténtalo de nuevo en un momento."
                  : "The stars are quiet for now — try again in a moment.")}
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