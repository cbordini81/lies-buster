import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { composeOpinion } from './composer.ts';

// Expert Opinion endpoint — deterministic local composer (McConaughey voice).
// Previously called InvokeLLM, which let anyone on the internet trigger paid
// third-party AI calls with the app's credentials. The local composer produces
// the same warm, analyst-voiced read without consuming integration credits, so
// there is no paid call left to abuse.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    // Auth is optional — public app users may not be logged in. Use a
    // default name if not authenticated so the composer still produces output.
    let user = null;
    try { user = await base44.auth.me(); } catch {}
    const body = await req.json().catch(() => ({}));
    const result = body?.result || {};
    const subjectName = String(body?.subjectName || "").slice(0, 200);
    const langRaw = (body?.lang || "en").toString();
    const lang = langRaw === "it" ? "it" : langRaw === "es" ? "es" : "en";

    const parameters = Array.isArray(result.parameters) ? result.parameters : [];
    const triggeredParams = parameters.filter((p) => p && p.triggered);
    const truthScore = Number(result.truth_score) || 0;
    const deceitScore = Number(result.deceit_score) || 0;

    // Only a truly clean result (no markers AND zero deceit) gets no opinion.
    if (triggeredParams.length === 0 && deceitScore === 0) {
      return Response.json({ opinion: null });
    }

    const userName = user
      ? (user.display_name?.trim() || user.full_name || user.email?.split("@")[0] || "").slice(0, 100)
      : "";

    const opinion = composeOpinion({
      parameters,
      truthScore,
      deceitScore,
      text: String(result.text || "").slice(0, 3000),
      subjectName,
      userName,
      lang,
    });

    return Response.json({ opinion: opinion || null });
  } catch (error) {
    console.error('expert-opinion error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}