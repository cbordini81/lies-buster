import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { selectUnderCaret } from "@/lib/textSelection";
import { ShieldCheck, RotateCcw, History, Check, Quote, Sparkles } from "lucide-react";
import AnalysisResults from "@/components/AnalysisResults";
import FirstVisitIntro from "@/components/FirstVisitIntro";
import GuestLimitNote from "@/components/GuestLimitNote";
import SocialProof from "@/components/SocialProof";
import AppStoreBadge from "@/components/AppStoreBadge";
import AppStorePrompt from "@/components/AppStorePrompt";

// The analyser composed for a desktop screen: one wide stage where the message is
// pasted, spanning the page. There is no reading panel waiting beside it — the
// verdict simply appears underneath once Analyze is pressed. Everything that used
// to trail down the column — the count, the testimonial, the blog and the store
// badge — sits in a band of its own underneath; the tour is reached through
// About us in the header.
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
  forceIntro,
  setForceIntro,
  resultsRef,
  playClick,
  skipScrollRef,
}) {
  // The verdict lands under the stage, so a finished analysis is brought into
  // view instead of leaving the member looking at the box they already filled.
  // Only a new result scrolls; opening the screen never moves the page.
  useEffect(() => {
    if (!result || !resultsRef?.current) return;
    // A reading made on arrival leaves the page where it is: the visitor meets
    // the message and the analysis in their own order.
    if (skipScrollRef?.current) {
      skipScrollRef.current = false;
      return;
    }
    const y = resultsRef.current.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top: y, behavior: "smooth" });
  }, [result]);

  return (
    <div>
      {/* The introduction stays what it is — the landing intro, shown once to a
          member and openable again from the link under it. It is not repeated
          anywhere further down the page. */}
      <div className="mb-6">
        <FirstVisitIntro forceOpen={forceIntro} onClose={() => setForceIntro(false)} />
        <div className="flex justify-end">
          <button
            onClick={() => setForceIntro(true)}
            className="text-sm text-neutral-400 underline underline-offset-2 transition hover:text-gold"
          >
            {lang === "it" ? "Mostra di nuovo l'introduzione" : lang === "es" ? "Mostrar la introducción de nuevo" : "Show intro again"}
          </button>
        </div>
      </div>
      <AppStorePrompt />

      <h1 className="text-[clamp(2.75rem,4.4vw,4.5rem)] font-semibold leading-[1.02] tracking-tight text-amber-300">
        {t("analyze.heading")}
      </h1>
      <p className="mt-5 max-w-[62ch] text-[19px] leading-relaxed text-neutral-400">
        {t("analyze.subheading")}
      </p>
      <p className="mt-3 flex items-center gap-2 text-[14px] text-neutral-500">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500/80" />
        {lang === "it" ? "Niente di ciò che incolli qui viene condiviso con nessuno."
          : lang === "es" ? "Nada de lo que pegues aquí se comparte con nadie."
            : "Nothing you paste here is ever shared with anyone."}
      </p>


      {/* The stage: the only card asking for input, and the only filled red
          action on the screen. It takes the full width of the page. */}
      <Card className="mt-10 rounded-[20px] border-neutral-800 bg-neutral-900 p-10 shadow-xl shadow-black/30 ring-1 ring-white/5">
        {/* The welcome mat: nothing to paste yet is the most common reason to
            leave, so the app's own message is read in one tap before the box
            asks anyone for anything. It costs the visitor nothing. */}
        <Button
          onClick={onSample}
          disabled={analyzing}
          // The shared button style carries a fixed height (h-11 sm:h-9). A label
          // that wraps then has nowhere to go and spills out of the gold pill,
          // so the height is released here and only the minimum is kept: the
          // button grows to hold whatever the label needs.
          className="h-auto sm:h-auto min-h-[56px] w-full whitespace-normal rounded-xl bg-gradient-to-b from-gold-light via-gold to-gold-deep px-4 py-3 text-[16px] font-bold leading-snug text-neutral-950 shadow-lg shadow-black/40 hover:brightness-110 active:scale-[0.99] disabled:opacity-70"
        >
          <Sparkles className="mr-2 h-4 w-4" />
          {lang === "it" ? "Niente da incollare o scrivere? Guarda un esempio"
            : lang === "es" ? "¿Nada que pegar o escribir? Ver un ejemplo"
              : "Nothing to paste or write? See an example"}
        </Button>
        <p className="mt-2 text-center text-[13px] text-neutral-400">
          {lang === "it" ? "E guarda come lavoriamo."
            : lang === "es" ? "Y mira cómo trabajamos."
              : "And watch how we work."}
        </p>
        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-neutral-800" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
            {lang === "it" ? "oppure" : lang === "es" ? "o" : "or"}
          </span>
          <span className="h-px flex-1 bg-neutral-800" />
        </div>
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
          {lang === "it" ? "Il messaggio da analizzare" : lang === "es" ? "El mensaje que quieres analizar" : "The message to analyze"}
        </label>
        <Textarea
          id="message-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          // Enter sends the message for reading, as the owner asked. Shift+Enter
          // breaks the line, and an unfinished IME composition is left alone.
          // A return that cannot send — an empty box, or a reading already
          // running — is left to do its ordinary job and break the line, so the
          // key never goes dead.
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            if (analyzing || (guest && guestLimited) || !text.trim()) return;
            e.preventDefault();
            onAnalyze();
          }}
          // A word on a double click and the whole message on a third, done
          // here rather than left to the browser: a framed shell can swallow the
          // native gesture and leave the box holding a bare caret. Nothing is
          // drawn over the field to do it — the browser's own selection is kept
          // when it made one, and the word is taken at the caret when it did not.
          onMouseUp={(e) => selectUnderCaret(e.currentTarget, e.detail)}
          maxLength={20000}
          placeholder={t("analyze.textPlaceholder")}
          className={`${FIELD} mt-2.5 min-h-[340px] resize-y py-5 text-[17px] leading-[1.6]`}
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

      {/* The reading: nothing is drawn here until there is one, so the tool is
          the only thing on the screen until Analyze is pressed. */}
      <div ref={resultsRef}>
        {result && (
          <>
            <AnalysisResults result={result} text={analyzedText} subjectName={subjectName} />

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
        )}
      </div>

      {/* The band: proof, a member's own words, and the store listing. The way
          to the tour is the About us pill in the header, so it is not repeated
          down here as well. */}
      <div className="mt-20 border-t border-neutral-800 bg-neutral-900/40 py-14">
        <SocialProof layout="band">
          {/* The way to the blog takes the place the tour link used to hold;
              the tour itself now sits under About in the header. */}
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