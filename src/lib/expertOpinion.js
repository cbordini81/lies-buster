// Expert Opinion runs on the LLM backend (McConaughey voice) and only for a
// member with an active plan. There is no locally written substitute: the
// backend refuses everyone else, and a failed call leaves the section out
// instead of filling it with prewritten text.
// "Why this verdict" runs on the local deterministic composer (no LLM).

import { base44 } from "@/api/base44Client";
import { visitorId } from "@/lib/visitorTracking";
import { composeWhyVerdict } from "./whyVerdictComposer";

export async function fetchExpertOpinion(result, subjectName, lang) {
  try {
    const res = await base44.functions.invoke("expert-opinion", {
      result,
      subjectName,
      lang,
      // A visitor's free analysis carries its opinion into the report too, and
      // it is asked for by the analysis id so it can never be refused for a key
      // the browser did not keep.
      analysis_id: result?.analysis_id || "",
      visitor_key: visitorId(),
    });
    return res?.data?.opinion || res?.opinion || "";
  } catch (e) {
    console.error("expert-opinion LLM call failed:", e);
    return "";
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