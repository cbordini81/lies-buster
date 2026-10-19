import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { hasFullAccess } from '../../shared/entitlement.ts';

// Server-side gate for analysis creation. Verifies the caller is authenticated
// and has full access (active subscription or active 7-day trial) before
// creating the Analysis record. Runs as the authenticated user so the record's
// created_by_id is set correctly and the user can read it back via RLS.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!(await hasFullAccess(base44, user))) {
      return Response.json({ error: 'Subscription required' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const record = await base44.entities.Analysis.create({
      text: String(body.text || '').slice(0, 5000),
      truth_score: body.truth_score,
      deceit_score: body.deceit_score,
      triggered_count: body.triggered_count,
      weighted_count: body.weighted_count,
      total: body.total,
      confidence: body.confidence,
      summary: body.summary,
      parameters: body.parameters,
    });
    return Response.json(record);
  } catch (error) {
    console.error('save-analysis error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}