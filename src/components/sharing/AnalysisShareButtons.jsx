import React, { useRef, useState, useEffect } from "react";
import { Facebook, Instagram, Loader2, MessageCircle, Share2, Twitter } from "lucide-react";
import { Button } from "@/components/ui/button";
import TikTokGlyph from "@/components/sharing/TikTokGlyph";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import AnalysisShareCard from "@/components/AnalysisShareCard";
import AnalysisSquareCard from "@/components/AnalysisSquareCard";
import ShareCardDialog from "@/components/sharing/ShareCardDialog";
import useShareCard from "@/components/sharing/useShareCard";
import { fetchWhyVerdict } from "@/lib/expertOpinion";

// One card, one image build shared by both platform buttons — avoids rendering
// two heavy offscreen dial SVGs and running two captures on mobile.
// The expert opinion arrives as a prop (one LLM request per analysis, owned by
// the results screen); "why this verdict" is composed locally, no request.
export default function AnalysisShareButtons({ result, subjectName, expert }) {
  const { lang } = useLanguage();
  const [platform, setPlatform] = useState(null);
  // The share image is only built once the user actually asks to share.
  const [shareRequested, setShareRequested] = useState(false);
  const [why, setWhy] = useState(null);
  const [buildKey, setBuildKey] = useState(0);
  const cardRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    setWhy(null);
    fetchWhyVerdict(result, lang)
      .then((d) => { if (!cancelled && d) setWhy(d); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [result, lang]);

  // Re-capture the card once the live opinion and the local verdict are on it.
  const settled = !expert?.loading && !!why;
  useEffect(() => { if (settled) setBuildKey((k) => k + 1); }, [settled]);

  // The capture is heavy: html2canvas rasterises the whole 1080px card, and it
  // used to run eagerly twice per result (on mount, then again when the live
  // opinion landed), saturating the main thread at the exact moment the results
  // and the rune-bunny companion appear — which made the overlay feel frozen.
  // Instagram's feed is square and crops anything taller, so that one platform is
  // handed the square card. The shape is part of the capture key, so choosing a
  // different platform rebuilds the picture in the shape that platform wants.
  const square = platform === "Instagram";
  const { image, error, building, retry } = useShareCard(
    cardRef,
    square ? "lies-buster-instagram.png" : "lies-buster-result.png",
    shareRequested,
    buildKey + (square ? 1000 : 0)
  );
  const pending = building && !image;
  const label = lang === "it" ? "Condividi" : lang === "es" ? "Compartir" : "Share";
  const shareOn = lang === "it" ? "Condividi su" : lang === "es" ? "Compartir en" : "Share on";
  // These two sit on the dark analyze surface: a pale pill with mid-grey type
  // vanished into it.
  const shareButtonClass = "rounded-full border-neutral-700 bg-transparent text-neutral-300 hover:bg-neutral-800 hover:text-white h-8 px-3 text-xs gap-1.5";

  // X and WhatsApp take the scores as text with a link, so the line is built
  // from the result itself and opens in a new tab — no image needed. Facebook
  // stays on the card dialog above, because a post there is a picture. Only
  // these three do what the label says: Instagram cannot be posted to from a
  // website at all, so it had no place among share buttons.
  const truth = result?.truth_score ?? 0;
  const deceit = result?.deceit_score ?? 0;
  const scoreLine =
    lang === "it"
      ? `Lies Buster ha analizzato questo messaggio: ${truth}% veritiero, ${deceit}% ingannevole.`
      : lang === "es"
      ? `Lies Buster analizó este mensaje: ${truth}% veraz, ${deceit}% engañoso.`
      : `Lies Buster analyzed this message: ${truth}% truthful, ${deceit}% deceptive.`;
  const siteUrl = "https://liesbuster.com/";
  // The words that travel with the picture. Instagram and TikTok take the
  // caption from here, and the save step copies it to the clipboard so it can be
  // pasted into the post without retyping a score.
  const caption =
    lang === "it"
      ? `${scoreLine}\n\nLeggi qualsiasi messaggio in pochi secondi: ${siteUrl}\n#LiesBuster #Bugie #Gaslighting #Narcisista #AnalisiDelTesto`
      : lang === "es"
      ? `${scoreLine}\n\nLee cualquier mensaje en segundos: ${siteUrl}\n#LiesBuster #Mentiras #Gaslighting #Narcisista #AnalisisDeTexto`
      : `${scoreLine}\n\nRead any message in seconds: ${siteUrl}\n#LiesBuster #Deception #Gaslighting #Narcissist #TextAnalysis`;
  // Instagram and TikTok are the two places a verdict actually travels, and
  // neither can be posted to from a web page: each button opens the panel that
  // hands the card to the phone's own share menu, or — where that menu is out of
  // reach — walks the reader through saving it and finishing the post in the app.
  const postButtonClass =
    "rounded-full border-gold/50 bg-gold/10 text-gold-light hover:bg-gold/20 hover:text-gold-light h-8 px-3 text-xs font-semibold gap-1.5";
  const openPlatform = (name) => {
    setShareRequested(true);
    setPlatform(name);
  };
  const openShare = (url) => window.open(url, "_blank", "noopener,noreferrer");
  // Inside the iPhone app a web view ignores window.open, so these buttons had
  // nowhere to go. The app supplies the phone's own share sheet; when it is
  // there, one button opens it with the same line.
  const nativeShare = typeof window !== "undefined" ? window.LiesBusterShare : null;

  return (
    <>
      <div className="flex flex-wrap justify-end items-center gap-2 -mt-1 mb-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => openPlatform("Instagram")}
          aria-label={`${shareOn} Instagram`}
          className={postButtonClass}
        >
          {pending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Instagram className="w-3.5 h-3.5" />}
          Instagram
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => openPlatform("TikTok")}
          aria-label={`${shareOn} TikTok`}
          className={postButtonClass}
        >
          {pending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <TikTokGlyph className="w-3.5 h-3.5" />}
          TikTok
        </Button>
        {nativeShare && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => nativeShare.text(`${scoreLine} ${siteUrl}`)}
            aria-label={label}
            className={shareButtonClass}
          >
            <Share2 className="w-3.5 h-3.5" />{label}
          </Button>
        )}
        <Button type="button" variant="outline" size="sm" onClick={() => { setShareRequested(true); setPlatform("Facebook"); }} aria-label={`${shareOn} Facebook`} className={shareButtonClass}>
          {pending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Facebook className="w-3.5 h-3.5" />}{label}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => openShare(`https://twitter.com/intent/tweet?text=${encodeURIComponent(scoreLine)}&url=${encodeURIComponent(siteUrl)}`)}
          aria-label={`${shareOn} X`}
          className={shareButtonClass}
        >
          <Twitter className="w-3.5 h-3.5" />{label}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => openShare(`https://wa.me/?text=${encodeURIComponent(`${scoreLine} ${siteUrl}`)}`)}
          aria-label={`${shareOn} WhatsApp`}
          className={shareButtonClass}
        >
          <MessageCircle className="w-3.5 h-3.5" />{label}
        </Button>
      </div>
      <ShareCardDialog platform={platform} onClose={() => setPlatform(null)} image={image} error={error} building={building} retry={retry} caption={caption} />
      <div style={{ position: "fixed", left: "-99999px", top: 0, pointerEvents: "none" }} aria-hidden="true">
        {square ? (
          <AnalysisSquareCard ref={cardRef} result={result} />
        ) : (
          <AnalysisShareCard ref={cardRef} result={result} subjectName={subjectName} expert={expert?.opinion || ""} why={why} />
        )}
      </div>
    </>
  );
}