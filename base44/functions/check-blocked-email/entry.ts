import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Asked by the sign-up / admission before-action workflows whether an address is
// on the block list. It answers allow:true for anything it cannot read, so a
// hiccup here can never lock every sign-up out of the app.
//
// Body: { email: string }
// Response: { allow: boolean, reason?: string }

export default async function (req) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();
    if (!email) return Response.json({ allow: true });

    const base44 = createClientFromRequest(req);
    const found = await base44.asServiceRole.entities.BlockedEmail.filter({ email }, { limit: 1 });
    const record = found?.items?.[0];
    if (!record) return Response.json({ allow: true });

    return Response.json({
      allow: false,
      reason: 'This address cannot be used to create an account.',
    });
  } catch (error) {
    console.error('check-blocked-email error:', error);
    return Response.json({ allow: true });
  }
}