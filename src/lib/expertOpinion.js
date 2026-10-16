// Client-side expert opinion + why-verdict helpers.
// Both composers are deterministic and local — no LLM, no backend call.
// Used by the share card and PDF export, which need the text as a promise
// (they await it in async flows).

import { composeExpertOpinion } from "./expertOpinionComposer";
import { composeWhyVerdict } from "./whyVerdictComposer";

export function buildFallbackOpinion(parameters, subjectName, lang) {
  return composeExpertOpinion({
    parameters: parameters || [],
    truthScore: 0,
    deceitScore: 0,
    subjectName: subjectName || "",
    userName: "",
    lang,
  });
}

export async function fetchExpertOpinion(result, subjectName, lang) {
  return composeExpertOpinion({
    parameters: result?.parameters || [],
    truthScore: result?.truth_score ?? 0,
    deceitScore: result?.deceit_score ?? 0,
    subjectName: subjectName || "",
    userName: "",
    lang,
  });
}

export async function fetchWhyVerdict(result, lang) {
  return composeWhyVerdict({
    text: result?.text || "",
    parameters: result?.parameters || [],
    verdict: result?.truth_score >= 50 ? "truthful" : "deceitful",
    deceitScore: result?.deceit_score ?? 0,
    truthScore: result?.truth_score ?? 0,
    lang,
  });
}