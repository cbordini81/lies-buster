import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Download, Loader2, Check } from "lucide-react";
import { Image } from "@/components/ui/image";

// The artwork lives in public storage. A storage link opens in the browser
// instead of saving, so each row fetches the bytes and hands the browser a
// blob download with a real filename — a file, not a page.
//
// The two endpoints serve fixed, exact-size presets only: the App Store group
// renders the pixel sizes App Store Connect demands per display slot, and the
// Google Play group renders the sizes Play Console refuses a listing without.
const STORE_SCREENSHOT = "https://realistic-verify-truth-pulse.base44.app/functions/app-store-screenshot";
const PLAY_ART = "https://realistic-verify-truth-pulse.base44.app/functions/play-store-art";

const PACK_ART = "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/";

const GROUPS = [
  {
    title: "Google Play",
    hint: "Play Console needs the icon, the feature graphic and at least 2 phone screenshots.",
    files: [
      {
        label: "Google Play — app icon (512 × 512)",
        name: "lies-buster-play-icon-512x512.png",
        url: `${PLAY_ART}?f=icon`,
      },
      {
        label: "Google Play — feature graphic (1024 × 500)",
        name: "lies-buster-play-feature-1024x500.png",
        url: `${PLAY_ART}?f=feature`,
      },
      {
        label: "Google Play — phone screenshot 1 (1080 × 2160)",
        name: "lies-buster-play-phone-1-1080x2160.png",
        url: `${PLAY_ART}?f=phone-1`,
      },
      {
        label: "Google Play — phone screenshot 2 (1080 × 2160)",
        name: "lies-buster-play-phone-2-1080x2160.png",
        url: `${PLAY_ART}?f=phone-2`,
      },
      {
        label: "Google Play — phone screenshot 3 (1080 × 2160)",
        name: "lies-buster-play-phone-3-1080x2160.png",
        url: `${PLAY_ART}?f=phone-3`,
      },
      {
        label: "Google Play — phone screenshot 4 (1080 × 2160)",
        name: "lies-buster-play-phone-4-1080x2160.png",
        url: `${PLAY_ART}?f=phone-4`,
      },
      {
        label: "Google Play — phone screenshot 5 (1080 × 2160)",
        name: "lies-buster-play-phone-5-1080x2160.png",
        url: `${PLAY_ART}?f=phone-5`,
      },
      {
        label: "Google Play — phone screenshot 6 (1080 × 2160)",
        name: "lies-buster-play-phone-6-1080x2160.png",
        url: `${PLAY_ART}?f=phone-6`,
      },
    ],
  },
  {
    title: "App Store",
    hint: "App Store Connect needs only the two medium iPhone sizes; the rest are the other slots it accepts.",
    files: [
      {
        label: "App Store — iPhone screenshot 1 — NEW, readable on a phone (1206 × 2622)",
        name: "lies-buster-screenshot-1-1206x2622-v2.jpg",
        url: `${PACK_ART}a4a484d01_lies-buster-screenshot-1-1206x2622-v2.jpg`,
      },
      {
        label: "App Store — iPhone screenshot 1 — NEW, readable on a phone (1320 × 2868)",
        name: "lies-buster-screenshot-1-1320x2868-v2.jpg",
        url: `${PACK_ART}432c0335b_lies-buster-screenshot-1-1320x2868-v2.jpg`,
      },
      {
        label: "App Store — Mac screenshot 1 (2880 × 1800)",
        name: "lies-buster-mac-1-2880x1800.jpg",
        url: `${PACK_ART}380c97fb1_lies-buster-mac-2880x1800.jpg`,
      },
      {
        label: "App Store — iPad landscape (2752 × 2064)",
        name: "lies-buster-ipad-landscape-2752x2064.jpg",
        url: `${PACK_ART}39cb3125c_lies-buster-ipad-2752x2064.jpg`,
      },
      {
        label: "App Store — screenshot 1, the search card (1206 × 2622)",
        name: "1-lies-buster-card-1206x2622.png",
        url: `${PACK_ART}efae6ff3e_lies-buster-search-card-1206x2622.png`,
      },
      {
        label: "App Store — screenshot 1, the search card (1320 × 2868)",
        name: "1-lies-buster-card-1320x2868.png",
        url: `${PACK_ART}552d13d02_lies-buster-search-card-1320x2868.png`,
      },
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
        url: `${PACK_ART}d3bcdb236_lies-buster-banner-5244x2950.png`,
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
    ],
  },
];

export default function StoreArtworkDialog({ open, onOpenChange }) {
  const [busy, setBusy] = useState("");
  const [done, setDone] = useState("");
  const [error, setError] = useState("");

  const save = async (file) => {
    setBusy(file.name);
    setDone("");
    setError("");
    try {
      const res = await fetch(file.url);
      if (!res.ok) throw new Error("unavailable");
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
    } catch {
      setError("That file could not be downloaded. Please try again.");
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
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        <div className="mt-2 max-h-[65vh] overflow-y-auto no-scrollbar space-y-5">
          {GROUPS.map((group) => (
            <div key={group.title} className="space-y-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{group.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">{group.hint}</p>
              </div>
              {group.files.map((file) => (
                <button
                  key={file.name}
                  onClick={() => save(file)}
                  disabled={!!busy}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition text-left disabled:opacity-60"
                >
                  {/* The artwork itself, so it is obvious what each row holds
                      before anything is downloaded. */}
                  <Image
                    src={file.url}
                    alt=""
                    className="w-14 h-24 rounded-md shrink-0 bg-slate-100"
                    fittingType="fill"
                  />
                  <span className="flex-1">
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
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}