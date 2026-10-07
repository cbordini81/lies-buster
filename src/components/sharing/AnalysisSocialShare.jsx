import React, { useRef, useState } from "react";
import { Facebook, Instagram, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import AnalysisShareCard from "@/components/AnalysisShareCard";
import ShareCardDialog from "@/components/sharing/ShareCardDialog";
import { fetchExpertOpinion, fetchWhyVerdict, buildFallbackOpinion } from "@/lib/expertOpinion";

export default function AnalysisSocialShare({ result, platform, subjectName }) {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [expertText, setExpertText] = useState(null);
  const [whyData, setWhyData] = useState(null);
  const cardRef = useRef(null);
  const Icon = platform === "Facebook" ? Facebook : Instagram;

  const handleShare = async () => {
    if (preparing) return;
    setPreparing(true);
    try {
      const [opinion, why] = await Promise.all([
        expertText != null
          ? Promise.resolve(expertText)
          : fetchExpertOpinion(result, subjectName, lang).catch(() => buildFallbackOpinion(result.parameters, subjectName, lang)),
        whyData != null ? Promise.resolve(whyData) : fetchWhyVerdict(result, lang),
      ]);
      setExpertText(opinion);
      setWhyData(why);
      setOpen(true);
    } finally {
      setPreparing(false);
    }
  };

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={handleShare} disabled={preparing} aria-label={`${lang === "it" ? "Condividi su" : "Share on"} ${platform}`} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900 h-8 px-3 text-xs gap-1.5">
        {preparing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Icon className="w-3.5 h-3.5" />}
        {preparing ? (lang === "it" ? "Preparo…" : "Preparing…") : (lang === "it" ? "Condividi" : "Share")}
      </Button>
      <ShareCardDialog platform={open ? platform : null} onClose={() => setOpen(false)} cardRef={cardRef} filename="lies-buster-result.png" />
      <div style={{ position: "fixed", left: "-99999px", top: 0 }} aria-hidden="true">
        <AnalysisShareCard ref={cardRef} result={result} expertOpinion={expertText} whyVerdict={whyData} />
      </div>
    </>
  );
}