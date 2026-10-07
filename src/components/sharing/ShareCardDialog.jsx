import React from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import useShareCard from "@/components/sharing/useShareCard";
import ShareCardActions from "@/components/sharing/ShareCardActions";

export default function ShareCardDialog({ platform, onClose, cardRef, filename, ready = true }) {
  const { lang } = useLanguage();
  const it = lang === "it";
  const { image, error, retry } = useShareCard(Boolean(platform), cardRef, filename, ready);
  return (
    <Dialog open={Boolean(platform)} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-sm max-h-[90dvh] overflow-y-auto rounded-lg p-4">
        <DialogHeader>
          <DialogTitle>{it ? "Condividi su" : "Share on"} {platform}</DialogTitle>
          <DialogDescription>{it
            ? `Condividi questa immagine e scegli ${platform}. Se non è disponibile, salva l'immagine, apri ${platform} e allegala a un nuovo post.`
            : `Share this image and choose ${platform}. If it isn't available, save the image, open ${platform}, and attach it to a new post.`}
          </DialogDescription>
        </DialogHeader>
        {!image && !error && <div role="status" className="flex items-center justify-center gap-2 py-12 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" />{it ? "Preparo l'immagine…" : "Preparing image…"}</div>}
        {error && <div className="space-y-2"><p role="alert" className="text-sm text-destructive">{it ? "Impossibile preparare l'immagine" : "Couldn't prepare the image"}: {error}</p><Button type="button" variant="outline" onClick={retry}>{it ? "Riprova" : "Try again"}</Button></div>}
        {image && <>
          <Image src={image.url} alt={it ? "L'immagine del risultato da condividere" : "The actual result image to share"} className="aspect-square w-full rounded-md border border-border" fittingType="fit" />
          <ShareCardActions key={image.url} image={image} platform={platform} />
        </>}
      </DialogContent>
    </Dialog>
  );
}