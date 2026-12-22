import React, { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { BRAND } from "@/components/trademark/packContent";

// The master artwork is a 1.4 MB PNG held in public storage. A plain link to it
// opens the image in a tab, which is not the same thing as saving the file an
// attorney or a filing portal needs — so this fetches the bytes and hands the
// browser a real download. If the fetch is blocked, the file still opens.
export default function LogoDownload({ label = "Save the logo file", className = "" }) {
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      const res = await fetch(BRAND.logoUrl);
      if (!res.ok) throw new Error("download failed");
      const url = URL.createObjectURL(await res.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = "lies-buster-logo-1920.png";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      window.open(BRAND.logoUrl, "_blank");
    }
    setBusy(false);
  };

  return (
    <button
      onClick={save}
      disabled={busy}
      className={`print:hidden inline-flex items-center gap-1.5 rounded-full border border-neutral-400 bg-white px-3 py-1.5 text-[11px] font-semibold text-neutral-900 hover:bg-neutral-100 active:scale-95 transition disabled:opacity-60 ${className}`}
    >
      {busy ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
      {busy ? "Preparing file…" : label}
    </button>
  );
}