import React from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import ShareCardActions from "@/components/sharing/ShareCardActions";
import { canSendToShareSheet } from "@/lib/buildShareImage";

// Pure display: the image is prepared by the caller (useShareCard) so it's
// ready before the user opens the dialog. While a rebuild runs in the
// background we keep showing the previous image instead of blanking it.
export default function ShareCardDialog({ platform, onClose, image, error, building, retry, caption }) {
  const { lang } = useLanguage();
  const it = lang === "it";
  // Whether the phone's own menu can take this picture: when it can, one button
  // finishes the job; when it cannot, the panel walks the reader through saving
  // and attaching it by hand.
  // Facebook has its own road that needs no menu (the card as a link's preview
  // image), so the by-hand steps are only ever Instagram's.
  const manual = Boolean(image) && !canSendToShareSheet(image.file) && platform !== "Facebook";
  return (
    <Dialog open={Boolean(platform)} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-sm max-h-[90dvh] overflow-y-auto rounded-lg p-4">
        <DialogHeader>
          <DialogTitle>{it ? "Condividi su" : "Share on"} {platform}</DialogTitle>
          <DialogDescription>{it
            ? `Più rapido: il menu di condivisione del telefono, che consegna l'immagine già allegata. Altrimenti i passaggi qui sotto la fanno arrivare lo stesso.`
            : `Quickest: your phone's share menu, which hands the picture over already attached. Otherwise the steps below get it there just as well.`}
          </DialogDescription>
        </DialogHeader>
        {!image && !error && <div role="status" className="flex items-center justify-center gap-2 py-12 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" />{it ? "Preparo l'immagine…" : "Preparing image…"}</div>}
        {error && !image && <div className="space-y-2"><p role="alert" className="text-sm text-destructive">{it ? "Impossibile preparare l'immagine" : "Couldn't prepare the image"}: {error}</p><Button type="button" variant="outline" onClick={retry}>{it ? "Riprova" : "Try again"}</Button></div>}
        {image && <>
          {/* The preview keeps the picture's own proportions: a card that grew
              taller to hold a whole reading is shown whole, never stretched into
              a square or cropped. */}
          <Image src={image.url} alt={it ? "L'immagine del risultato da condividere" : "The actual result image to share"} className="mx-auto block max-h-[60vh] w-full rounded-md border border-border object-contain" fittingType="fit" />
          {/* The picture on the screen is itself a way through: every phone lets
              it be pressed and held and saved, even where a download is refused.
              Shown only when the share menu cannot take it, so the reader is
              never asked to choose between two ways of doing the same thing. */}
          {manual && (
            <p className="text-xs text-muted-foreground text-center">
              {it ? "Tieni premuta l'immagine per salvarla." : "Press and hold the image to save it."}
            </p>
          )}
          {building && <p role="status" className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" />{it ? "Aggiorno l'immagine…" : "Refreshing image…"}</p>}
          <ShareCardActions key={image.url} image={image} platform={platform} caption={caption} />
        </>}
      </DialogContent>
    </Dialog>
  );
}