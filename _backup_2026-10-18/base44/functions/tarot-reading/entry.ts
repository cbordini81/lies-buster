import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { isPremiumActive } from '../../shared/entitlement.ts';

// Tarot reading endpoint.
// The interpretation is now composed locally on the client from a pre-written
// library (src/lib/tarotReading.js + tarotMajorArcana/tarotMinorArcana/
// tarotAngelCards/tarotVoices) — no LLM call, no integration-credit cost.
// This endpoint remains as the server-side premium access gate: it verifies
// the caller is authenticated and has an active premium subscription before
// the client composes and displays the reading.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);

    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!(await isPremiumActive(base44, user))) {
      return Response.json({ error: 'Premium subscription required' }, { status: 403 });
    }

    // Premium verified — the client composes the reading locally.
    return Response.json({ ok: true });
  } catch (error) {
    console.error('tarot-reading error:', error);
    return Response.json({ error: error.message || 'Failed to verify access.' }, { status: 500 });
  }
}