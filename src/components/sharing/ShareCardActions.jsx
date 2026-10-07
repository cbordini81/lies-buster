import React, { useState } from "react";
import { Download, ExternalLink, Loader2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { canShareImage, shareImageCard } from "@/lib/buildShareImage";

export default function ShareCardActions({ image, platform }) {
  const { lang } = useLanguage();
  const it = lang === "it";
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const share = async () => {
    setBusy(true);
    setStatus("");
    try {
      // No image generation/await before this call: preserve the tap's permission.
      await shareImageCard(image.file);
      setStatus(it ? "Immagine inviata all'app scelta. Completa il post lì." : "Image sent to your chosen app. Finish your post there.");
    } catch (error) {
      setStatus(error.name === "AbortError"
        ? (it ? "Condivisione annullata. Puoi riprovare o salvare l'immagine." : "Sharing cancelled. You can try again or save the image.")
        : (it ? `Il browser non ha condiviso l'immagine (${error.message}). Salvala e caricala su ${platform}.` : `Your browser couldn't share the image (${error.message}). Save it and upload it to ${platform}.`));
    } finally { setBusy(false); }
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {canShareImage(image.file) && <Button type="button" size="sm" onClick={share} disabled={busy}>
          {busy ? <Loader2 className="animate-spin" /> : <Share2 />}{it ? "Condividi immagine" : "Share image"}
        </Button>}
        <Button asChild size="sm" variant="outline"><a href={image.url} download={image.file.name}><Download />{it ? "Salva immagine" : "Save image"}</a></Button>
        {platform && <Button asChild size="sm" variant="outline"><a href={`https://www.${platform.toLowerCase()}.com/`} target="_blank" rel="noopener noreferrer"><ExternalLink />{it ? "Apri" : "Open"} {platform}</a></Button>}
      </div>
      {status && <p role="status" className="text-sm text-muted-foreground">{status}</p>}
    </div>
  );
}