import React, { useRef, useState, useEffect } from "react";
import { Facebook, Instagram, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import AnalysisShareCard from "@/components/AnalysisShareCard";
import ShareCardDialog from "@/components/sharing/ShareCardDialog";
import useShareCard from "@/components/sharing/useShareCard";
import { buildFallbackOpinion, fetchExpertOpinion, fetchWhyVerdict } from "@/lib/expertOpinion";

export default function AnalysisSocialShare({ result, platform, subjectName }) {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [expert, setExpert] = useState(() => buildFallbackOpinion(result?.parameters, subjectName, lang));
  const [why, setWhy] = useState(null);
  const [buildKey, setBuildKey] = useState(0);
  const cardRef = useRef(null);
  const Icon = platform === "Facebook" ? Facebook : Instagram;

  // Start from the instant fallback opinion, then upgrade once with the real
  // expert opinion + why-verdict (cached, shared with the page components).
  // A single rebuild after both arrive keeps html2canvas passes to two max.
  useEffect(() => {
    let cancelled = false;
    setExpert(buildFallbackOpinion(result?.parameters, subjectName, lang));
    setWhy(null);
    const expertP = fetchExpertOpinion(result, subjectName, lang)
      .then((t) => { if (!cancelled && t) setExpert(t); })
      .catch(() => {});
    const whyP = fetchWhyVerdict(result, lang)
      .then((d) => { if (!cancelled && d) setWhy(d); })
      .catch(() => {});
    Promise.all([expertP, whyP]).then(() => { if (!cancelled) setBuildKey((k) => k + 1); });
    return () => { cancelled = true; };
  }, [result, subjectName, lang]);

  // Pre-build the image in the background while the user reads the results.
  const { image, error, building, retry } = useShareCard(cardRef, "lies-buster-result.png", true, buildKey);
  const pending = building && !image;

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)} aria-label={`${lang === "it" ? "Condividi su" : "Share on"} ${platform}`} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900 h-8 px-3 text-xs gap-1.5">
        {pending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Icon className="w-3.5 h-3.5" />}{lang === "it" ? "Condividi" : "Share"}
      </Button>
      <ShareCardDialog platform={open ? platform : null} onClose={() => setOpen(false)} image={image} error={error} building={building} retry={retry} />
      <div style={{ position: "fixed", left: "-99999px", top: 0 }} aria-hidden="true">
        <AnalysisShareCard ref={cardRef} result={result} subjectName={subjectName} expert={expert} why={why} />
      </div>
    </>
  );
}