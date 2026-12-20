import React from "react";
import { Crown } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

// The one way out of a preview, and the reason it is there at all: a member who
// has walked into a locked feature should not have to hunt through a menu to
// find out how to open it. Gold, because it is the metal the app is named for,
// and because on parchment it is the only thing that reads as a button.
//
// It renders nothing when it is given nowhere to go, so a caller that has no
// plans screen (a print, a share) simply shows the preview without it.
export default function PreviewSubscribeButton({ onClick }) {
  const { t } = useLanguage();
  if (!onClick) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-[13px] font-semibold tracking-wide transition-all hover:-translate-y-px active:translate-y-0"
      style={{
        fontFamily: SERIF,
        background: "linear-gradient(180deg, #f7e3a8, #c5a059)",
        color: "#2b211a",
        border: "1px solid #8a5a1c",
        boxShadow: "0 1px 2px rgba(80,60,30,0.25), inset 0 1px 0 rgba(255,255,255,0.45)",
      }}
    >
      <Crown className="w-4 h-4" />
      {t("plans.subscribe")}
    </button>
  );
}