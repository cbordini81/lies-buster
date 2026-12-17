import React from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { selectUnderCaret } from "@/lib/textSelection";
import { ShieldCheck, RotateCcw, Sparkles, Quote } from "lucide-react";
import GuestLimitNote from "@/components/GuestLimitNote";
import ReturnPasteOffer from "@/components/ReturnPasteOffer";
import PasteMessageButton from "@/components/PasteMessageButton";
import SocialProof from "@/components/SocialProof";
import AppStoreBadge from "@/components/AppStoreBadge";
import AppStorePrompt from "@/components/AppStorePrompt";
import VerdictStage from "@/components/analyze/VerdictStage";

// The analyser composed for a desktop screen.
//
// The tool and its verdict are one stage: the composer sits on the left and the
// verdict panel waits on the right from the first paint, so the person can see
// where the answer will land before they have written anything. The panel used
// to be drawn only after an analysis finished, underneath a full-width card,
// which meant the payoff was never in the same frame as the action.
//
// The phone and tablet screens are a separate composition (the one in Home), so
// nothing here is ever reached below the desktop breakpoint.
const LABEL = "block text-[12px] font-semibold uppercase tracking-[0.14em] text-gold";
// The gold ring is the only ring the field may show. The shared field styles
// underneath bring their own near-white focus-visible ring, and both were drawn
// at once — a white ring inside a gold one every time the box was clicked into.
// Naming the ring on the same focus-visible variant lets the field's own ring
// replace the shared one instead of stacking on top of it.
const FIELD =
  "w-full select-text rounded-xl border border-neutral-800 bg-neutral-800/70 px-4 text-[16px] text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/30 focus-visible:ring-offset-0";
