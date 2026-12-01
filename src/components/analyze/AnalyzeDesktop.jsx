import React from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ShieldCheck, RotateCcw, History, Check, Quote } from "lucide-react";
import AnalysisResults from "@/components/AnalysisResults";
import ResultPlaceholder from "@/components/analyze/ResultPlaceholder";
import FirstVisitIntro from "@/components/FirstVisitIntro";
import GuestLimitNote from "@/components/GuestLimitNote";
import SocialProof from "@/components/SocialProof";
import TourLink from "@/components/analyze/TourLink";
import AppStoreBadge from "@/components/AppStoreBadge";
import AppStorePrompt from "@/components/AppStorePrompt";
import InspirationFeed from "@/components/InspirationFeed";

// The analyser composed for a desktop screen: a wide stage where the message is
// pasted, and a reading panel beside it that stays in view while the page moves.
// Everything that used to trail down one column — the count, the testimonial,
// the tour, the store badge, the blog and the FAQ — sits in a band of its own
// underneath, so the tool is the first and only thing asking for attention.
//
// The phone and tablet screens are a separate composition (the one in Home), so
// nothing here is ever reached below the desktop breakpoint.
const LABEL = "block text-[12px] font-semibold uppercase tracking-[0.14em] text-gold";
const FIELD =
  "w-full rounded-xl border border-neutral-800 bg-neutral-800/70 px-4 text-[16px] text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-gold/30";

