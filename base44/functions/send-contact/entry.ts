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