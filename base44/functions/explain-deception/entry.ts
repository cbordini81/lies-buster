import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { isPremiumActive } from '../../shared/entitlement.ts';
import { composeWhyVerdict } from './composer.ts';

// Explains WHY a text was flagged, based on the triggered indicators
// produced by the deterministic analyzer. Composed locally — no LLM call.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);

    // Premium feature: require an authenticated, subscribed user.
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!(await isPremiumActive(base44, user))) {
      return Response.json({ error: 'Premium subscription required' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const text = (body.text || "").toString();
    const parameters = Array.isArray(body.parameters) ? body.parameters : [];
    const verdict = (body.verdict || "uncertain").toString();
    const deceitScore = Number(body.deceitScore ?? 0);
    const truthScore = Number(body.truthScore ?? 0);
    const langRaw = (body.lang || "en").toString();
    const lang = langRaw === "it" ? "it" : langRaw === "es" ? "es" : "en";

    if (!text) {
      return Response.json({ error: "Text is required." }, { status: 400 });
    }

    const result = composeWhyVerdict({
      text,
      parameters,
      verdict,
      deceitScore,
      truthScore,
      lang,
    });

    return Response.json({
      explanation: result.explanation,
      keyReasons: Array.isArray(result.keyReasons) ? result.keyReasons : []
    });
  } catch (error) {
    console.error("explain-deception error:", error);
    return Response.json({ error: error.message || "Failed to generate explanation." }, { status: 500 });
  }
}