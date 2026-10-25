import React, { useRef, useState } from "react";
import { Instagram, Facebook, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { canSendToShareSheet, shareImageCard } from "@/lib/buildShareImage";
import { shareCardToFacebook } from "@/lib/facebookShare";
import ReadingShareCard from "@/components/sharing/ReadingShareCard";
import ShareCardDialog from "@/components/sharing/ShareCardDialog";
import useShareCard from "@/components/sharing/useShareCard";

const BUTTON_CLASS = "rounded-full border-slate-200 text-slate-600 hover:text-slate-900 h-8 px-3 text-xs gap-1.5";

export default function ReadingShare({ title, text, theme = "astro" }) {
  const { lang } = useLanguage();
  const it = lang === "it";
  const cardRef = useRef(null);
  const [platform, setPlatform] = useState(null);
  // The card is built as soon as the reading is on screen, which is what lets a
  // phone whose share menu can take the picture do the whole thing in one tap.
  const { image, error, building, retry } = useShareCard(cardRef, "lies-buster-reading.png", true, 0);
  const pending = building && !image;

  const share = async (target) => {
    // One tap, straight to the phone's own share menu, with the picture already
    // attached — the only route Instagram and Facebook accept an image by.
    if (image && canSendToShareSheet(image.file)) {
      try {
        await shareImageCard(image.file);
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }
    // No menu to open here: Facebook still gets the card itself, as the picture
    // of a link, in the same single tap. Instagram has no such road, so it falls
    // through to the panel holding the steps that finish the post by hand.
    if (image && target === "Facebook") {
      try {
        await shareCardToFacebook(image.file, title);
        return;
      } catch {
        // Falls through to the panel, which offers saving the image instead.
      }
    }
    setPlatform(target);
  };

  return (
    <>
      <div className="flex justify-center items-center gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => share("Instagram")} aria-label={it ? "Condividi su Instagram" : "Share on Instagram"} className={BUTTON_CLASS}>
          {pending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Instagram className="w-3.5 h-3.5" />}Instagram
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => share("Facebook")} aria-label={it ? "Condividi su Facebook" : "Share on Facebook"} className={BUTTON_CLASS}>
          {pending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Facebook className="w-3.5 h-3.5" />}Facebook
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