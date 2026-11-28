import { Gauge } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// What the reading panel holds before the first analysis: the instrument at
// rest, so a desktop visitor sees where the verdict will land. Shown from the
// desktop breakpoint only — on a phone it would be an empty card above the tool.
export default function ResultPlaceholder({ className = "" }) {
  const { lang } = useLanguage();
  const title =
    lang === "it" ? "La tua lettura" : lang === "es" ? "Tu lectura" : "Your reading";
  const hint =
    lang === "it"
      ? "Incolla un messaggio e premi Analizza: il verdetto compare qui, con i punteggi e le parole che li hanno attivati."
      : lang === "es"
      ? "Pega un mensaje y pulsa Analizar: el veredicto aparece aquí, con las puntuaciones y las palabras que las activaron."
      : "Paste a message and press Analyze: the verdict appears here, with the scores and the wording that set them off.";
  const truth = lang === "it" ? "Verità" : lang === "es" ? "Verdad" : "Truth";
  const deceit = lang === "it" ? "Inganno" : lang === "es" ? "Engaño" : "Deceit";

  return (
    <div className={`rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 ${className}`}>
      <div className="flex items-center gap-2 text-neutral-400">
        <Gauge className="h-4 w-4" />
        <span className="text-[12px] font-semibold uppercase tracking-wide">{title}</span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">{truth}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-neutral-600">—</p>
        </div>
        <div className="rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">{deceit}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-neutral-600">—</p>
        </div>
      </div>

      <p className="mt-4 text-[13px] leading-relaxed text-neutral-500">{hint}</p>
    </div>
  );
}