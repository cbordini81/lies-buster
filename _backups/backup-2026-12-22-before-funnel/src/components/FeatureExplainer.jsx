import React, { useEffect, useState } from "react";
import { Info, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { getFeatureExplanation } from "@/lib/featureExplanations";
import { CANDY, CANDY_CSS, CANDY_STRIP, CANDY_SURFACE } from "@/components/dailies/candyTheme";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const PARCHMENT = "#f0e6d2";
const PARCHMENT_SHADOW = "#d3bfa0";

const SEEN_KEY = (feature) => `lb_feature_explained_${feature}`;

export default function FeatureExplainer({ feature, theme = "parchment" }) {
  const { lang } = useLanguage();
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
  }, [feature]);

  if (!copy) return null;

  // Dailies wears Candy Confetti — the same warm pink as its scroll, so the
  // popup and the form read as one surface. Every other feature keeps the
  // parchment popup it has always had.
  const candy = theme === "candy";
  const accent = candy ? CANDY.orange : copy.accent;
  const body = candy ? CANDY.ink : INK;
  const quiet = candy ? CANDY.mute : MUTE;
  const eyebrow = candy ? "#a16e82" : MUTE;
  const tagline = candy ? "#b93a63" : copy.accent;
  const rule = candy ? "#f5bdd0" : `${GOLD}55`;
  const card = candy ? "rgba(255,255,255,0.72)" : "rgba(255,255,255,0.45)";
  const font = candy ? undefined : SERIF;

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
      {candy && <style>{CANDY_CSS}</style>}

      <div className={`flex justify-end mb-6 sm:mt-1.5 ${candy ? "dailies-candy" : ""}`}>
        <button
          onClick={() => setOpen(true)}
          className={
            candy
              ? "candy-chip"
              : "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition active:scale-95"
          }
          style={
            candy
              ? undefined
              : { fontFamily: SERIF, color: INK, background: "rgba(255,255,255,0.55)", border: `1px solid ${GOLD}66` }
          }
        >
          <Info className="w-3.5 h-3.5" style={{ color: accent }} />
          {copy.open}
        </button>
      </div>

      <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : dismiss())}>
        <DialogContent
          className={`max-w-xl p-0 gap-0 border-0 max-h-[88vh] overflow-y-auto ${candy ? "dailies-candy" : ""}`}
          style={
            candy
              ? { ...CANDY_SURFACE, borderRadius: "30px", boxShadow: "0 12px 34px rgba(203,53,104,.28), inset 0 1px 0 #fff" }
              : {
                  background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
                  boxShadow: "0 8px 40px rgba(0,0,0,0.5), inset 0 0 60px rgba(180,150,100,0.12)",
                }
          }
        >
          {candy && (
            <>
              <div className="h-3" style={{ background: CANDY_STRIP }} />
              {/* Confetti — the same sprinkles and sparks as the scroll, so the
                  popup is unmistakably the Dailies surface. */}
              <span className="candy-deco candy-sprinkle" style={{ left: "17px", top: "26px" }} />
              <span className="candy-deco candy-spark candy-spark-mint" style={{ right: "26px", top: "42px" }} />
              <span className="candy-deco candy-spark candy-spark-rose" style={{ left: "30px", bottom: "36px" }} />
            </>
          )}

          <div className="relative z-10">
            {/* Header band */}
            <div
              className="px-6 sm:px-8 pt-7 pb-5 text-center"
              style={{ borderBottom: `1px solid ${rule}` }}
            >
              <div className="flex items-center justify-center gap-2 mb-2">
                <Sparkles className="w-4 h-4" style={{ color: accent }} />
                <span
                  className="text-[10px] font-semibold uppercase"
                  style={{ fontFamily: font, color: eyebrow, letterSpacing: "0.22em" }}
                >
                  {copy.eyebrow}
                </span>
                <Sparkles className="w-4 h-4" style={{ color: accent }} />
              </div>
              <DialogTitle
                className={`text-2xl ${candy ? "font-extrabold" : "font-semibold tracking-tight"}`}
                style={{
                  fontFamily: font,
                  color: candy ? CANDY.heading : INK,
                  letterSpacing: candy ? "-0.7px" : undefined,
                  lineHeight: candy ? 1.15 : undefined,
                }}
              >
                {copy.title}
              </DialogTitle>
              <p
                className="mt-2 text-[13px] italic leading-relaxed max-w-md mx-auto"
                style={{ fontFamily: font, color: tagline }}
              >
                {copy.tagline}
              </p>
            </div>

            <div className="px-6 sm:px-8 py-6">
              <p className="text-[14px] leading-relaxed" style={{ fontFamily: font, color: body }}>
                {copy.intro}
              </p>

              <div className="mt-5 space-y-4">
                {copy.points.map((point, i) => (
                  <div
                    key={point.label}
                    className="rounded-xl px-4 py-3.5"
                    style={{
                      background: card,
                      borderLeft: `3px solid ${candy ? (i % 2 ? CANDY.mint : CANDY.orange) : copy.accent}`,
                    }}
                  >
                    <p
                      className="text-[11px] font-semibold uppercase mb-1"
                      style={{ fontFamily: font, color: eyebrow, letterSpacing: "0.12em" }}
                    >
                      {point.label}
                    </p>
                    <p className="text-[13.5px] leading-relaxed" style={{ fontFamily: font, color: body }}>
                      {point.text}
                    </p>
                  </div>
                ))}
              </div>

              <div
                className="mt-5 flex items-center gap-2.5 px-4 py-3 rounded-xl"
                style={{
                  background: candy ? "rgba(255,255,255,0.7)" : "rgba(107,90,69,0.08)",
                  border: `1px dashed ${candy ? "#f5a2bb" : `${GOLD}99`}`,
                }}
              >
                <span style={{ color: accent }}>✦</span>
                <p className="text-[13px] italic leading-relaxed" style={{ fontFamily: font, color: quiet }}>
                  {copy.closing}
                </p>
              </div>

              <button
                onClick={dismiss}
                className={
                  candy
                    ? "candy-btn mt-6 w-full"
                    : "mt-6 w-full px-5 py-3 rounded-full text-sm font-semibold tracking-wide transition hover:opacity-90 active:scale-[0.99]"
                }
                style={
                  candy
                    ? undefined
                    : {
                        fontFamily: SERIF,
                        background: `radial-gradient(circle at 35% 30%, #8a4a35, ${copy.accent})`,
                        color: "#f6efe0",
                        boxShadow: "inset 0 2px 4px rgba(255,255,255,0.15), 0 3px 10px rgba(60,30,20,0.35)",
                      }
                }
              >
                {copy.dismiss}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}