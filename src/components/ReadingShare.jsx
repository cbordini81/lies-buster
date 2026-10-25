import React, { useRef, useState } from "react";
import { Instagram, Facebook, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import ReadingShareCard from "@/components/sharing/ReadingShareCard";
import ShareCardDialog from "@/components/sharing/ShareCardDialog";
import useShareCard from "@/components/sharing/useShareCard";

export default function ReadingShare({ title, text, theme = "astro" }) {
  const { lang } = useLanguage();
  const cardRef = useRef(null);
  const [platform, setPlatform] = useState(null);
  const { image, error, building, retry } = useShareCard(cardRef, "lies-buster-reading.png", true, 0);
  const pending = building && !image;
  return (
    <>
      <div className="flex justify-center items-center gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => setPlatform("Instagram")} aria-label={lang === "it" ? "Condividi su Instagram" : "Share on Instagram"} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900 h-8 px-3 text-xs gap-1.5">
          {pending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Instagram className="w-3.5 h-3.5" />}{lang === "it" ? "Condividi" : "Share"}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => setPlatform("Facebook")} aria-label={lang === "it" ? "Condividi su Facebook" : "Share on Facebook"} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900 h-8 px-3 text-xs gap-1.5">
          {pending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Facebook className="w-3.5 h-3.5" />}{lang === "it" ? "Condividi" : "Share"}
        </Button>
      </div>
      <ShareCardDialog
        platform={platform}
        onClose={() => setPlatform(null)}
        image={image}
        error={error}
        building={building}
        retry={retry}
        // The words on the card, so a reader who has to post by hand has them ready to paste.
        caption={[title, text].filter(Boolean).join("\n\n")}
      />
      <div style={{ position: "fixed", left: "-99999px", top: 0 }} aria-hidden="true"><ReadingShareCard ref={cardRef} title={title} text={text} theme={theme} /></div>
    </>
  );
}