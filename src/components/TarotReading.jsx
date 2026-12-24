import React, { useState, useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Loader2, RotateCcw, Layers } from "lucide-react";
import { Image } from "@/components/ui/image";
import { base44 } from "@/api/base44Client";
import { SPREADS, DECKS, DECK_OPTIONS, drawCards } from "@/lib/tarotDeck";
import TarotCardFace from "@/components/tarot/TarotCardFace";
import { useLanguage, useTranslation } from "@/lib/i18n/LanguageContext";
import AmbientMusic from "@/components/AmbientMusic";
import { positionLabel, orientationLabel, cardName } from "@/lib/tarotLabels";
import { isGibberish } from "@/lib/tarotGibberish";
import { playClickSound } from "@/lib/clickSound";
import { playBreathSound } from "@/lib/breathSound";

// The panel the whole reading sits on is a pale silver marble with violet veins
// running through it. The reader cards stay plain white on top of it, so the
// faces read cleanly against the stone.
const PANEL_STONE = "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/84604c8f83b7151a57df9c06f4490776_generated_image.png";

// The card meanings and the reader voices are the better part of a megabyte,
// and nothing on this screen needs them until a card is actually drawn. They
// are fetched as the tab opens — while the question is being written — so the
// table, the decks and the spreads appear at once and the reading still lands
// the moment the draw returns.
let tarotLibrary = null;
function loadTarotLibrary() {
  if (!tarotLibrary) {
    tarotLibrary = import("@/lib/tarotReading").catch((error) => {
      // A failed fetch must not be remembered: the next draw tries again.
      tarotLibrary = null;
      throw error;
    });
  }
  return tarotLibrary;
}

const SPREAD_OPTIONS = [
{ key: "one", labelKey: "tarot.spread.one", descKey: "tarot.spread.one.desc", icon: "✦" },
{ key: "three", labelKey: "tarot.spread.three", descKey: "tarot.spread.three.desc", icon: "✦✦✦" },
{ key: "celtic", labelKey: "tarot.spread.celtic", descKey: "tarot.spread.celtic.desc", icon: "✦✦✦✦✦" }];


