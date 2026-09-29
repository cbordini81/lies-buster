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
    return `The language here is clean and consistent — no manipulation tactics, hedging, or contradiction surfaced. Nothing in the wording suggests ${writer} is working to manage your perception.`;
  }
  const themeHits = [];
  for (const theme of Object.values(THEMES)) {
    const count = theme.nums.filter((n) => triggered.has(n)).length;
    if (count > 0) themeHits.push({ label: theme.label, count });
  }
  themeHits.sort((a, b) => b.count - a.count);
  const top = themeHits.slice(0, 2).map((t) => t.label);
  const n = triggered.size;
  const lead = n <= 3 ? "A few minor markers surfaced" : n <= 9 ? "A light cluster of markers appeared" : n <= 16 ? "A moderate pattern of markers is present" : n <= 25 ? "A strong, coordinated pattern of markers is present" : n <= 32 ? "A concerning density of markers is present" : "An overwhelming concentration of markers is present";
  const body = top.length === 0 ? "the wording carries subtle cues that warrant a closer look." : top.length === 1 ? `the dominant signal is ${top[0]}.` : `the dominant signals are ${top[0]} and ${top[1]}.`;
  return `${lead}, and ${body}`;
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

      const prompt = `You are a calm, compassionate deception-analysis expert writing a short, personalized expert opinion for a user of the "Lies Buster" app.

The user (the person READING this opinion, who received the message) is: ${userName || "friend"}.
${writerLine}

Verdict: ${result.truth_score >= 50 ? "leaning truthful" : "leaning deceitful"} (truth ${result.truth_score}%, deceit ${result.deceit_score}%)
Triggered markers (${triggeredParams.length}):
${triggeredParams.map((p) => `- #${p.number}: ${p.name} — ${p.detail}`).join("\n")}

Write a concise, personalized expert opinion (4-6 sentences, ~80-140 words) that:
1. Addresses the READER (${userName || "friend"}) by name — they are the recipient, NOT the writer.
2. Refers to the WRITER by name (if provided) or as "the writer", using the appropriate pronouns.
3. Names ALL the meaningful markers that fired (not just 1-2), especially the strong phrase-based ones like "you know nothing", "don't know what you're talking about", "look, I'm sorry if", and "I heard that you" — explain in plain language what each typically signals about the writer.
4. Gives a short, warm read on what the overall pattern suggests about the writer's message.
5. Ends with a gentle, compassionate reminder — but DO NOT use the exact phrase "this behavior is a reflection of their own current state of mind and does not diminish your worth." Vary the wording each time. The higher the deceit score, the warmer and more uplifting this closing should be:
   - Low deceit (under 25%): a brief, grounded note that another person's words reveal their own state, not the reader's value.
   - Moderate deceit (25–55%): a warm reminder that the reader's worth is untouched by someone else's distortion, and that seeing it clearly is its own quiet strength.
   - High deceit (over 55%): a deeply compassionate, uplifting close — affirm the reader's steadiness, that they deserve honesty, and that what was sent to them says everything about the sender and nothing about them.

Tone: empathetic, grounded, never alarmist. No lists, no headers — just the paragraph.`;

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