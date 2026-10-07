import React, { useRef, useState, useEffect } from "react";
import { Facebook, Instagram, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import AnalysisShareCard from "@/components/AnalysisShareCard";
import ShareCardDialog from "@/components/sharing/ShareCardDialog";
import { buildFallbackOpinion, fetchExpertOpinion, fetchWhyVerdict } from "@/lib/expertOpinion";

export default function AnalysisSocialShare({ result, platform, subjectName }) {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [expert, setExpert] = useState("");
  const [why, setWhy] = useState(null);
  const cardRef = useRef(null);
  const Icon = platform === "Facebook" ? Facebook : Instagram;

  // Pre-fetch the full expert opinion + why-verdict so the share card carries
  // the complete verdict, not a truncated snapshot.
  useEffect(() => {
    let cancelled = false;
    setReady(false);
    const fallback = buildFallbackOpinion(result?.parameters, subjectName, lang);
    setExpert(fallback);
    Promise.all([
      fetchExpertOpinion(result, subjectName, lang).then((t) => !cancelled && setExpert(t || fallback)),
      fetchWhyVerdict(result, lang).then((d) => !cancelled && setWhy(d)),
    ]).then(() => { if (!cancelled) setReady(true); })
      .catch(() => { if (!cancelled) setReady(true); });
    return () => { cancelled = true; };
  }, [result, subjectName, lang]);

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)} disabled={!ready} aria-label={`${lang === "it" ? "Condividi su" : "Share on"} ${platform}`} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900 h-8 px-3 text-xs gap-1.5">
        {!ready ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Icon className="w-3.5 h-3.5" />}{lang === "it" ? "Condividi" : "Share"}
      </Button>
      <ShareCardDialog platform={open ? platform : null} onClose={() => setOpen(false)} cardRef={cardRef} filename="lies-buster-result.png" ready={ready} />
      <div style={{ position: "fixed", left: "-99999px", top: 0 }} aria-hidden="true">
        <AnalysisShareCard ref={cardRef} result={result} subjectName={subjectName} expert={expert} why={why} />
      </div>
    </>
  );
}