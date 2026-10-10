import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';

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

    const body = await req.json();
    const name = (body?.name || '').trim().slice(0, 100);
    const email = (body?.email || '').trim().slice(0, 200);
    const message = (body?.message || '').trim().slice(0, 5000);

    // Honeypot: bots fill hidden fields; real users never do
    if (body?.website || body?.company_url) {
      return Response.json({ ok: true });
    }

    if (!name || !email || !message) {
      return Response.json({ error: 'Name, email, and message are required.' }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: 'Please provide a valid email address.' }, { status: 400 });
    }
    if (message.length < 10) {
      return Response.json({ error: 'Message is too short.' }, { status: 400 });
    }

    // Save to the in-app support inbox instead of emailing a personal address
    await base44.entities.SupportMessage.create({
      name,
      email,
      message,
      status: 'new',
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error('send-contact error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}