export default function AnalyzeDesktop({
  lang,
  t,
  text,
  setText,
  subjectName,
  setSubjectName,
  result,
  analyzedText,
  analyzing,
  onAnalyze,
  onReset,
  guest,
  guestLeft,
  guestLimited,
  onSignIn,
  onSeePlans,
  saving,
  saved,
  savedFlash,
  onSave,
  showFeed,
  setShowFeed,
  forceIntro,
  setForceIntro,
  resultsRef,
  playClick,
}) {
  return (
    <div>
      {/* The workbench: stage on the left, reading on the right. */}
      <div className="grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-start gap-14">
        <div>
          <h1 className="text-[clamp(2.75rem,4.4vw,4.5rem)] font-semibold leading-[1.02] tracking-tight text-white">
            {t("analyze.heading")}
          </h1>
          <p className="mt-5 max-w-[52ch] text-[19px] leading-relaxed text-neutral-400">
            {t("analyze.subheading")}
          </p>

          {/* The stage: the only card asking for input, and the only filled red
              action on the screen. */}
          <Card className="mt-12 rounded-[20px] border-neutral-800 bg-neutral-900 p-10 shadow-xl shadow-black/30 ring-1 ring-white/5">
            <label className={LABEL} htmlFor="who-wrote">
              {t("analyze.whoWrote")}
            </label>
            <input
              id="who-wrote"
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              placeholder={t("analyze.whoPlaceholder")}
              className={`${FIELD} mt-2.5 h-[52px]`}
            />

            <label className={`${LABEL} mt-7`} htmlFor="message-text">
              {lang === "it" ? "Il messaggio da leggere" : lang === "es" ? "El mensaje que quieres leer" : "The message to read"}
            </label>
            <Textarea
              id="message-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={20000}
              placeholder={t("analyze.textPlaceholder")}
              className={`${FIELD} mt-2.5 min-h-[320px] resize-none py-5 text-[17px] leading-[1.6]`}
            />

            <div className="mt-3 flex items-center justify-between">
              <span className="text-[13px] tabular-nums text-neutral-400">
                {t("analyze.characters", { n: text.length })}
              </span>
              {(text || result) && (
                <Button variant="ghost" size="sm" onClick={onReset} className="text-neutral-400 hover:text-white">
                  <RotateCcw className="w-4 h-4 mr-1.5" /> {t("analyze.clear")}
                </Button>
              )}
            </div>

            <Button
              onClick={onAnalyze}
              disabled={analyzing || (guest && guestLimited)}
              className="mt-4 h-[60px] w-full rounded-xl bg-red-600 text-[17px] font-semibold text-white shadow-lg shadow-red-900/30 hover:bg-red-500 active:scale-[0.99] disabled:bg-red-600 disabled:text-white disabled:opacity-80"
            >
              <ShieldCheck className={`w-5 h-5 mr-2${analyzing ? " animate-pulse" : ""}`} />
              {analyzing ? (lang === "it" ? "Analisi…" : lang === "es" ? "Analizando…" : "Analyzing…") : t("analyze.analyzeBtn")}
            </Button>

            {!text.trim() && !analyzing && !(guest && guestLimited) && (
              <p className="mt-3 text-center text-sm text-amber-300">{t("analyze.emptyHint")}</p>
            )}

            {/* The guest's allowance rides on the card's own bottom edge rather
                than stacking another block under the button. */}
            {guest && guestLeft > 0 && !guestLimited && (
              <div className="mt-6 flex items-center gap-2 border-t border-neutral-800 pt-4 text-sm text-neutral-300">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                {lang === "it" ? `${guestLeft} di 2 analisi gratuite rimaste`
                  : lang === "es" ? `${guestLeft} de 2 análisis gratuitos restantes`
                    : `${guestLeft} of 2 free analyses left`}
              </div>
            )}

            {guest && (guestLimited || guestLeft === 0) && (
              <div className="mt-6 border-t border-neutral-800 pt-4">
                <GuestLimitNote onSignIn={onSignIn} onSeePlans={onSeePlans} />
              </div>
            )}
          </Card>

          {/* What the tool is, as a quiet strip under it instead of a card above
              it that pushed the paste box off the first screen. */}
          <div className="mt-6 border-t border-neutral-800 pt-6">
            <div className="flex items-start justify-between gap-6">
              <div className="min-w-0 flex-1">
                <FirstVisitIntro forceOpen={forceIntro} onClose={() => setForceIntro(false)} flat />
              </div>
              <button
                onClick={() => setForceIntro(true)}
                className="shrink-0 text-sm text-neutral-400 underline underline-offset-2 transition hover:text-gold"
              >
                {lang === "it" ? "Mostra di nuovo l'introduzione" : lang === "es" ? "Mostrar la introducción de nuevo" : "Show intro again"}
              </button>
            </div>
            <AppStorePrompt />
          </div>
        </div>

        {/* The reading: beside the tool, and pinned there until a result is tall
            enough that pinning would hide the bottom of it. */}
        <div ref={resultsRef} className={result ? "" : "sticky top-[100px] self-start"}>
          {result ? (
            <>
              <AnalysisResults result={result} text={analyzedText} subjectName={subjectName} />

              <div className="mt-4 flex justify-center">
                <button
                  onClick={() => setShowFeed((s) => !s)}
                  className="flex items-center gap-2 rounded-full border border-neutral-700 bg-neutral-800 px-5 py-2 text-sm font-medium text-neutral-300 shadow-sm transition hover:border-neutral-600 hover:text-white"
                >
                  <Quote className="w-4 h-4" />
                  {showFeed ? (lang === "it" ? "Nascondi" : "Hide") : (lang === "it" ? "Per te" : "For you")}
                </button>
              </div>

              {showFeed && <InspirationFeed text={text} result={result} />}

              <div className="mt-3 flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onSave}
                  disabled={saving || saved}
                  className="rounded-full border-neutral-700 text-neutral-300 hover:text-white"
                >
                  {saved ? <Check className="w-4 h-4 mr-1.5 text-emerald-600" /> : <History className="w-4 h-4 mr-1.5" />}
                  {guest
                    ? (lang === "it" ? "Accedi per salvare" : lang === "es" ? "Inicia sesión para guardar" : "Sign in to save")
                    : saving ? t("analyze.saving") : saved ? t("analyze.savedToHistory") : t("analyze.saveToHistory")}
                </Button>
              </div>

              {savedFlash && (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-emerald-400 animate-in fade-in">
                  <Check className="w-3.5 h-3.5" /> {t("analyze.savedFlash")}
                </p>
              )}
            </>
          ) : (
            <ResultPlaceholder />
          )}
        </div>
      </div>

      {/* The band: proof, a member's own words, and the way further in. */}
      <div className="mt-24 border-t border-neutral-800 bg-neutral-900/40 py-14">
        <SocialProof layout="band">
          <TourLink />
          <div className="mt-8">
            <AppStoreBadge />
          </div>
        </SocialProof>
      </div>

      {/* One closing row, so the page ends instead of trailing off. */}
      <div className="flex items-center justify-between gap-6 py-14">
        <Link
          to="/blog"
          onClick={() => playClick()}
          className="inline-flex h-12 items-center rounded-full border border-gold/40 px-7 transition hover:border-gold/80 hover:bg-neutral-900 active:scale-95"
        >
          <span className="bg-gradient-to-b from-gold-light via-gold to-gold-deep bg-clip-text text-sm font-semibold tracking-tight text-transparent">
            {lang === "it" ? "Leggi il blog" : lang === "es" ? "Leer el blog" : "Read the blog"}
          </span>
        </Link>
        <Link
          to="/faq"
          className="inline-flex items-center gap-1.5 text-sm text-neutral-400 transition-colors hover:text-gold"
        >
          <Quote className="w-4 h-4" />
          {lang === "it"
            ? "Domande frequenti sull'analisi dei messaggi"
            : lang === "es"
              ? "Preguntas frecuentes sobre el análisis de mensajes"
              : "Frequently asked questions about message analysis"}
        </Link>
      </div>
    </div>
  );
}