import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { composeOpinion } from './composer.ts';

// Expert Opinion endpoint — composes a McConaughey-voiced read locally
// from the verdict and triggered markers. No LLM call, no credit cost.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const result = body?.result || {};
    const subjectName = String(body?.subjectName || "").slice(0, 200);
    const langRaw = (body?.lang || "en").toString();
    const lang = langRaw === "it" ? "it" : langRaw === "es" ? "es" : "en";

    const parameters = Array.isArray(result.parameters) ? result.parameters : [];
    const triggeredParams = parameters.filter((p) => p && p.triggered);
    if (triggeredParams.length === 0) {
      return Response.json({ opinion: null });
    }

    const truthScore = Number(result.truth_score) || 0;
    const deceitScore = Number(result.deceit_score) || 0;

    const userName = (user.display_name?.trim() || user.full_name || user.email?.split("@")[0] || "").slice(0, 100);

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