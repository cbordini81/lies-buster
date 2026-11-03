import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';
import { isHoneypotFilled, readSupportSubmission } from '../../shared/supportMessage.ts';

// Public support form on the /support page. No sign-in required, because the
// stores require a working support route before anyone has an account. Anything
// submitted here lands in the same Support Inbox as the in-app Contact tab.
// Someone with a real question needs one message. Three an hour is already
// generous for a double click plus a correction, and it stops a script on one
// machine from filling the inbox.
const rateLimitOk = createRateLimiter(3);
// A second, site-wide ceiling. The per-IP cap does nothing against someone who
// spreads submissions across many addresses, and every accepted submission
// becomes a record in the Support Inbox. Real traffic is a handful an hour, so
// this only ever bites during a flood.
const siteRateLimitOk = createRateLimiter(20);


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
    // A support message is a few sentences. A wall of links is not a person.
    const links = parsed.message.match(/https?:\/\/|www\./gi) || [];
    if (links.length > 2) {
      return Response.json({ error: 'Please remove the links and try again.' }, { status: 400 });
    }

    // Two ceilings read from the inbox itself, so they hold whichever machine
    // answers: how much this one address has sent in the last day, and how much
    // the whole inbox has taken. The per-machine caps above cannot see a flood
    // spread across many addresses and many machines; this can.
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const [fromAddress, recentInbox] = await Promise.all([
      base44.asServiceRole.entities.SupportMessage.filter(
        { email: parsed.email, created_date: { $gte: dayAgo } },
        { limit: 10 }
      ),
      base44.asServiceRole.entities.SupportMessage.filter(
        { created_date: { $gte: dayAgo } },
        { limit: 60 }
      ),
    ]);
    const fromThisAddress = fromAddress?.items || [];
    if ((recentInbox?.items?.length || 0) >= 60) {
      return Response.json({ error: 'Our support inbox is unusually busy. Please try again tomorrow.' }, { status: 429 });
    }
    if (fromThisAddress.length >= 3) {
      return Response.json({ error: 'Too many messages from this address. Please try again later.' }, { status: 429 });
    }
    // A double click or an impatient resend is one message: the visitor still
    // sees "message received", but the inbox files it once.
    if (fromThisAddress.some((row) => String(row.message || '').trim() === parsed.message)) {
      return Response.json({ ok: true });
    }

    await base44.asServiceRole.entities.SupportMessage.create({
      name: parsed.name,
      email: parsed.email,
      // Anonymous senders get a shorter ceiling than a signed-in member, so a
      // stranger cannot drop a wall of text into the inbox.
      message: parsed.message.slice(0, 1500),
      status: 'new',
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error('public-support-message error:', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}