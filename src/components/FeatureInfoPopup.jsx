import React from "react";
import localize from "@/lib/i18n/localize";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Star, Lock, Sparkles } from "lucide-react";
import FullMoonIcon from "@/components/FullMoonIcon";
import FireFlame from "@/components/FireFlame";
import AngelIcon from "@/components/AngelIcon";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

const FEATURES = {
  astro: {
    threshold: 20,
    titleKey: "preview.title",
    descKey: "astro.preview.description",
    unlocksKey: "preview.unlocksAt",
    icon: Star,
    iconColor: "#c5a059",
    accent: "#c5a059",
    tint: "rgba(197,160,89,0.08)",
  },
  fullmoon: {
    threshold: 111,
    titleKey: "fullmoon.lockedTitle",
    descKey: "fullmoon.preview.description",
    unlocksKey: "fullmoon.lockedBodyStrong2",
    icon: FullMoonIcon,
    iconColor: "#b8c4d8",
    accent: "#b8c4d8",
    tint: "rgba(184,196,216,0.08)",
  },
  twinflames: {
    threshold: 250,
    titleKey: "twinflames.preview.title",
    descKey: "twinflames.preview.description",
    unlocksKey: "twinflames.preview.unlocksAt",
    icon: FireFlame,
    iconColor: "#e0593a",
    accent: "#e0593a",
    tint: "rgba(224,89,58,0.08)",
  },
  soul: {
    threshold: 400,
    titleKey: "soul.preview.title",
    descKey: "soul.preview.description",
    unlocksKey: "soul.preview.unlocksAt",
    icon: AngelIcon,
    iconColor: "#d0d0dc",
    accent: "#d0d0dc",
    tint: "rgba(208,208,220,0.08)",
  },
};

export default function FeatureInfoPopup({ feature, open, onOpenChange, analysisTotalCount }) {
  const { t } = useLanguage();
  if (!feature) return null;
  const cfg = FEATURES[feature];
  if (!cfg) return null;

  const progress = Math.min(cfg.threshold, analysisTotalCount || 0);
  const remaining = Math.max(0, cfg.threshold - progress);
  const pct = Math.round((progress / cfg.threshold) * 100);
  const Icon = cfg.icon;
  const reckoning = remaining === 1 ? t("preview.reckoningSingular") : t("preview.reckoningPlural");

  return localize(
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-2xl p-0 overflow-hidden bg-neutral-900 border-neutral-800">
        <DialogHeader className="p-5 pb-3 text-center">
          <div className="flex items-center justify-center gap-2.5 mb-1">
            <Icon className="w-6 h-6" style={{ color: cfg.iconColor }} />
            <DialogTitle className="text-xl font-semibold" style={{ fontFamily: SERIF, color: "#f5f5f5" }}>
              {t(cfg.titleKey)}
            </DialogTitle>
            <Icon className="w-6 h-6" style={{ color: cfg.iconColor }} />
          </div>
        </DialogHeader>

        <div className="px-5 pb-5 space-y-4">
          <DialogDescription className="text-center text-sm leading-relaxed" style={{ color: "#a8a8b0" }}>
            {t(cfg.descKey)}
          </DialogDescription>

          <div className="flex flex-col items-center text-center gap-2 px-4 py-3 rounded-xl" style={{ background: cfg.tint, border: `1px dashed ${cfg.accent}` }}>
            <Lock className="w-4 h-4" style={{ color: cfg.accent }} />
            <p className="text-sm font-semibold" style={{ color: "#f5f5f5" }}>
              {t(cfg.unlocksKey)}
            </p>
            {remaining > 0 && (
              <p className="text-xs leading-relaxed" style={{ color: "#888892" }}>
                {t("preview.walkRoad", { n: remaining, reckoning })}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs" style={{ color: "#888892" }}>
                {t("preview.yourJourney")}
              </span>
              <span className="text-xs font-semibold" style={{ color: "#f5f5f5" }}>
                {progress} / {cfg.threshold}
              </span>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden bg-neutral-800">
              <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${cfg.accent}, ${cfg.iconColor})` }} />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}