// The one quiet button used for both "clear" and "see an example": the example
// is an alternative to typing, so it sits beside the box rather than above it.
const QUIET =
  "inline-flex items-center gap-1.5 rounded-full border border-gold/50 px-4 py-2 text-[13px] font-semibold text-gold-light transition hover:border-gold/80 hover:bg-neutral-800/60 active:scale-95 disabled:opacity-60";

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
  onSample,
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
  resultsRef,
  playClick,
}) {
  const privacy =
    lang === "it" ? "Niente di ciò che incolli qui viene condiviso con nessuno."
      : lang === "es" ? "Nada de lo que pegues aquí se comparte con nadie."
        : "Nothing you paste here is ever shared with anyone.";
  const sampleLabel =
    lang === "it" ? "Guarda un esempio"
      : lang === "es" ? "Ver un ejemplo"
        : "See an example";

  return (
    <div>
      <AppStorePrompt />

      {/* One column, one task, centred: the composer and the reading share the
          same width, so the answer arrives exactly where the question was
          asked instead of appearing in a second panel beside it. */}
      <div className="mx-auto mt-6 w-full max-w-[720px]">
        {/* The composer. */}
        <div>
          <h1 className="text-[clamp(2.25rem,3.4vw,3.5rem)] font-semibold leading-[1.05] tracking-tight text-red-500">
            {t("analyze.heading")}
          </h1>
          <p className="mt-4 max-w-[58ch] text-[18px] leading-relaxed text-neutral-400">
            {t("analyze.subheading")}
          </p>

          <Card className="mt-7 rounded-2xl border-neutral-800 bg-neutral-900 p-7 shadow-xl shadow-black/30 ring-1 ring-white/5">
            {/* The label and the count share one row, so the box below is the
                only thing being measured and nothing sits over the text. */}
            <div className="flex items-baseline justify-between gap-4">
              <label className={LABEL} htmlFor="message-text">
                {lang === "it" ? "Il messaggio da analizzare"
                  : lang === "es" ? "El mensaje que quieres analizar"
                    : "The message to analyze"}
              </label>
              <span className="text-[13px] tabular-nums text-neutral-400">
                {t("analyze.characters", { n: text.length })}
              </span>
            </div>

            {/* The message just copied in another app, offered as one tap. */}
            <ReturnPasteOffer onUse={setText} hasText={!!text.trim()} />

            <Textarea
              id="message-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              // Enter sends the message for reading, as the owner asked.
              // Shift+Enter breaks the line, and an unfinished IME composition is
              // left alone. A return that cannot send — an empty box, or a
              // reading already running — is left to do its ordinary job and
              // break the line, so the key never goes dead.
              // The same key label the phone composer uses: an iPad in
              // landscape reaches this layout, and there the return key should
              // read Send exactly as it does on the phone.
              enterKeyHint="send"
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
                if (analyzing || (guest && guestLimited) || !text.trim()) return;
                e.preventDefault();
                onAnalyze();
              }}
              // A word on a double click and the whole message on a third, done
              // here rather than left to the browser: a framed shell can swallow
              // the native gesture and leave the box holding a bare caret.
              onMouseUp={(e) => selectUnderCaret(e.currentTarget, e.detail)}
              maxLength={20000}
              placeholder={t("analyze.textPlaceholder")}
              className={`${FIELD} mt-2.5 min-h-[300px] resize-y py-5 text-[17px] leading-[1.6]`}
            />

            {/* One row under the box: clearing it, and the one-tap example. */}
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1">
                {text || result ? (
                  <button
                    type="button"
                    onClick={onReset}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-medium text-neutral-400 transition hover:text-white active:scale-95"
                  >
                    <RotateCcw className="h-4 w-4" /> {t("analyze.clear")}
                  </button>
                ) : null}
                {/* Only while the box holds something: an empty box already
                    carries the paste card above it, and two paste doors on one
                    screen is the clutter this replaced. */}
                {text.trim() ? (
                  <PasteMessageButton
                    onPaste={setText}
                    disabled={analyzing}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-medium text-neutral-400 transition hover:text-white active:scale-95 disabled:opacity-60"
                  />
                ) : null}
              </div>
              <button type="button" onClick={onSample} disabled={analyzing} className={QUIET}>
                <Sparkles className="h-3.5 w-3.5" />
                {sampleLabel}
              </button>
            </div>

            {/* Asked after the action, never before it: the message is what
                someone came to have read, and whose it is stays optional. */}
            <div className="mt-6 border-t border-neutral-800 pt-5">
              <label className="mb-2 block text-[13px] font-medium text-neutral-300" htmlFor="who-wrote">
                {t("analyze.whoWrote")}
              </label>
              <input
                id="who-wrote"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                placeholder={t("analyze.whoPlaceholder")}
                className={`${FIELD} h-[52px]`}
              />
            </div>

            {/* The visitor's allowance rides above the action it limits. */}
            {guest && guestLeft > 0 && !guestLimited && (
              <div className="mt-5 flex justify-end">
                <span className="inline-flex items-center gap-2 rounded-full border border-neutral-800 px-3 py-1.5 text-[12px] text-neutral-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  {lang === "it" ? `${guestLeft} di 3 analisi gratuite rimaste`
                    : lang === "es" ? `${guestLeft} de 3 análisis gratuitos restantes`
                      : `${guestLeft} of 3 free analyses left`}
                </span>
              </div>
            )}

            {guest && (guestLimited || guestLeft === 0) && (
              <div className="mt-5 border-t border-neutral-800 pt-5">
                <GuestLimitNote onSignIn={onSignIn} onSeePlans={onSeePlans} />
              </div>
            )}

            {/* The single filled action on the screen. Gold, because gold is the
                brand's own metal and red is kept for the wordmark and for a high
                deception score — one filled button means one obvious thing to do. */}
            <Button
              onClick={onAnalyze}
              disabled={analyzing || (guest && guestLimited)}
              className="mt-5 h-[56px] w-full rounded-xl bg-gradient-to-b from-gold-light via-gold to-gold-deep text-[17px] font-semibold text-neutral-950 shadow-lg shadow-black/40 hover:brightness-110 active:scale-[0.99] disabled:opacity-80"
            >
              <ShieldCheck className={`mr-2 h-5 w-5${analyzing ? " animate-pulse" : ""}`} />
              {analyzing
                ? lang === "it" ? "Analisi…" : lang === "es" ? "Analizando…" : "Analyzing…"
                : t("analyze.analyzeBtn")}
            </Button>

            {/* Said at the moment of hesitation, not at the top of the page where
                it was read before anything had been asked. */}
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[12px] text-neutral-500">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-500/80" />
              {privacy}
            </p>
          </Card>
        </div>

        {/* The reading: under the tool, in the same column. */}
        <div>
          <VerdictStage
            result={result}
            analyzing={analyzing}
            analyzedText={analyzedText}
            subjectName={subjectName}
            lang={lang}
            t={t}
            guest={guest}
            saving={saving}
            saved={saved}
            savedFlash={savedFlash}
            onSave={onSave}
            resultsRef={resultsRef}
          />
        </div>
      </div>

      {/* The band: proof, and the way further in. */}
      <div className="mt-20 border-t border-neutral-800 bg-neutral-900/40 py-14">
        <SocialProof layout="band">
          <Link
            to="/blog"
            onClick={() => playClick()}
            className="mt-8 inline-flex h-12 items-center rounded-full border border-gold/40 px-7 transition hover:border-gold/80 hover:bg-neutral-900 active:scale-95"
          >
            <span className="bg-gradient-to-b from-gold-light via-gold to-gold-deep bg-clip-text text-sm font-semibold tracking-tight text-transparent">
              {lang === "it" ? "Leggi il blog" : lang === "es" ? "Leer el blog" : "Read the blog"}
            </span>
          </Link>
          <div className="mt-5">
            <AppStoreBadge />
          </div>
        </SocialProof>
      </div>

      {/* One closing row, so the page ends instead of trailing off. */}
      <div className="flex items-center justify-center gap-6 py-14">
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