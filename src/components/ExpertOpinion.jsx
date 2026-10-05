import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Lightbulb, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { displayName } from "@/lib/userName";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const THEMES = {
  emotionalManipulation: { label: { en: "emotional manipulation", it: "manipolazione emotiva" }, nums: [5, 24, 37, 39, 40, 36] },
  defensiveness: { label: { en: "defensiveness and evasion", it: "difensività ed evasione" }, nums: [27, 31, 32, 34, 46] },
  overAssertion: { label: { en: "over-asserted sincerity", it: "sincerità troppo rivendicata" }, nums: [26, 30, 38] },
  aggression: { label: { en: "aggression or hostility", it: "aggressività o ostilità" }, nums: [1, 16, 18, 45] },
  inconsistency: { label: { en: "internal inconsistency", it: "incoerenza interna" }, nums: [41, 42, 43, 25] },
  overExplanation: { label: { en: "over-explanation", it: "spiegazione eccessiva" }, nums: [33, 15, 17] },
  dismissiveGaslighting: { label: { en: "dismissive or gaslighting language", it: "linguaggio sminuente o gaslighting" }, nums: [47, 48, 49, 50, 10, 13] },
};

function buildFallbackOpinion(parameters, subjectName, lang) {
  const writer = subjectName?.trim() || (lang === "it" ? "chi ha scritto" : "the writer");
  const triggered = new Set((parameters || []).filter((p) => p.triggered).map((p) => p.number));
  if (triggered.size === 0) {
    return lang === "it"
      ? `Questo messaggio si legge pulito. Niente esitazioni, niente contraddizioni, nessun segno che ${writer} stia cercando di pilotare come vedi le cose — il linguaggio è diretto e coerente, e questo vale la pena notarlo. Un messaggio che non ti chiede di leggere tra le righe è un messaggio che ti affida la verità. Prendilo per quello che dice, e lascialo essere semplice.`
      : `This one reads clean. No hedging, no contradiction, no sign that ${writer} is working to steer how you see things — the language is direct and consistent, and that's worth noticing. A message that doesn't ask you to read between the lines is a message that trusts you with the truth. Take it at face value, and let it be easy.`;
  }
  const themeHits = [];
  for (const theme of Object.values(THEMES)) {
    const count = theme.nums.filter((n) => triggered.has(n)).length;
    if (count > 0) themeHits.push({ label: theme.label[lang], count });
  }
  themeHits.sort((a, b) => b.count - a.count);
  const top = themeHits.slice(0, 2).map((t) => t.label);
  const n = triggered.size;
  const lead = lang === "it"
    ? (n <= 3 ? "Un paio di segnali sottili sono emersi" : n <= 9 ? "Un leggero gruppo di segnali è apparso" : n <= 16 ? "Un pattern costante di segnali è presente" : n <= 25 ? "Un pattern forte e coordinato di segnali è presente" : n <= 32 ? "Una densità pesante di segnali è presente" : "Una concentrazione travolgente di segnali è presente")
    : (n <= 3 ? "A couple of subtle markers surfaced" : n <= 9 ? "A light cluster of markers appeared" : n <= 16 ? "A steady pattern of markers is present" : n <= 25 ? "A strong, coordinated pattern of markers is present" : n <= 32 ? "A heavy density of markers is present" : "An overwhelming concentration of markers is present");
  const body = top.length === 0
    ? (lang === "it" ? "c'è qualcosa nel wording che ti chiede di rallentare e guardare due volte." : "there's something in the wording that asks you to slow down and look twice.")
    : top.length === 1
      ? (lang === "it" ? `il segnale dominante è ${top[0]}.` : `the dominant signal is ${top[0]}.`)
      : (lang === "it" ? `i segnali dominanti sono ${top[0]} e ${top[1]}.` : `the dominant signals are ${top[0]} and ${top[1]}.`);
  return lang === "it"
    ? `${lead}, e ${body} Non è un verdetto su di te — è una lettura della strada che ${writer} sta percorrendo. Il wording sta facendo qualcosa, e ora puoi vedere cosa. Leggilo chiaro, mantieni la tua posizione, e ricorda: ciò che qualcun altro ti invia dice più di dove si trova quella persona che di dove ti trovi tu.`
    : `${lead}, and ${body} That's not a verdict on you — it's a read on the road ${writer} is traveling. The wording is doing something, and now you can see what. Read it clear, hold your ground, and remember: what someone else sends your way says more about where they are than about where you stand.`;
}

