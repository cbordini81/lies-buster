import React, { useState } from "react";
import { Download, ExternalLink, Loader2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { canOpenShareSheet, shareImageCard } from "@/lib/buildShareImage";

// Instagram and Facebook have no web address that accepts a picture, so a button
// that merely "opens" them can never carry the image — which is why the old one
// led nowhere. The phone's own share menu is the one place both apps do accept a
// picture, so that is offered first; and where the menu cannot open (a desktop
// browser, or the app running inside a frame) the image is saved and the words
// copied, so the post can still be finished by hand instead of dead-ending.
export default function ShareCardActions({ image, platform, caption }) {
  const { lang } = useLanguage();
  const it = lang === "it";
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const sheet = canOpenShareSheet();

  const saveImage = () => {
    const link = document.createElement("a");
    link.href = image.url;
    link.download = image.file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // The last resort that always completes: the picture on the device, the words
  // on the clipboard.
  const saveAndCopy = async (note) => {
    setBusy(true);
    setStatus("");
    saveImage();
    let copied = false;
    if (caption) {
      try {
        await navigator.clipboard.writeText(caption);
        copied = true;
      } catch {
        copied = false;
      }
    }
    const where = platform || (it ? "L'app" : "The app");
    setStatus(
      it
        ? `${note} ${where}: avvia un nuovo post, allega l'immagine salvata${copied ? " e incolla le parole, già negli appunti." : "."}`
        : `${note} ${where}: start a new post, attach the saved image${copied ? ", then paste the words, which are already on your clipboard." : "."}`
    );
    setBusy(false);
  };

  const handOver = async () => {
    setBusy(true);
    setStatus("");
    try {
      // No image generation/await before this call: preserve the tap's permission.
      await shareImageCard(image.file);
      setStatus(it ? "Immagine inviata all'app scelta. Completa il post lì." : "Image sent to the app you chose. Finish your post there.");
    } catch (error) {
      if (error?.name === "AbortError") {
        setStatus(it ? "Condivisione annullata. Puoi riprovare o salvare l'immagine." : "Sharing cancelled. Try again, or save the image instead.");
      } else {
        await saveAndCopy(
          it
            ? "Qui il menu di condivisione non si apre, quindi l'immagine è stata salvata."
            : "The share menu cannot open here, so the image was saved."
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {sheet && (
          <Button type="button" size="sm" onClick={handOver} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <Share2 />}
            {it ? "Condividi l'immagine" : "Share the image"}
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          variant={sheet ? "outline" : "default"}
          onClick={() => saveAndCopy(it ? "Immagine salvata." : "Image saved.")}
          disabled={busy}
        >
          <Download />
          {caption
            ? (it ? "Salva e copia le parole" : "Save image & copy words")
            : (it ? "Salva l'immagine" : "Save the image")}
        </Button>
        {platform && (
          <Button asChild size="sm" variant="outline">
            <a href={`https://www.${platform.toLowerCase()}.com/`} target="_blank" rel="noopener noreferrer">
              <ExternalLink />
              {it ? "Apri" : "Open"} {platform}
            </a>
          </Button>
        )}
      </div>

      {!sheet && (
        <p className="text-xs text-muted-foreground">
          {it
            ? `${platform || "Instagram e Facebook"} non accetta un'immagine da un sito: salvala qui, aprila nell'app e allega l'immagine al nuovo post.`
            : `${platform || "Instagram and Facebook"} cannot take a picture straight from a website: save it here, open the app, and attach it to your new post.`}
        </p>
      )}

      {status && <p role="status" className="text-sm text-muted-foreground">{status}</p>}
    </div>
  );
}