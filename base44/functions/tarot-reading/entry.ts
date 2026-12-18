import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { hasFullAccess } from '../../shared/entitlement.ts';
import { requireUser } from '../../shared/auth.ts';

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

    const user = await requireUser(base44);
    // A visitor with no account reads the cards too. The interpretation is
    // composed on their own device from the pre-written library, so there is no
    // model call to protect and nothing to gate; this used to answer 401 and the
    // screen told them to create an account for their first reading.
    if (!user) return Response.json({ ok: true });
    const allowed = await hasFullAccess(base44, user);
    console.log('tarot-reading gate:', user.id, user.email, 'allowed=', allowed);
    if (!allowed) {
      return Response.json({ error: 'Subscription required' }, { status: 403 });
    }

    // Premium verified — the client composes the reading locally.
    return Response.json({ ok: true });
  } catch (error) {
    console.error('tarot-reading error:', error);
    return Response.json({ error: error.message || 'Failed to verify access.' }, { status: 500 });
  }
}