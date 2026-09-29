import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Lightbulb, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { displayName } from "@/lib/userName";

const THEMES = {
  emotionalManipulation: { label: "emotional manipulation", nums: [5, 24, 37, 39, 40, 36] },
  defensiveness: { label: "defensiveness and evasion", nums: [27, 31, 32, 34, 46] },
  overAssertion: { label: "over-asserted sincerity", nums: [26, 30, 38] },
  aggression: { label: "aggression or hostility", nums: [1, 16, 18, 45] },
  inconsistency: { label: "internal inconsistency", nums: [41, 42, 43, 25] },
  overExplanation: { label: "over-explanation", nums: [33, 15, 17] },
  dismissiveGaslighting: { label: "dismissive or gaslighting language", nums: [47, 48, 49, 50, 10, 13] },
};

function buildFallbackOpinion(parameters, subjectName) {
  const writer = subjectName?.trim() || "the writer";
  const triggered = new Set((parameters || []).filter((p) => p.triggered).map((p) => p.number));
  if (triggered.size === 0) {
    return `Now this one here — this is a greenlight. The road is open. No hedging, no contradiction, no sign that ${writer} is working the wheel to steer your perception. What you see is what you get, and what you get is the truth. Just keep livin'.`;
  }
  const themeHits = [];
  for (const theme of Object.values(THEMES)) {
    const count = theme.nums.filter((n) => triggered.has(n)).length;
    if (count > 0) themeHits.push({ label: theme.label, count });
  }
  themeHits.sort((a, b) => b.count - a.count);
  const top = themeHits.slice(0, 2).map((t) => t.label);
  const n = triggered.size;
  const lead = n <= 3 ? "A couple of yellow lights flickered on the dash" : n <= 9 ? "A handful of red lights started stacking up" : n <= 16 ? "The red lights are coming steady now" : n <= 25 ? "A whole string of red lights, one after another" : n <= 32 ? "The dashboard is lit up red" : "Red lights wall to wall";
  const body = top.length === 0 ? "there's something in the wording that asks you to slow down and look twice." : top.length === 1 ? `what you're looking at is ${top[0]}.` : `what you're looking at is ${top[0]} and ${top[1]}.`;
  return `${lead}, and ${body} That's not a verdict on you — that's just the road ${writer} is on. Read it clear, keep your hands on the wheel, and keep livin'.`;
}

export default function ExpertOpinion({ result, subjectName }) {
  const [opinion, setOpinion] = useState(() => buildFallbackOpinion(result.parameters, subjectName));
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

      const prompt = `Voice: Matthew McConaughey — Texas storyteller, surfer-philosopher, earnest without irony. Slow tempo, concrete metaphors (greenlights, red lights, the road, the dashboard, the wheel), long-then-snap sentences, repetition that escalates, points that arrive as discoveries. Earnest. Warm. Never preachy, never clinical. No therapy-speak. No "I feel", no "let's", no "we can". You can say "alright", "now look", "here's the thing", "that's just the road they're on", "keep livin'".

You're giving ${userName || "friend"} your read on a message they received. This is an expert opinion on deception — but delivered like McConaughey telling a story on a porch.

The user (the person READING this, who received the message) is: ${userName || "friend"}.
${writerLine}

Verdict: ${result.truth_score >= 50 ? "leaning truthful" : "leaning deceitful"} (truth ${result.truth_score}%, deceit ${result.deceit_score}%)
Triggered markers (${triggeredParams.length}):
${triggeredParams.map((p) => `- #${p.number}: ${p.name} — ${p.detail}`).join("\n")}

Write a concise expert opinion (5-8 sentences, ~100-170 words) in McConaughey's voice that:
1. Opens by addressing ${userName || "friend"} by name — slow, warm, like he's settling into a story.
2. Refers to the WRITER by name (if provided) or as "the writer", using the right pronouns.
3. Names the meaningful markers that fired — especially the strong phrase-based ones like "you know nothing", "don't know what you're talking about", "look, I'm sorry if", and "I heard that you" — and explains in plain, concrete language what each one signals about the writer. Use the greenlight/red-light metaphor: a truthful message is a greenlight, a deceptive one is red lights on the dash.
4. Gives the overall read as a discovery — "here's what I see", "that's what the road looks like" — not a lecture.
5. Closes with a warm, McConaughey-style reminder that separates ${userName || "friend"}'s worth from the writer's road. Vary the wording. Scale the warmth by deceit:
   - Low deceit (under 25%): brief, grounded — a greenlight, the road is open, keep livin'.
   - Moderate deceit (25–55%): warm — seeing the red lights clear is its own kind of strength, and your worth isn't tied to their mask.
   - High deceit (over 55%): deeply warm and uplifting — you deserve honesty, what they sent says everything about them and nothing about you, keep your hands on the wheel and keep livin'.

No lists, no headers — just the paragraph, told like a story. Deceit band: ${deceitBand}.`;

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
  }, [result]);

  return (
    <Card className="p-5 rounded-2xl border-amber-200/70 bg-amber-50/40 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-amber-500">
          <Lightbulb className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-amber-700 flex items-center gap-1.5">
            Expert opinion
            {loading && <Loader2 className="w-3 h-3 animate-spin" />}
          </p>
          <p className="mt-1 text-[15px] text-slate-700 leading-relaxed">{opinion}</p>
        </div>
      </div>
    </Card>
  );
}