import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';
import { isHoneypotFilled, readSupportSubmission } from '../../shared/supportMessage.ts';

const rateLimitOk = createRateLimiter(3);

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    if (!await base44.auth.isAuthenticated()) {
      return Response.json({ error: 'Please sign in to send a support message.' }, { status: 401 });
    }
    const user = await base44.auth.me();
    if (!user?.id) {
      return Response.json({ error: 'Please sign in to send a support message.' }, { status: 401 });
    }

    const clientIP = getClientIP(req);
    if (!rateLimitOk(clientIP)) {
      return Response.json({ error: 'Too many messages. Please try again later.' }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));

    if (isHoneypotFilled(body)) {
      return Response.json({ ok: true });
    }

    const parsed = readSupportSubmission(body);
    if (!parsed.ok) {
      return Response.json({ error: parsed.error }, { status: 400 });
    }

    // The per-machine cap above is only a memory counter, so the inbox itself is
    // asked how much this member has sent today. It is counted by their account,
    // not the email they typed, so changing the form's address cannot reset it.
    // Read with service-role because the inbox is admin-only to read.
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const recent = await base44.asServiceRole.entities.SupportMessage.filter(
      { created_by_id: user.id, created_date: { $gte: dayAgo } },
      { limit: 10 }
    );
    const fromThisMember = recent?.items || [];
    if (fromThisMember.length >= 3) {
      return Response.json({ error: 'Too many messages. Please try again tomorrow.' }, { status: 429 });
    }
    // A double click or an impatient resend is one message, filed once.
    if (fromThisMember.some((row) => String(row.message || '').trim() === parsed.message)) {
      return Response.json({ ok: true });
    }

    // Save to the in-app support inbox instead of emailing a personal address
    await base44.entities.SupportMessage.create({
      name: parsed.name,
      email: parsed.email,
      message: parsed.message,
      status: 'new',
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error('send-contact error:', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}