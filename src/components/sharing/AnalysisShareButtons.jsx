import React, { useRef, useState, useEffect } from "react";
import { Facebook, Instagram, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import AnalysisShareCard from "@/components/AnalysisShareCard";
import ShareCardDialog from "@/components/sharing/ShareCardDialog";
import useShareCard from "@/components/sharing/useShareCard";
import { buildFallbackOpinion, fetchExpertOpinion, fetchWhyVerdict } from "@/lib/expertOpinion";

// One card, one image build shared by both platform buttons — avoids rendering
// two heavy offscreen dial SVGs and running two captures on mobile.
export default function AnalysisShareButtons({ result, subjectName }) {
  const { lang } = useLanguage();
  const [platform, setPlatform] = useState(null);
  // The share image is only built once the user actually asks to share.
  const [shareRequested, setShareRequested] = useState(false);
  const [expert, setExpert] = useState(() => buildFallbackOpinion(result?.parameters, subjectName, lang));
  const [why, setWhy] = useState(null);
  const [buildKey, setBuildKey] = useState(0);
  const cardRef = useRef(null);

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

  // The capture is heavy: html2canvas rasterises the whole 1080px card, and it
  // used to run eagerly twice per result (on mount, then again when the live
  // opinion landed), saturating the main thread at the exact moment the results
  // and the rune-bunny companion appear — which made the overlay feel frozen.
  const { image, error, building, retry } = useShareCard(cardRef, "lies-buster-result.png", shareRequested, buildKey);
  const pending = building && !image;
  const label = lang === "it" ? "Condividi" : "Share";

  return (
    <>
      <div className="flex justify-end items-center gap-2 -mt-1 mb-1">
        <Button type="button" variant="outline" size="sm" onClick={() => { setShareRequested(true); setPlatform("Instagram"); }} aria-label={`${lang === "it" ? "Condividi su" : "Share on"} Instagram`} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900 h-8 px-3 text-xs gap-1.5">
          {pending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Instagram className="w-3.5 h-3.5" />}{label}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => { setShareRequested(true); setPlatform("Facebook"); }} aria-label={`${lang === "it" ? "Condividi su" : "Share on"} Facebook`} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900 h-8 px-3 text-xs gap-1.5">
          {pending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Facebook className="w-3.5 h-3.5" />}{label}
        </Button>
      </div>
      <ShareCardDialog platform={platform} onClose={() => setPlatform(null)} image={image} error={error} building={building} retry={retry} />
      <div style={{ position: "fixed", left: "-99999px", top: 0, pointerEvents: "none" }} aria-hidden="true">
        <AnalysisShareCard ref={cardRef} result={result} subjectName={subjectName} expert={expert} why={why} />
      </div>
    </>
  );
}