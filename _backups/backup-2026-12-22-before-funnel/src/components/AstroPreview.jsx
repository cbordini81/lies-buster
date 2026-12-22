import React from "react";
import localize from "@/lib/i18n/localize";
import { Star, Lock, Sparkles } from "lucide-react";
import PreviewSubscribeButton from "@/components/PreviewSubscribeButton";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const PARCHMENT = "#f0e6d2";
const PARCHMENT_SHADOW = "#d3bfa0";
const SEAL = "#6b3a2a";

// A sample reading shown behind a soft veil so users can feel what awaits them.
const SAMPLE_READING_EN = `Alex, born under the steady hand of Taurus, you carry an earthy patience — a quiet gift for waiting, for watching, for knowing when a thing is true. Jordan's Scorpio waters run deep and guarded, and where your calm meets their depth, there is a sacred tension: the bull who stands firm, the scorpion who tests every standing thing.

Your Venus and their Mars trace a trine across the charts — a flowing gift. Affection moves easily between you, even when words do not. Yet Saturn sits heavy on your seventh house, asking of you both a patience that must be earned, never demanded. The road ahead is not without its stones, but the stars remember every kindness you extend to yourself first. Walk gently, and let your hard-won discernment be the lantern you carry.`;

const SAMPLE_READING_IT = `Alex, nato sotto la mano ferma del Toro, porti una pazienza terrena — un dono quieto di attesa, di osservazione, di sapere quando una cosa è vera. Le acque di Scorpione di Jordan scorrono profonde e guardate, e dove la tua calma incontra la loro profondità, c'è una tensione sacra: il toro che sta saldo, lo scorpione che mette alla prova ogni cosa che sta.

La tua Venere e il loro Marte tracciano un trigono attraverso i temi — un dono che scorre. L'affetto si muove facilmente tra voi, anche quando le parole no. Eppure Saturno pesa sulla tua settima casa, chiedendo a entrambi una pazienza che va guadagnata, mai pretesa. La strada davanti non è senza pietre, ma le stelle ricordano ogni gentilezza che estendi prima a te stesso. Cammina con dolcezza, e lascia che il tuo discernimento conquistato a fatica sia la lanterna che porti.`;

const SAMPLE_READING_ES = `Alex, nacido bajo la mano firme de Tauro, llevas una paciencia terrenal — un dono quieto de espera, de observación, de saber cuándo una cosa es verdadera. Las aguas de Escorpio de Jordan corren profundas y guardadas, y donde tu calma encuentra su profundidad, hay una tensión sagrada: el toro que se mantiene firme, el escorpión que pone a prueba todo lo que se sostiene.

Tu Venus y su Marte trazan un trígono a través de las cartas — un dono que fluye. El afecto se mueve fácilmente entre ustedes, incluso cuando las palabras no. Sin embargo, Saturno pesa sobre tu séptima casa, pidiendo a ambos una paciencia que debe ganarse, nunca exigirse. El camino por delante no está sin piedras, pero las estrellas recuerdan cada bondad que extiendes primero a ti mismo. Camina con dulzura, y deja que tu discernimiento ganado con esfuerzo sea la linterna que llevas.`;

