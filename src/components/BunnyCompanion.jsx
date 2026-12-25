import React, { useState, useMemo } from "react";
import localize from "@/lib/i18n/localize";
import { drawRunes } from "@/lib/elderFuthark";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Image } from "@/components/ui/image";

// A small, charming SVG bunny companion that appears every 27 analyses and
// offers the user a draw from the Elder Futhark — pick a rune, read its meaning.
export default function BunnyCompanion({ onClose }) {
  const { t } = useTranslation();
  const runes = useMemo(() => drawRunes(6), []);
  const [picked, setPicked] = useState(null);

  return localize(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75" onClick={onClose}>
      <div className="relative w-full max-w-md rounded-3xl bg-gradient-to-b from-slate-100 to-slate-200 border border-slate-300 shadow-2xl p-6 animate-in fade-in duration-200" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute top-3 right-3 w-8 h-8 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center text-lg leading-none"
          aria-label="Dismiss"
        >
          ×
        </button>

        {/* Bunny */}
        <div className="flex justify-center mb-1">
          <Image
            src="https://media.base44.com/images/public/6aafd5c24c489833c29eef62/4aab35af4_generated_image.png"
            alt="A cute aquamarine bunny companion"
            fittingType="fit"
            className="w-36 h-36 drop-shadow-md"
          />
        </div>

        {!picked ? (
          <>
            <h3 className="text-center text-lg font-semibold text-slate-800">
              {t("bunny.gift")}
            </h3>
            <p className="text-center text-sm text-slate-500 mt-1 mb-5 leading-relaxed">
              {t("bunny.relax")}
            </p>

            <div className="grid grid-cols-3 gap-3">
              {runes.map((rune, i) => (
                <button
                  key={i}
                  onClick={() => setPicked(rune)}
                  className="group aspect-square rounded-2xl bg-gradient-to-b from-stone-200 to-stone-400 border border-stone-500/30 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center justify-center"
                >
                  <div className="w-10 h-12 rounded-lg bg-stone-700/20 group-hover:bg-stone-700/30 transition-colors" />
                </button>
              ))}
            </div>
            <p className="text-center text-xs text-slate-400 mt-4">{t("bunny.tapStone")}</p>
          </>
        ) : (
          <div className="text-center animate-in fade-in duration-500">
            <div className="mx-auto mb-3 w-24 h-28 rounded-2xl bg-gradient-to-b from-amber-100 to-amber-200 border-2 border-amber-400/60 shadow-lg flex items-center justify-center">
              <span className="text-5xl text-stone-700 font-serif">{picked.symbol}</span>
            </div>
            <p className="text-xs uppercase tracking-widest text-amber-600 font-medium">{picked.keyword}</p>
            <h3 className="text-xl font-semibold text-slate-800 mt-0.5 mb-3">{picked.name}</h3>
            <p className="text-sm text-slate-600 leading-relaxed px-2">{picked.meaning}</p>
            <button
              onClick={onClose}
              className="mt-5 px-5 py-2 rounded-full bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition"
            >
              {t("bunny.thankYou")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}