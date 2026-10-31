import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Download, Loader2, Check } from "lucide-react";

// The artwork lives in public storage. A storage link opens in the browser
// instead of saving, so each row fetches the bytes and hands the browser a
// blob download with a real filename — a file, not a page.
//
// The first two are the exact pixel sizes App Store Connect demands for the
// two display slots it refuses to publish without.
const STORE_SCREENSHOT = "https://realistic-verify-truth-pulse.base44.app/functions/store-screenshot";

const FILES = [
  {
    label: "App Store — iPhone Dynamic Island, medium (1206 × 2622)",
    name: "lies-buster-iphone-medium-1206x2622.png",
    url: `${STORE_SCREENSHOT}?f=iphoneMedium`,
  },
  {
    label: "App Store — iPhone Dynamic Island, medium (1179 × 2556)",
    name: "lies-buster-iphone-medium-1179x2556.png",
    url: `${STORE_SCREENSHOT}?f=iphoneMediumAlt`,
  },
  {
    label: "App Store — iPhone Duo, inner display (2007 × 2853)",
    name: "lies-buster-duo-inner-2007x2853.png",
    url: `${STORE_SCREENSHOT}?f=duoInner`,
  },
  {
    label: "App Store — iPhone Duo, outer display (1398 × 2034)",
    name: "lies-buster-duo-outer-1398x2034.png",
    url: `${STORE_SCREENSHOT}?f=duoOuter`,
  },
  {
    label: "App Store — iPhone 6.1\" / Face ID medium (1170 × 2532)",
    name: "lies-buster-iphone-61-1170x2532.png",
    url: `${STORE_SCREENSHOT}?f=iphone61`,
  },
  {
    label: "App Store — iPhone 5.8\" / Face ID medium (1125 × 2436)",
    name: "lies-buster-iphone-58-1125x2436.png",
    url: `${STORE_SCREENSHOT}?f=iphone58`,
  },
  {
    label: "App Store — iPhone 6.5\" / Face ID large (1242 × 2688)",
    name: "lies-buster-iphone-65-1242x2688.png",
    url: `${STORE_SCREENSHOT}?f=iphone65`,
  },
  {
    label: "App Store — iPhone 6.5\" / Face ID large (1284 × 2778)",
    name: "lies-buster-iphone-65-1284x2778.png",
    url: `${STORE_SCREENSHOT}?f=iphone65Alt`,
  },
  {
    label: "App Store — Apple Watch Ultra (422 × 514)",
    name: "lies-buster-watch-ultra-422x514.png",
    url: `${STORE_SCREENSHOT}?f=watchUltra`,
  },
  {
    label: "App Store — Apple Watch 46mm (416 × 496)",
    name: "lies-buster-watch-46mm-416x496.png",
    url: `${STORE_SCREENSHOT}?f=watch46`,
  },
  {
    label: "App Store — Apple Watch 45mm (396 × 484)",
    name: "lies-buster-watch-45mm-396x484.png",
    url: `${STORE_SCREENSHOT}?f=watch45`,
  },
  {
    label: "App Store — 13-inch iPad (2064 × 2752)",
    name: "lies-buster-ipad13-2064x2752.png",
    url: `${STORE_SCREENSHOT}?f=ipad13`,
  },
  {
    label: "App Store — iPhone Dynamic Island, large (1320 × 2868)",
    name: "lies-buster-iphone69-1320x2868.png",
    url: `${STORE_SCREENSHOT}?f=iphone69`,
  },
  {
    label: "5244 × 2950 — banner",
    name: "lies-buster-banner-5244x2950.png",
    url: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/d3bcdb236_lies-buster-banner-5244x2950.png",
  },
  {
    label: "5244 × 2950 — logo only",
    name: "lies-buster-5244x2950.png",
    url: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/525d5d719_lies-buster-5244x2950.png",
  },
  {
    label: "3840 × 2560",
    name: "lies-buster-3840x2560.png",
    url: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/ebb9c3552_lies-buster-3840x2560.png",
  },
  {
    label: "1920 × 1280",
    name: "lies-buster-1920x1280.png",
    url: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/a345a5e10_lies-buster-1920x1280.png",
  },
];

export default function StoreArtworkDialog({ open, onOpenChange }) {
  const [busy, setBusy] = useState("");
  const [done, setDone] = useState("");

  const save = async (file) => {
    setBusy(file.name);
    setDone("");
    try {
      const res = await fetch(file.url);
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 15000);
      setDone(file.name);
    } finally {
      setBusy("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Store artwork</DialogTitle>
          <DialogDescription>Tap a size and the PNG saves to your device.</DialogDescription>
        </DialogHeader>
        <div className="mt-2 space-y-2">
          {FILES.map((file) => (
            <button
              key={file.name}
              onClick={() => save(file)}
              disabled={!!busy}
              className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition text-left disabled:opacity-60"
            >
              <span>
                <span className="block text-sm font-semibold text-slate-900">{file.label}</span>
                <span className="block text-xs text-slate-500">{file.name}</span>
              </span>
              {busy === file.name ? (
                <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
              ) : done === file.name ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Download className="w-4 h-4 text-slate-500" />
              )}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}