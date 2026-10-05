import React, { useState, useRef, useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { Button } from "@/components/ui/button";
import { Share2, X, MessageCircle, Facebook, Send, Linkedin, Link2, Check } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

export default function ShareResults({ truthScore, deceitScore, truthful, verdictLabel }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef(null);

  const verdict = verdictLabel || (truthful ? t("results.likelyTruthful") : t("results.likelyDeceitful"));
  const shareText = t("share.text", { verdict, truth: truthScore, deceit: deceitScore });
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const fullMessage = `${shareText} ${shareUrl}`;

  const platforms = [
    { name: "X", icon: X, url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}` },
    { name: "WhatsApp", icon: MessageCircle, url: `https://wa.me/?text=${encodeURIComponent(fullMessage)}` },
    { name: "Facebook", icon: Facebook, url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}` },
    { name: "Telegram", icon: Send, url: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}` },
    { name: "LinkedIn", icon: Linkedin, url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}` },
  ];

  const openShare = (url) => {
    window.open(url, "_blank", "noopener,noreferrer,width=600,height=600");
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: t("share.title"), text: shareText, url: shareUrl });
        setOpen(false);
        return;
      } catch (e) {
        // user cancelled — keep menu open
        return;
      }
    }
    setOpen((v) => !v);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(fullMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      // ignore
    }
  };

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return localize(
    <div className="relative" ref={ref}>
      <Button variant="outline" size="sm" onClick={nativeShare} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900">
        <Share2 className="w-4 h-4 mr-1.5" /> {t("share.result")}
      </Button>

      {open && (
        <div className="absolute right-0 top-full mt-2 z-20 w-64 rounded-2xl border border-slate-200 bg-white shadow-lg p-3 animate-in fade-in zoom-in-95 duration-150">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide px-1 mb-2">{t("share.shareTo")}</p>
          <div className="grid grid-cols-5 gap-1.5 mb-2">
            {platforms.map((p) => (
              <button
                key={p.name}
                onClick={() => openShare(p.url)}
                title={p.name}
                className="flex flex-col items-center justify-center gap-1 rounded-xl py-2.5 hover:bg-slate-50 transition"
              >
                <p.icon className="w-5 h-5 text-slate-700" />
                <span className="text-[10px] text-slate-500 font-medium">{p.name}</span>
              </button>
            ))}
          </div>
          <button
            onClick={copyLink}
            className="w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 transition"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Link2 className="w-4 h-4" />}
            {copied ? t("share.copied") : t("share.copyMessage")}
          </button>
        </div>
      )}
    </div>
  );
}