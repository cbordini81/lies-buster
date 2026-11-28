import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { playClickSound } from "@/lib/clickSound";

// The way to the tour, one thumb below the analyser: the whole row is the link,
// so it is the second thing a visitor can act on after Analyze.
export default function TourLink({ className = "" }) {
  const { lang } = useLanguage();
  const eyebrow = lang === "it" ? "Chi siamo" : lang === "es" ? "Quiénes somos" : "About us";
  const title =
    lang === "it" ? "Tutto quello che Lies Buster fa"
      : lang === "es" ? "Todo lo que hace Lies Buster"
        : "Everything Lies Buster does";
  const sub =
    lang === "it" ? "Scopri ogni funzione"
      : lang === "es" ? "Ver cada función"
        : "See every feature";

  return (
    <Link
      to="/features"
      onClick={() => playClickSound()}
      className={`group flex items-center justify-between gap-3 rounded-2xl border border-red-500/50 bg-gradient-to-r from-red-950/40 to-neutral-900 px-4 py-3.5 transition-colors hover:border-red-500/80 hover:from-red-950/60 active:scale-[0.99] ${className}`}
    >
      <span className="min-w-0">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-300">{eyebrow}</span>
        <span className="mt-0.5 block text-lg font-semibold tracking-tight text-white">{title}</span>
        <span className="block text-[13px] text-neutral-400">{sub}</span>
      </span>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-600 text-white shadow-lg shadow-red-900/40 transition-transform group-hover:translate-x-1">
        <ArrowRight className="h-5 w-5" />
      </span>
    </Link>
  );
}