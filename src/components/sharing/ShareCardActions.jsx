import React, { useState } from "react";
import { Download, ExternalLink, Loader2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { canSendToShareSheet, shareImageCard } from "@/lib/buildShareImage";
import { shareCardToFacebook } from "@/lib/facebookShare";
import { detectInAppBrowser, openInRealBrowser } from "@/lib/inAppBrowser";

// Where the reader finishes the post when the phone's share menu is out of
// reach: on a computer TikTok's own upload page is the only address that can
// take the picture, and Instagram's home page opens its composer once signed in.
const APP_URLS = {
  Facebook: "https://www.facebook.com/",
  Instagram: "https://www.instagram.com/",
  TikTok: "https://www.tiktok.com/upload",
};

// Two roads, chosen by what the device can actually do, never by a guess.
//
// The phone's own share menu hands the picture to Instagram or Facebook with it
// already attached — but it is refused inside a frame without the web-share
// permission (the builder preview) and in most in-app browsers, Android WebView
// among them. Where the menu can take the picture, one button finishes the job.
// Where it cannot, Facebook still gets the card itself, as the preview image of
// a link, and Instagram gets the three steps that do finish the post: save,
// open the app, attach and paste. No button here does nothing.
export default function ShareCardActions({ image, platform, caption }) {
  const { lang } = useLanguage();
  const it = lang === "it";
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const sheet = canSendToShareSheet(image.file);
  const framed = typeof window !== "undefined" && window.self !== window.top;
  const facebookCard = platform === "Facebook" && !sheet;
  const appUrl = platform ? APP_URLS[platform] || null : null;
  // Inside another app's own browser the phone's share menu is out of reach, and
  // so is a download: the road back is to reopen the page in the real browser.
  const inApp = detectInAppBrowser();
  const title = caption ? caption.split("\n")[0].trim().slice(0, 140) : "";

  const saveImage = async () => {
    setBusy(true);
    setStatus("");
    if (framed) {
      // A framed page (the builder preview) commonly has its downloads refused,
      // so the image opens in its own tab instead — from there it can always be
      // saved, by long-press on a phone and by right-click on a computer. Opened
      // in the tap itself, before anything is awaited, so it isn't blocked.
      window.open(image.url, "_blank", "noopener");
    } else {
      const link = document.createElement("a");
      link.href = image.url;
      link.download = image.file.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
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
        ? `Immagine ${framed ? "aperta in una nuova scheda: salvala da lì" : "salvata"}${copied ? ", parole copiate" : ""}.${platform ? ` Poi apri ${platform} e allega l'immagine al nuovo post.` : ""}`
        : `Image ${framed ? "opened in a new tab: save it from there" : "saved"}${copied ? ", words copied" : ""}.${platform ? ` Then open ${platform} and attach the image to your new post.` : ""}`
    );
    setBusy(false);
  };

  const handOver = async () => {
    setBusy(true);
    setStatus("");
    try {
      // Called with nothing awaited before it, so the tap's permission survives.
      await shareImageCard(image.file);
      setStatus(it ? "Immagine inviata all'app che hai scelto. Completa il post lì." : "Image sent to the app you chose. Finish your post there.");
    } catch (error) {
      if (error?.name === "AbortError") setStatus(it ? "Condivisione annullata." : "Sharing cancelled.");
      else if (platform === "Facebook") await sendToFacebook();
      else await saveImage();
    } finally {
      setBusy(false);
    }
  };

  const sendToFacebook = async () => {
    setBusy(true);
    setStatus("");
    try {
      await shareCardToFacebook(image.file, title);
      setStatus(it ? "Facebook si sta aprendo con la tua card: il post mostra l'immagine." : "Facebook is opening with your card: the post shows the picture.");
    } catch {
      await saveImage();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2.5">
      {sheet || facebookCard ? (
        <>
          <Button type="button" className="w-full" onClick={sheet ? handOver : sendToFacebook} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <Share2 />}
            {it ? `Condividi su ${platform}` : `Share to ${platform}`}
          </Button>
          <button type="button" onClick={saveImage} disabled={busy} className="w-full text-xs text-muted-foreground underline underline-offset-2 disabled:opacity-50">
            {it ? "Oppure salva l'immagine" : "Or save the image instead"}
          </button>
        </>
      ) : (
        <>
          {inApp && (
            <div className="rounded-md border border-border bg-muted/40 p-2.5 text-xs text-muted-foreground">
              <p>
                {it
                  ? `Sei nel browser di ${inApp.name}: lì il menu di condivisione del telefono non è disponibile.`
                  : `You're inside ${inApp.name}'s own browser, where your phone's share menu isn't available.`}
              </p>
              {inApp.android ? (
                <Button type="button" size="sm" variant="outline" className="mt-2 w-full" onClick={() => openInRealBrowser()}>
                  {it ? "Apri in Chrome, poi condividi lì" : "Open in Chrome, then share there"}
                </Button>
              ) : (
                <p className="mt-1">
                  {it
                    ? "Tocca ⋯ (o aA) in alto e scegli Apri in Safari: lì il primo pulsante consegna l'immagine a Instagram, già allegata."
                    : "Tap ⋯ (or aA) at the top and choose Open in Safari: the first button there hands the picture to Instagram, already attached."}
                </p>
              )}
            </div>
          )}
          <Button type="button" className="w-full" onClick={saveImage} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <Download />}
            {it ? "1 · Salva l'immagine" : "1 · Save the image"}
          </Button>
          {appUrl && (
            <Button asChild variant="outline" className="w-full">
              <a href={appUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink />
                {it ? `2 · Apri ${platform}` : `2 · Open ${platform}`}
              </a>
            </Button>
          )}
          <p className="text-xs text-muted-foreground">
            {appUrl
              ? (it ? "3 · Allega l'immagine al nuovo post e incolla le parole." : "3 · Attach the image to your new post and paste the words.")
              : (it ? "2 · Allega l'immagine al nuovo post e incolla le parole." : "2 · Attach the image to your new post and paste the words.")}
          </p>
        </>
      )}

      {framed && !facebookCard && (
        <p className="text-xs text-muted-foreground">
          {it
            ? "L'anteprima non può aprire il menu di condivisione del telefono. Sul telefono, nell'app pubblicata, il primo pulsante apre quel menu con l'immagine già allegata."
            : "The preview cannot open your phone's share menu. On your phone in the published app, the first button opens that menu with the picture already attached."}
        </p>
      )}

      {status && <p role="status" className="text-sm text-muted-foreground">{status}</p>}
    </div>
  );
}