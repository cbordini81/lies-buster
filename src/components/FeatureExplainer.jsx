import React, { useEffect, useState } from "react";
import { Info, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { getFeatureExplanation } from "@/lib/featureExplanations";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const PARCHMENT = "#f0e6d2";
const PARCHMENT_SHADOW = "#d3bfa0";

const SEEN_KEY = (feature) => `lb_feature_explained_${feature}`;

export default function FeatureExplainer({ feature }) {
  const { lang } = useTranslation();
  const copy = getFeatureExplanation(feature, lang);
  const [open, setOpen] = useState(false);

  // Shown by itself the first time a person opens this feature, then only
  // when they ask for it again through the button.
  useEffect(() => {
    if (!copy) return;
    try {
      if (!localStorage.getItem(SEEN_KEY(feature))) setOpen(true);
    } catch (e) {
      // ignore
    }
  }, [feature, copy]);

  if (!copy) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(SEEN_KEY(feature), "1");
    } catch (e) {
      // ignore
    }
    setOpen(false);
  };

  return (
    <>
      <div className="flex justify-end mb-4">
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition active:scale-95"
          style={{
            fontFamily: SERIF,
            color: INK,
            background: "rgba(255,255,255,0.55)",
            border: `1px solid ${GOLD}66`,
          }}
        >
          <Info className="w-3.5 h-3.5" style={{ color: copy.accent }} />
          {copy.open}
        </button>
      </div>

      <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : dismiss())}>
        <DialogContent
          className="max-w-xl p-0 gap-0 border-0 max-h-[88vh] overflow-y-auto"
          style={{
            background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
            boxShadow: "0 8px 40px rgba(0,0,0,0.5), inset 0 0 60px rgba(180,150,100,0.12)",
          }}
        >
          {/* Header band */}
          <div
            className="px-6 sm:px-8 pt-7 pb-5 text-center"
            style={{ borderBottom: `1px solid ${GOLD}55` }}
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sparkles className="w-4 h-4" style={{ color: copy.accent }} />
              <span
                className="text-[10px] font-semibold uppercase"
                style={{ fontFamily: SERIF, color: MUTE, letterSpacing: "0.22em" }}
              >
                {copy.open.replace("?", "")}
              </span>
              <Sparkles className="w-4 h-4" style={{ color: copy.accent }} />
            </div>
            <DialogTitle
              className="text-2xl font-semibold tracking-tight"
              style={{ fontFamily: SERIF, color: INK }}
            >
              {copy.title}
            </DialogTitle>
            <p
              className="mt-2 text-[13px] italic leading-relaxed max-w-md mx-auto"
              style={{ fontFamily: SERIF, color: copy.accent }}
            >
              {copy.tagline}
            </p>
          </div>

          <div className="px-6 sm:px-8 py-6">
            <p
              className="text-[14px] leading-relaxed"
              style={{ fontFamily: SERIF, color: INK }}
            >
              {copy.intro}
            </p>

            <div className="mt-5 space-y-4">
              {copy.points.map((point) => (
                <div
                  key={point.label}
                  className="rounded-xl px-4 py-3.5"
                  style={{
                    background: "rgba(255,255,255,0.45)",
                    borderLeft: `3px solid ${copy.accent}`,
                  }}
                >
                  <p
                    className="text-[11px] font-semibold uppercase mb-1"
                    style={{ fontFamily: SERIF, color: MUTE, letterSpacing: "0.12em" }}
                  >
                    {point.label}
                  </p>
                  <p
                    className="text-[13.5px] leading-relaxed"
                    style={{ fontFamily: SERIF, color: INK }}
                  >
                    {point.text}
                  </p>
                </div>
              ))}
            </div>

            <div
              className="mt-5 flex items-center gap-2.5 px-4 py-3 rounded-xl"
              style={{ background: "rgba(107,90,69,0.08)", border: `1px dashed ${GOLD}99` }}
            >
              <span style={{ color: copy.accent }}>✦</span>
              <p
                className="text-[13px] italic leading-relaxed"
                style={{ fontFamily: SERIF, color: MUTE }}
              >
                {copy.closing}
              </p>
            </div>

            <button
              onClick={dismiss}
              className="mt-6 w-full px-5 py-3 rounded-full text-sm font-semibold tracking-wide transition hover:opacity-90 active:scale-[0.99]"
              style={{
                fontFamily: SERIF,
                background: `radial-gradient(circle at 35% 30%, #8a4a35, ${copy.accent})`,
                color: "#f6efe0",
                boxShadow: "inset 0 2px 4px rgba(255,255,255,0.15), 0 3px 10px rgba(60,30,20,0.35)",
              }}
            >
              {copy.dismiss}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}