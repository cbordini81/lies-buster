import React from "react";
import { Card } from "@/components/ui/card";
import { Lightbulb } from "lucide-react";

// Maps parameter numbers to behavioral themes.
const THEMES = {
  emotionalManipulation: {
    label: "emotional manipulation",
    nums: [5, 24, 37, 39, 40, 36],
  },
  defensiveness: {
    label: "defensiveness and evasion",
    nums: [27, 31, 32, 34, 46],
  },
  overAssertion: {
    label: "over-asserted sincerity",
    nums: [26, 30, 38],
  },
  aggression: {
    label: "aggression or hostility",
    nums: [1, 16, 18, 45],
  },
  inconsistency: {
    label: "internal inconsistency",
    nums: [41, 42, 43, 25],
  },
  overExplanation: {
    label: "over-explanation",
    nums: [33, 15, 17],
  },
};

function buildOpinion(parameters) {
  const triggered = new Set((parameters || []).filter((p) => p.triggered).map((p) => p.number));
  if (triggered.size === 0) {
    return "The language here is clean and consistent — no manipulation tactics, hedging, or contradiction surfaced. Nothing in the wording suggests the writer is working to manage your perception.";
  }

  const themeHits = [];
  for (const [key, theme] of Object.entries(THEMES)) {
    const count = theme.nums.filter((n) => triggered.has(n)).length;
    if (count > 0) themeHits.push({ key, label: theme.label, count });
  }
  themeHits.sort((a, b) => b.count - a.count);

  const top = themeHits.slice(0, 2).map((t) => t.label);
  const triggeredCount = triggered.size;

  let lead;
  if (triggeredCount <= 3) {
    lead = "A few minor markers surfaced";
  } else if (triggeredCount <= 9) {
    lead = "A light cluster of markers appeared";
  } else if (triggeredCount <= 16) {
    lead = "A moderate pattern of markers is present";
  } else if (triggeredCount <= 25) {
    lead = "A strong, coordinated pattern of markers is present";
  } else if (triggeredCount <= 32) {
    lead = "A concerning density of markers is present";
  } else {
    lead = "An overwhelming concentration of markers is present";
  }

  let body;
  if (top.length === 0) {
    body = "the wording carries subtle cues that warrant a closer look.";
  } else if (top.length === 1) {
    body = `the dominant signal is ${top[0]}.`;
  } else {
    body = `the dominant signals are ${top[0]} and ${top[1]}.`;
  }

  return `${lead}, and ${body}`;
}

export default function ExpertOpinion({ result }) {
  const opinion = buildOpinion(result.parameters);
  return (
    <Card className="p-5 rounded-2xl border-amber-200/70 bg-amber-50/40 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-amber-500">
          <Lightbulb className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-amber-700">Expert opinion</p>
          <p className="mt-1 text-[15px] text-slate-700 leading-relaxed">{opinion}</p>
        </div>
      </div>
    </Card>
  );
}