// Expert Opinion runs on the LLM backend (McConaughey voice).
// "Why this verdict" runs on the local deterministic composer (no LLM).

import { base44 } from "@/api/base44Client";
import { composeExpertOpinion } from "./expertOpinionComposer";
import { composeWhyVerdict } from "./whyVerdictComposer";

// Local fallback used as the initial state in the share card and as a
// graceful degradation if the LLM call fails.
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
  try {
    const res = await base44.functions.invoke("expert-opinion", {
      result,
      subjectName,
      lang,
    });
    const opinionText = res?.data?.opinion || res?.opinion;
    if (opinionText) return opinionText;
    // LLM returned null (e.g. no triggered markers) — fall back to local.
    return composeExpertOpinion({
      parameters: result?.parameters || [],
      truthScore: result?.truth_score ?? 0,
      deceitScore: result?.deceit_score ?? 0,
      subjectName: subjectName || "",
      userName: "",
      lang,
    });
  } catch (e) {
    console.error("expert-opinion LLM call failed:", e);
    return composeExpertOpinion({
      parameters: result?.parameters || [],
      truthScore: result?.truth_score ?? 0,
      deceitScore: result?.deceit_score ?? 0,
      subjectName: subjectName || "",
      userName: "",
      lang,
    });
  }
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