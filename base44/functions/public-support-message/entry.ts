import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';
import { isHoneypotFilled, readSupportSubmission } from '../../shared/supportMessage.ts';

// Public support form on the /support page. No sign-in required, because the
// stores require a working support route before anyone has an account. Anything
// submitted here lands in the same Support Inbox as the in-app Contact tab.
const rateLimitOk = createRateLimiter(5);
// A second, site-wide ceiling. The per-IP cap does nothing against someone who
// spreads submissions across many addresses, and every accepted submission
// becomes a record in the Support Inbox. Real traffic is a handful an hour, so
// this only ever bites during a flood.
const siteRateLimitOk = createRateLimiter(100);

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);

    const clientIP = getClientIP(req);
    if (!rateLimitOk(clientIP)) {
      return Response.json({ error: 'Too many messages. Please try again later.' }, { status: 429 });
    }
    if (!siteRateLimitOk('all')) {
      return Response.json({ error: 'Too many messages. Please try again later.' }, { status: 429 });
    }

    const body = await req.json();

    if (isHoneypotFilled(body)) {
      return Response.json({ ok: true });
    }

    const parsed = readSupportSubmission(body);
    if (!parsed.ok) {
      return Response.json({ error: parsed.error }, { status: 400 });
    }

    await base44.asServiceRole.entities.SupportMessage.create({
      name: parsed.name,
      email: parsed.email,
      message: parsed.message,
      status: 'new',
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error('public-support-message error:', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}