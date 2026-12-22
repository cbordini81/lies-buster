import { createClientFromRequest } from 'npm:@base44/sdk@0.8.64';

// Runs the marker regression suite. The "Marker Suite on Publish" workflow
// calls it on every publish, so a marker that stops firing or a weight that
// drifts is caught on the code that just went live instead of on someone's
// laptop a week later. The suite itself runs as the shared module loads.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    // Loaded inside the handler so a problem in the suite is a 500 with a log,
    // not a boot error.
    const mod: any = await import('../../shared/deception/markerAudit.mjs');
    const audit = mod.audit;

    if (audit.ok) {
      // The full inventory rides back with a pass: one row per marker with its
      // name and weight, plus the numbers the engine never uses, so the count can
      // be checked marker by marker instead of taken on trust.
      return Response.json({
        ok: true,
        summary: audit.summary,
        markers: audit.markers,
        unusedNumbers: audit.unusedNumbers || [],
        inventory: audit.inventory || [],
      });
    }

    // A failed run buried in the dashboard is easy to miss, so the owner is
    // told as well. The failure itself is never hidden by a mail problem.
    try {
      const admins = await base44.asServiceRole.entities.User.filter({ role: 'admin' }).catch(() => []);
      const recipients = [...new Set([user.email, ...(admins || []).map((a: any) => a.email)].filter(Boolean))].slice(0, 3);
      await Promise.allSettled(
        recipients.map((email: string) =>
          base44.asServiceRole.integrations.Core.SendEmail({
            to: email,
            subject: 'Lies Buster: the marker suite failed on publish',
            body: `The marker suite ran on this publish and did not pass.\n\n${audit.summary}\n\n${(audit.failures || []).join('\n')}\n\nRun it again with: node base44/shared/deception/markerAudit.mjs`,
            category: 'transactional',
          })
        )
      );
    } catch (mailError) {
      console.error('marker-audit: could not send the alert', mailError);
    }

    console.error('marker-audit FAILED', audit.failures);
    return Response.json({ ok: false, summary: audit.summary, failures: audit.failures }, { status: 500 });
  } catch (error) {
    console.error('marker-audit error', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}