export default function ExpertOpinion({ result, subjectName }) {
  const { lang, t } = useLanguage();
  const [opinion, setOpinion] = useState(() => buildFallbackOpinion(result.parameters, subjectName, lang));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const triggeredParams = (result.parameters || []).filter((p) => p.triggered);

    const fetchPersonalized = async () => {
      let userName = "";
      try {
        const me = await base44.auth.me();
        userName = displayName(me) || me?.email?.split("@")[0] || "";
      } catch (_) {}

      const writer = subjectName?.trim() || "";
      const writerLine = writer
        ? `The person who WROTE the message being analyzed is: "${writer}". Infer whether this name is male or female and use he/she pronouns accordingly when referring to them.`
        : `The person who WROTE the message being analyzed is unknown — refer to them as "the writer" and use "they/them" pronouns.`;

      const deceitBand = result.deceit_score < 25 ? "low" : result.deceit_score <= 55 ? "moderate" : "high";

      const prompt = `Voice: Matthew McConaughey with a deception analyst's eye. Texas storyteller, surfer-philosopher, earnest without a shred of irony. Slow, deliberate tempo — let sentences breathe, let pauses do work. Concrete images over abstractions: the road, the dash, the wheel, red lights, yellow lights, greenlights, the weather you're driving through. Long sentences that build and stack detail, then snap shut on a short, plain declarative that lands like a boot on a porch. Repetition that escalates — a word said twice earns the third. Points arrive as discoveries, not lectures; you narrate toward the realization and then name it like you just saw it too. Confession in service of a lesson. Warm without being soft, grounded without being clinical. You can lean on road and light metaphors — a truthful message is a greenlight, an open road; a deceptive one has caution lights on the dash, the wipers going hard. Do NOT use catchphrases: never write "just keep livin'", "alright, alright, alright", and never open with "now look" or "look,". No "I feel", no "let's", no "we can", no therapy-speak, no "at the end of the day".

You're giving ${userName || "friend"} your honest, considered read on a message they received. This is an expert opinion on deception — part analyst, part storyteller, all heart.

The user (the person READING this, who received the message) is: ${userName || "friend"}.
${writerLine}

Verdict: ${result.truth_score >= 50 ? "leaning truthful" : "leaning deceitful"} (truth ${result.truth_score}%, deceit ${result.deceit_score}%)
Triggered markers (${triggeredParams.length}):
${triggeredParams.map((p) => `- #${p.number}: ${p.name} — ${p.detail}`).join("\n")}

Write a full, expanded expert opinion (10-15 sentences, ~220-320 words) in McConaughey's voice that:
1. Opens by addressing ${userName || "friend"} by name — settle into it slow, like you're pulling up a chair on the porch and laying the message down between you. Take a beat before you get into it.
2. Refers to the WRITER by name (if provided) or as "the writer", using the right pronouns.
3. Names the meaningful markers that fired — especially the strong phrase-based ones like "you know nothing", "don't know what you're talking about", "look, I'm sorry if", and "I heard that you" — and for each one, quote the exact phrase, then explain in plain, concrete language what that specific wording typically signals about the writer: evasion, over-compensation, defensiveness, gaslighting, inconsistency. Build each one long, then snap it shut on a short line. Take your time — this is the meat of the read, and the meat is worth chewing.
4. Step back and give the overall pattern as a discovery — what the combined signals suggest about the writer's message and state of mind. Narrate toward it, then land it: "here's what I see," "that's what the road looks like." Use "suggests", "indicates", "is consistent with" rather than "proves". End the read on a short, declarative line that sits on the page like a boot on a porch.
5. Closes with a warm, grounded reminder that separates ${userName || "friend"}'s worth from the writer's behavior. Vary the wording each time — never repeat the same closing twice. Scale the warmth by deceit:
   - Low deceit (under 25%): brief and grounded — another person's words reveal their own state, not the reader's value; the road is open, the weather's clear, let it be easy.
   - Moderate deceit (25–55%): warm — seeing the pattern clear is its own kind of strength, and the reader's worth isn't tied to the weather someone else is driving through.
   - High deceit (over 55%): deeply compassionate and uplifting — affirm the reader's steadiness, that they deserve honesty, and that what was sent their way says everything about the sender and nothing about them. Hold it like a truth you'd hand somebody on a hard day.

No lists, no headers — just the paragraph, told like a story with an analyst's eye and a Texan's cadence. Deceit band: ${deceitBand}.

LANGUAGE: ${lang === "it" ? "Write the ENTIRE opinion in Italian. Keep the same warm, deliberate, storytelling tone and cadence, but express it naturally in Italian — do not translate literally, write as an Italian storyteller would. Use Italian road and light metaphors where the English version uses Texan ones." : "Write the entire opinion in English."}`;

      try {
        const res = await base44.integrations.Core.InvokeLLM({
          prompt,
          response_json_schema: { type: "object", properties: { opinion: { type: "string" } }, required: ["opinion"] },
        });
        if (!cancelled && res?.opinion) setOpinion(res.opinion);
      } catch (_) {
        // keep deterministic fallback
      }
      if (!cancelled) setLoading(false);
    };

    if (triggeredParams.length > 0) {
      setLoading(true);
      fetchPersonalized();
    }
    return () => { cancelled = true; };
  }, [result, lang]);

  return (
    <Card className="p-5 rounded-2xl border-amber-200/70 bg-amber-50/40 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-amber-500">
          <Lightbulb className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-amber-700 flex items-center gap-1.5">
            {t("expert.label")}
            {loading && <Loader2 className="w-3 h-3 animate-spin" />}
          </p>
          <p className="mt-1 text-[15px] text-slate-700 leading-relaxed">{opinion}</p>
        </div>
      </div>
    </Card>
  );
}