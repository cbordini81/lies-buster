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

    // Anyone can post here, so an empty or malformed body must be a plain "no
    // message sent" reply, never an error that reveals the parser.
    const body = await req.json().catch(() => ({}));

    if (isHoneypotFilled(body)) {
      return Response.json({ ok: true });
    }

    const parsed = readSupportSubmission(body);
    if (!parsed.ok) {
      return Response.json({ error: parsed.error }, { status: 400 });
    }

    // One address cannot fill the inbox by itself: the IP cap stops a script on
    // one machine, this stops the same sender spread across many addresses. A
    // counter held in memory only lives as long as one running instance, so the
    // ceiling is read from the inbox itself — an address that already sent three
    // messages in the past hour gets no fourth, whichever machine answers.
    const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const alreadySent = await base44.asServiceRole.entities.SupportMessage.filter(
      { email: parsed.email, created_date: { $gte: hourAgo } },
      { limit: 3 }
    );
    if ((alreadySent?.items?.length || 0) >= 3) {
      return Response.json({ error: 'Too many messages from this address. Please try again later.' }, { status: 429 });
    }

    await base44.asServiceRole.entities.SupportMessage.create({
      name: parsed.name,
      email: parsed.email,
      // Anonymous senders get a shorter ceiling than a signed-in member, so a
      // stranger cannot drop a wall of text into the inbox.
      message: parsed.message.slice(0, 2000),
      status: 'new',
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error('public-support-message error:', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}