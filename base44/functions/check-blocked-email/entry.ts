import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Asked by the sign-up / admission before-action workflows whether an address is
// on the block list.
//
// The URL is public, so the answer is kept for the app's owner only: those
// workflows run as the account that created them, and anyone else gets a bare
// refusal. The answer itself is the thing worth protecting — a stranger could
// otherwise ask about any address and learn whether that person is banned.
//
// A refusal never carries an `allow` field, so a caller that reaches the
// function without an identity can only read as "not blocked" to the workflow:
// a hiccup here can never lock every sign-up out of the app.
//
// Body: { email: string }
// Response: { allow: boolean, reason?: string }

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    // The workflows run as their creator (the app owner); a stranger has no
    // session at all, and a signed-in member who is not the owner is refused.
    const caller = await base44.auth.me().catch(() => null);
    if (!caller) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (caller.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();
    if (!email) return Response.json({ allow: true });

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