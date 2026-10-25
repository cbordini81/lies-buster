import React, { useState } from "react";
import { Download, ExternalLink, Loader2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { canSendToShareSheet, shareImageCard } from "@/lib/buildShareImage";

// Instagram and Facebook have no web address that accepts a picture, so a button
// that merely "opens" them can never carry the image. The phone's own share menu
// is the one place both apps do accept a picture — but it is refused inside a
// frame without the web-share permission (the builder preview) and in most
// in-app webviews, so it is only offered when it can really take the image.
// Where it cannot, the image is put on the screen to press and hold, the words
// are copied, and the app is one tap away: a finished post either way, never a
// button that leads nowhere.
export default function ShareCardActions({ image, platform, caption }) {
  const { lang } = useLanguage();
  const it = lang === "it";
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const sheet = canSendToShareSheet(image.file);
  const framed = typeof window !== "undefined" && window.self !== window.top;
  const where = platform || (it ? "L'app" : "the app");

  const saveImage = () => {
    const link = document.createElement("a");
    link.href = image.url;
    link.download = image.file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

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
            ? "Il menu di condivisione non si è aperto, quindi l'immagine è stata salvata."
            : "The share menu did not open, so the image was saved."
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
            ? framed
              ? `L'anteprima gira dentro un riquadro, dove il menu di condivisione del telefono non si apre — e ${where} non accetta comunque un'immagine da un sito. Apri l'app pubblicata sul telefono per condividere, oppure tieni premuta l'immagine qui sopra per salvarla e allegarla a un nuovo post.`
              : `Il menu di condivisione del telefono non è disponibile qui, quindi ${where} non può ricevere l'immagine direttamente. Tieni premuta l'immagine qui sopra per salvarla, poi allega l'immagine al nuovo post.`
            : framed
              ? `The preview runs inside a frame, where your phone's share menu cannot open — and ${where} cannot take a picture straight from a website in any case. Open the published app on your phone to share, or press and hold the image above to save it and attach it to a new post.`
              : `Your phone's share menu is not available here, so ${where} cannot receive the picture directly. Press and hold the image above to save it, then attach it to your new post.`}
        </p>
      )}

      {status && <p role="status" className="text-sm text-muted-foreground">{status}</p>}
    </div>
  );
}