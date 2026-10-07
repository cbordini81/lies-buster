import React, { useRef, useState } from "react";
import { Facebook, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import AnalysisShareCard from "@/components/AnalysisShareCard";
import ShareCardDialog from "@/components/sharing/ShareCardDialog";

export default function AnalysisSocialShare({ result, platform }) {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const cardRef = useRef(null);
  const Icon = platform === "Facebook" ? Facebook : Instagram;
  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)} aria-label={`${lang === "it" ? "Condividi su" : "Share on"} ${platform}`} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900 h-8 px-3 text-xs gap-1.5">
        <Icon className="w-3.5 h-3.5" />{lang === "it" ? "Condividi" : "Share"}
      </Button>
      <ShareCardDialog platform={open ? platform : null} onClose={() => setOpen(false)} cardRef={cardRef} filename="lies-buster-result.png" />
      <div style={{ position: "fixed", left: "-99999px", top: 0 }} aria-hidden="true"><AnalysisShareCard ref={cardRef} result={result} /></div>
    </>
  );
}