export default function TarotReading() {
  const { lang } = useLanguage();
  const { t } = useTranslation();
  const [question, setQuestion] = useState("");
  const [deck, setDeck] = useState("riderwaite");
  const [spread, setSpread] = useState("one");
  const [drawn, setDrawn] = useState(null);
  const [reading, setReading] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [followUpQuestion, setFollowUpQuestion] = useState("");
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [followUpResult, setFollowUpResult] = useState(null);
  const [followUpError, setFollowUpError] = useState("");

  // Fetched the moment the tab opens, so it is already there when the draw is made.
  useEffect(() => {
    loadTarotLibrary().catch(() => {});
  }, []);

  const playDrawChime = () => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const now = ctx.currentTime;

      // master with soft reverb-like decay
      const master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);

      // ascending mystical arpeggio — C5 E5 G5 B5 C6
      const arp = [523.25, 659.25, 783.99, 987.77, 1046.5];
      arp.forEach((freq, i) => {
        const t = now + i * 0.1;
        // warm fundamental (sine) + shimmer harmonic (triangle)
        [
        { type: "sine", mul: 1, vol: 0.16 },
        { type: "triangle", mul: 2, vol: 0.05 }].
        forEach(({ type, mul, vol }) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          osc.frequency.value = freq * mul;
          gain.gain.setValueAtTime(0, t);
          gain.gain.linearRampToValueAtTime(vol, t + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
          osc.connect(gain).connect(master);
          osc.start(t);
          osc.stop(t + 0.75);
        });
      });

      // twinkling sparkle tail — high bell notes
      const sparkle = [1568, 2093, 2637];
      sparkle.forEach((freq, i) => {
        const t = now + 0.55 + i * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.08, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
        osc.connect(gain).connect(master);
        osc.start(t);
        osc.stop(t + 1.15);
      });

      setTimeout(() => ctx.close(), 2200);
    } catch (e) {

      // ignore audio errors
    }};

  const draw = async () => {
    if (!question.trim()) return;
    playDrawChime();
    setLoading(true);
    setError("");
    setReading(null);
    setFollowUpQuestion("");
    setFollowUpLoading(false);
    setFollowUpResult(null);
    setFollowUpError("");

    // Keyboard mashing is not a question. The cards answer it with The Fool and
    // nothing is spent, gated or saved.
    if (isGibberish(question)) {
      const deckCards = DECKS[deck]?.cards || [];
      const fool = deckCards.find((c) => /fool|mat\b/i.test(c.name)) || deckCards[0];
      setDrawn({
        spread,
        deck,
        cards: [{ ...fool, orientation: "upright", position: SPREADS[spread].positions[0] }]
      });
      setReading({ overview: t("tarot.fool.overview"), cards: [], guidance: "" });
      setLoading(false);
      return;
    }

    const def = SPREADS[spread];
    const cards = drawCards(deck, def.count).map((c, i) => ({
      ...c,
      position: def.positions[i]
    }));
    setDrawn({ spread, deck, cards });

    try {
      // The gate and the card library are fetched together: the subscription is
      // verified while the readings download, so neither waits on the other.
      const [, { composeReading }] = await Promise.all([
        // Server-side premium gate — verifies subscription before composing.
        base44.functions.invoke("tarot-reading", {
          question: question.trim(),
          spreadType: spread,
          deckKey: deck,
          cards,
          lang
        }),
        loadTarotLibrary(),
      ]);
      // Compose the reading locally from the pre-written library — no LLM call.
      const data = composeReading(question.trim(), deck, spread, cards, lang);
      setReading(data);
      try {
        await base44.entities.TarotReading.create({
          question: question.trim(),
          deck,
          spread,
          cards: cards.map((c) => ({ name: c.name, position: c.position, orientation: c.orientation })),
          overview: data?.overview || "",
          guidance: data?.guidance || "",
          interpretation_cards: Array.isArray(data?.cards) ? data.cards : []
        });
      } catch (e) {

        // reading still displayed even if save fails
      }} catch (e) {
      // A refused gate is a subscription state, not a system fault — say so
      // instead of showing the raw "Request failed with status code 403".
      const status = e?.response?.status || e?.status;
      // A visitor has no account yet. That is a door, not a fault, so it is
      // said in their own words instead of the raw "status code 401".
      if (status === 401) {
        setError(lang === "it" ? "Crea un account per la tua prima lettura." : lang === "es" ? "Crea una cuenta para tu primera tirada." : "Create an account for your first reading.");
      } else {
        setError(status === 403 ? t("gate.subscribeToContinue") : e?.message || t("tarot.error"));
      }
    }
    setLoading(false);
  };

  const reset = () => {
    setQuestion("");
    setDrawn(null);
    setReading(null);
    setError("");
    setFollowUpQuestion("");
    setFollowUpLoading(false);
    setFollowUpResult(null);
    setFollowUpError("");
  };

  // Each reader has their own voice, so the reading in front of the user belongs
  // to the one who gave it. Choosing another takes it off the table: a new
  // question is asked of the new reader, never answered by the old reading.
  const chooseDeck = (key) => {
    // Every press on a reader answers with the app's press sound, the same click
    // the Analyze button plays — even when the reader is the one already chosen.
    playClickSound();
    if (key === deck) return;
    setDeck(key);
    setDrawn(null);
    setReading(null);
    setError("");
    setFollowUpQuestion("");
    setFollowUpLoading(false);
    setFollowUpResult(null);
    setFollowUpError("");
  };

  // Choosing a spread answers with a breath of sound, far softer than the press
  // sound — a visitor should almost wonder whether they heard anything at all.
  const chooseSpread = (key) => {
    playBreathSound();
    setSpread(key);
  };

  const askFollowUp = async () => {
    if (!followUpQuestion.trim() || !drawn) return;
    setFollowUpLoading(true);
    setFollowUpError("");
    setFollowUpResult(null);

    // Keyboard mashing in the follow-up gets the same answer as in the first
    // question: the Wheel of Fortune turns instead of a real card, and nothing
    // is spent, gated or saved.
    if (isGibberish(followUpQuestion)) {
      const deckCards = DECKS[drawn.deck]?.cards || [];
      // The angel deck has no Wheel of Fortune, so the joke card comes from the
      // Rider-Waite deck there rather than turning into some other card.
      const wheel =
        deckCards.find((c) => /wheel|fortune|roue/i.test(c.name)) ||
        DECKS.riderwaite.cards.find((c) => /wheel of fortune/i.test(c.name)) ||
        deckCards[0];
      setFollowUpResult({
        card: { ...wheel, orientation: "upright" },
        tag: t("tarot.wheel.tag"),
        interpretation: "",
      });
      setFollowUpLoading(false);
      return;
    }

    const extra = drawCards(drawn.deck, 1)[0];

    try {
      // The gate and the card library are fetched together, as for a full reading.
      const [, { composeFollowUp }] = await Promise.all([
        // Server-side premium gate for the follow-up as well.
        base44.functions.invoke("tarot-reading", {
          followUp: true,
          question: question.trim(),
          followUpQuestion: followUpQuestion.trim(),
          deckKey: drawn.deck,
          card: extra,
          context: {
            overview: reading?.overview || "",
            cards: Array.isArray(reading?.cards) ? reading.cards : [],
            guidance: reading?.guidance || "",
          },
          lang,
        }),
        loadTarotLibrary(),
      ]);
      // Compose the follow-up locally — no LLM call.
      const data = composeFollowUp(
        question.trim(),
        followUpQuestion.trim(),
        extra,
        {
          overview: reading?.overview || "",
          cards: Array.isArray(reading?.cards) ? reading.cards : [],
          guidance: reading?.guidance || "",
        },
        drawn.deck,
        lang
      );
      setFollowUpResult({ card: extra, interpretation: data.interpretation || "" });
    } catch (e) {
      const status = e?.response?.status || e?.status;
      setFollowUpError(status === 403 ? t("gate.subscribeToContinue") : e?.message || t("tarot.followUpError"));
    }
    setFollowUpLoading(false);
  };

  const isAngel = deck === "angel";

  return localize(
    <div>
      <div className="mb-7">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-3xl font-semibold tracking-tight text-violet-500 leading-tight flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-violet-500" /> {t("tarot.heading")}
          </h2>
          <AmbientMusic track="tarot" tone="dark" />
        </div>
        <p className="mt-2 text-slate-500 dark:text-slate-400 text-[15px] italic leading-relaxed">
          {t("tarot.subheading")}
        </p>
      </div>

      {/* The reading is a card laid on the table, so its surfaces stay light in
          both themes — on a phone set to dark the dark-on-dark text was
          unreadable. */}
      <Card
        style={{ backgroundImage: `url(${PANEL_STONE})`, backgroundSize: "cover", backgroundPosition: "center" }}
        className="p-5 shadow-sm border-slate-200/80 rounded-2xl bg-[#e6e3ee]">
        <Textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={t("tarot.questionPlaceholder")}
          className="min-h-[50px] resize-y border-0 focus-visible:ring-0 font-quote text-[15px] leading-snug text-slate-800 placeholder:text-slate-400 placeholder:italic" />
        

        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> {t("tarot.readerLabel")}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {DECK_OPTIONS.map((opt) =>
            <button
              key={opt.key}
              onClick={() => chooseDeck(opt.key)}
              className={`text-left rounded-xl border overflow-hidden transition bg-white ${deck === opt.key ? "border-violet-500 ring-2 ring-violet-300/60" : "border-[#cdc7de] hover:border-violet-400"}`}>
              
                <div className="relative h-16 sm:h-24 w-full bg-slate-100">
                  <Image
                    src={opt.key === "thoth" ? "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/deff76189_davinci_portrait_of_a_mystical_looking_woman_holding_tarot.png" : opt.key === "marseille" ? "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/6a717de0b_davinci_portrait_of_an_sweet_older_woman_holding_a_pedulum.png" : opt.key === "angel" ? "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/632d366ba_davinci_image_1791549852445.png" : "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/91027de54_davinci_portait_of_a_very_handsome_man_with_dark_features_.png"}
                    alt={opt.label}
                    className="w-full h-full"
                    fittingType="fill"
                    focalPointY={opt.key === "angel" ? 0 : undefined}
                  />
                </div>
                <div className="p-1.5 sm:p-2.5">
                  <span className="text-[11px] sm:text-sm font-semibold text-slate-800 leading-tight block">{opt.label}</span>
                  <p className="text-[10px] sm:text-xs text-slate-600 mt-0.5 leading-snug hidden sm:block">{t(`tarot.deck.${opt.key}`)}</p>
                </div>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" /> {t("tarot.spreadLabel")}
          </p>
          <div className="grid sm:grid-cols-3 gap-2.5">
            {SPREAD_OPTIONS.map((opt) =>
            <button
              key={opt.key}
              onClick={() => chooseSpread(opt.key)}
              className={`text-left rounded-xl border p-3.5 transition ${spread === opt.key ? "border-violet-400 bg-violet-50 ring-1 ring-violet-200" : "border-slate-200 bg-white hover:border-slate-300"}`}>
              
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800">{t(opt.labelKey)}</span>
                  <span className="text-violet-400 text-xs tracking-tight">{opt.icon}</span>
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-snug">{t(opt.descKey)}</p>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100">
          <span className="text-xs text-slate-400">{t("analyze.characters", { n: question.length })}</span>
          <div className="flex items-center gap-2">
            {(question || drawn) &&
            <Button variant="ghost" size="sm" onClick={reset} className="text-slate-500 hover:text-slate-900">
                <RotateCcw className="w-4 h-4 mr-1.5" /> {t("analyze.clear")}
              </Button>
            }
            <Button onClick={draw} disabled={!question.trim() || loading} className="bg-violet-600 hover:bg-violet-700 text-white rounded-full">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
              {loading ? t("tarot.drawing") : t("tarot.draw")}
            </Button>
          </div>
        </div>
      </Card>

      {error && <p className="mt-4 text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {drawn &&
      <div className="mt-6 space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-500">
          {/* Drawn cards */}
          <Card className="p-5 rounded-2xl border-slate-200/80 shadow-sm bg-white">
            <h4 className="text-sm font-semibold text-slate-700 mb-4">
              {t("tarot.yourDraw")} — {DECKS[drawn.deck]?.label} · {t(`tarot.spread.${drawn.spread}`)}
            </h4>
            <div className={`grid gap-3 ${drawn.cards.length <= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-5"}`}>
              {drawn.cards.map((c, i) =>
            <div key={i} className="rounded-xl border border-violet-100 bg-white p-3 text-center">
                  <p className="text-[10px] uppercase tracking-wide text-violet-500 font-semibold leading-tight min-h-[28px]">{positionLabel(c.position, lang)}</p>
                  <TarotCardFace card={c} />
                  <p className="text-sm font-semibold text-slate-800 leading-tight">{cardName(c.name, lang)}</p>
                  <p className={`text-[11px] mt-0.5 font-medium ${c.orientation === "reversed" ? "text-rose-500" : "text-emerald-600"}`}>
                    {orientationLabel(c.orientation, lang)}
                  </p>
                </div>
            )}
            </div>
          </Card>

          {/* Interpretation */}
          {loading && !reading &&
            <Card className="p-8 rounded-2xl border-violet-200/70 bg-white shadow-sm">
              <div className="flex flex-col items-center gap-4">
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <span className="absolute inset-0 rounded-full bg-violet-400/20 animate-ping" />
                  <span className="absolute inset-2 rounded-full bg-violet-500/25 animate-pulse" />
                  <Sparkles className="relative w-7 h-7 text-violet-600 animate-pulse" />
                </div>
                <p className="text-[15px] font-medium text-violet-700 tracking-wide animate-pulse">{t("tarot.tuning")}</p>
              </div>
            </Card>
          }
          {reading &&
        <>
              {/* A solid violet panel, not a translucent one: violet-50 at 30%
                  let the dark page straight through and turned this card into a
                  grey box holding dark-violet text. The surface is fixed here and
                  the words are set in the bright end of the same purple, so the
                  overview reads at a glance in either theme. */}
              <Card className="p-5 rounded-2xl border-violet-500/40 bg-violet-950 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-violet-300 mb-2">{t("tarot.overview")}</p>
                <p className="text-[15px] leading-relaxed text-violet-100">{reading.overview}</p>
              </Card>

              <div className="space-y-2.5">
                {Array.isArray(reading.cards) && reading.cards.map((c, i) =>
            <Card key={i} className="p-4 rounded-xl border-slate-200/80 shadow-sm bg-white">
                    <div className="flex items-baseline gap-2 mb-1.5">
                      <span className="text-xs font-semibold text-violet-600">{positionLabel(c.position, lang)}</span>
                      <span className="text-sm font-semibold text-slate-800">{cardName(c.name, lang)}</span>
                      <span className={`text-[11px] font-medium ${c.orientation === "reversed" ? "text-rose-500" : "text-emerald-600"}`}>({orientationLabel(c.orientation, lang)})</span>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-600">{c.interpretation}</p>
                  </Card>
            )}
              </div>

              {reading.guidance &&
          <Card className="p-5 rounded-2xl border-violet-200/70 bg-white shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-violet-600 mb-2">{t("tarot.guidance")}</p>
                  <p className="text-[15px] leading-relaxed text-slate-600">{reading.guidance}</p>
                </Card>
          }

              {/* Follow-up: ask one more question, draw one more card */}
              {!followUpResult && !followUpLoading &&
                <Card className="p-5 rounded-2xl border-violet-200/70 bg-white shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-violet-600 mb-2">{t("tarot.followUpTitle")}</p>
                  <p className="text-sm text-violet-800 mb-3 leading-relaxed">{t("tarot.followUpHint")}</p>
                  <Textarea
                    value={followUpQuestion}
                    onChange={(e) => setFollowUpQuestion(e.target.value)}
                    placeholder={t("tarot.followUpPlaceholder")}
                    className="min-h-[70px] resize-y border border-slate-200 focus-visible:ring-violet-200 text-[15px] leading-relaxed text-slate-800 placeholder:text-slate-400"
                  />
                  <div className="flex justify-end mt-3">
                    <Button onClick={askFollowUp} disabled={!followUpQuestion.trim()} className="bg-violet-600 hover:bg-violet-700 text-white rounded-full">
                      <Sparkles className="w-4 h-4 mr-2" /> {t("tarot.followUpDraw")}
                    </Button>
                  </div>
                  {followUpError && <p className="mt-3 text-sm text-rose-600 dark:text-rose-400">{followUpError}</p>}
                </Card>
              }

              {followUpLoading &&
                <Card className="p-8 rounded-2xl border-violet-200/70 bg-white shadow-sm">
                  <div className="flex flex-col items-center gap-4">
                    <div className="relative w-16 h-16 flex items-center justify-center">
                      <span className="absolute inset-0 rounded-full bg-violet-400/20 animate-ping" />
                      <span className="absolute inset-2 rounded-full bg-violet-500/25 animate-pulse" />
                      <Sparkles className="relative w-7 h-7 text-violet-600 animate-pulse" />
                    </div>
                    <p className="text-[15px] font-medium text-violet-700 tracking-wide animate-pulse">{t("tarot.tuning")}</p>
                  </div>
                </Card>
              }

              {followUpResult &&
                <Card className="p-5 rounded-2xl border-violet-200/70 bg-white shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-violet-600 mb-3">{t("tarot.followUpCard")}</p>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex flex-col items-center sm:w-32 shrink-0">
                      <TarotCardFace card={followUpResult.card} />
                      <p className="text-sm font-semibold text-slate-800 leading-tight mt-1 text-center">{cardName(followUpResult.card.name, lang)}</p>
                      <p className={`text-[11px] mt-0.5 font-medium ${followUpResult.card.orientation === "reversed" ? "text-rose-500" : "text-emerald-600"}`}>
                        {orientationLabel(followUpResult.card.orientation, lang)}
                      </p>
                    </div>
                    <div className="flex-1">
                      {followUpResult.tag &&
                        <p className="text-sm italic leading-relaxed text-violet-700">{followUpResult.tag}</p>
                      }
                      {followUpResult.interpretation &&
                        <p className="text-sm leading-relaxed text-slate-600">{followUpResult.interpretation}</p>
                      }
                    </div>
                  </div>
                </Card>
              }
            </>
        }
        </div>
      }
    </div>
  );
}