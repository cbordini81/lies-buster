import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const rateLimitOk = createRateLimiter(3);

export default async function(req: Request): Promise<Response> {
  try {
    // The app is public (no login), so there is no signed-in user to check.
    // Verify the caller is the app's own frontend: the SDK calls functions
    // same-origin, so a legitimate submission always carries a matching
    // Origin/Referer. This blocks strangers hitting the public URL to spam
    // the support inbox; the per-IP rate limit bounds any spoofed-Origin abuse.
    const appOrigin = new URL(req.url).origin;
    const originHeader = req.headers.get('origin');
    let refererOrigin = null;
    const refererHeader = req.headers.get('referer');
    if (refererHeader) {
      try { refererOrigin = new URL(refererHeader).origin; } catch {}
    }
    if (originHeader !== appOrigin && refererOrigin !== appOrigin) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const clientIP = getClientIP(req);
    if (!rateLimitOk(clientIP)) {
      return Response.json({ error: 'Too many messages. Please try again later.' }, { status: 429 });
    }

    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const name = (body?.name || '').trim().slice(0, 100);
    const email = (body?.email || '').trim().slice(0, 200);
    const message = (body?.message || '').trim().slice(0, 5000);

    // Honeypot: bots fill hidden fields; real users never do
    if (body?.website || body?.company_url) {
      return Response.json({ ok: true }); // pretend success, discard silently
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

    // Escape all user input before interpolating into the HTML email body
    // to prevent content injection, and strip newlines from the subject to
    // prevent header injection. A plain-text alternative is also provided.
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br/>');
    const subjectName = name.replace(/[\r\n]+/g, ' ');

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: 'cbordini@gmail.com',
      subject: `New Lies Buster support message from ${subjectName}`,
      body: `You received a new message via the Lies Buster support form.<br/><br/><strong>Name:</strong> ${safeName}<br/><strong>Email:</strong> ${safeEmail}<br/><br/><strong>Message:</strong><br/>${safeMessage}`,
      text: `You received a new message via the Lies Buster support form.\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      from_name: 'Lies Buster Support',
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error('send-contact error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}