export default function AstroPreview({ analysisTotalCount, onSubscribe }) {
  const { lang, t } = useTranslation();
  const progress = Math.min(20, analysisTotalCount || 0);
  const pct = Math.round((progress / 20) * 100);
  const sampleReading = lang === "it" ? SAMPLE_READING_IT : lang === "es" ? SAMPLE_READING_ES : SAMPLE_READING_EN;

  return localize(
    <div className="max-w-3xl mx-auto">
      <div
        className="relative rounded-2xl shadow-md overflow-hidden"
        style={{
          background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
          boxShadow: "0 4px 24px rgba(80,60,30,0.15), inset 0 0 60px rgba(180,150,100,0.12)",
        }}
      >
        {/* Scroll top curl */}
        <div
          className="h-3 rounded-t-2xl"
          style={{ background: `linear-gradient(180deg, #c9b896, ${PARCHMENT})` }}
        />

        <div className="px-6 sm:px-10 py-8">
          {/* Title */}
          <div className="flex items-center justify-center gap-2.5 mb-2">
            <Star className="w-5 h-5" style={{ color: GOLD }} />
            <h2
              className="text-2xl font-semibold tracking-tight text-center"
              style={{ fontFamily: SERIF, color: INK }}
            >
              {t("preview.title")}
            </h2>
            <Star className="w-5 h-5" style={{ color: GOLD }} />
          </div>
          <p
            className="text-sm text-center italic mb-6 max-w-xl mx-auto leading-relaxed"
            style={{ fontFamily: SERIF, color: MUTE }}
          >
            {t("preview.gift")}
          </p>

          {/* Locked notice */}
          <div
            className="flex flex-col items-center text-center gap-2 mb-6 px-5 py-4 rounded-xl"
            style={{ background: "rgba(107,90,69,0.08)", border: `1px dashed ${GOLD}` }}
          >
            <Lock className="w-5 h-5" style={{ color: SEAL }} />
            <p className="text-[15px] font-semibold" style={{ fontFamily: SERIF, color: INK }}>
              {t("preview.unlocksAt")}
            </p>
            <p className="text-sm leading-relaxed max-w-md" style={{ fontFamily: SERIF, color: MUTE }}>
              {t("preview.walkRoad", { n: 20 - progress, reckoning: 20 - progress === 1 ? t("preview.reckoningSingular") : t("preview.reckoningPlural") })}
            </p>
          </div>

          {/* Progress */}
          <div className="mb-7">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs" style={{ fontFamily: SERIF, color: MUTE }}>
                {t("preview.yourJourney")}
              </span>
              <span className="text-xs font-semibold" style={{ fontFamily: SERIF, color: INK }}>
                {progress} / 20
              </span>
            </div>
            <div
              className="h-2.5 rounded-full overflow-hidden"
              style={{ background: "rgba(107,90,69,0.15)" }}
            >
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${pct}%`,
                  background: `linear-gradient(90deg, ${GOLD}, #a8843e)`,
                }}
              />
            </div>
          </div>

          {/* The way out of the preview: the plans screen, one tap. */}
          <div className="flex justify-center mb-7">
            <PreviewSubscribeButton onClick={onSubscribe} />
          </div>

          {/* Sample reading behind a veil */}
          <div className="relative">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Sparkles className="w-4 h-4" style={{ color: GOLD }} />
              <span className="text-sm font-semibold tracking-wide" style={{ fontFamily: SERIF, color: INK }}>
                {t("preview.glimpse")}
              </span>
              <Sparkles className="w-4 h-4" style={{ color: GOLD }} />
            </div>
            <div
              className="relative rounded-xl p-5 sm:p-6 overflow-hidden"
              style={{ background: "rgba(240,230,210,0.6)", border: `1px solid ${PARCHMENT_SHADOW}` }}
            >
              <p
                className="text-[14px] leading-relaxed italic whitespace-pre-line select-none"
                style={{ fontFamily: SERIF, color: INK, filter: "blur(2.5px)", opacity: 0.7 }}
              >
                {sampleReading}
              </p>
              {/* Veil overlay */}
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{ background: "linear-gradient(180deg, rgba(240,230,210,0.35), rgba(211,191,160,0.55))" }}
              >
                <div
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full"
                  style={{
                    fontFamily: SERIF,
                    background: `radial-gradient(circle at 35% 30%, #8a4a35, ${SEAL})`,
                    color: "#f0e6d2",
                    boxShadow: "inset 0 2px 4px rgba(255,255,255,0.15), 0 3px 8px rgba(60,30,20,0.4)",
                    border: "2px solid #5a2e22",
                  }}
                >
                  <Lock className="w-4 h-4" />
                  <span className="text-sm font-semibold tracking-wide">{t("preview.sealedUntil")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll bottom curl */}
        <div
          className="h-3 rounded-b-2xl"
          style={{ background: `linear-gradient(0deg, #c9b896, ${PARCHMENT})` }}
        />
      </div>

      <p
        className="mt-6 text-center text-[10px] leading-relaxed select-none"
        style={{ color: "#b8a78a" }}
        title={t("entertainmentOnly")}
      >
        {t("entertainmentOnly")}
      </p>
    </div>
  );
}