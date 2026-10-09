import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// --- Rate limiting: 3 messages per IP per hour, best-effort in-memory ---
const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_PER_WINDOW = 3;
const ipHits = new Map<string, number[]>();

function getClientIP(req: Request): string {
  const headers = req.headers;
  const fwd = headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  const real = headers.get('x-real-ip');
  if (real) return real.trim();
  const cf = headers.get('cf-connecting-ip');
  if (cf) return cf.trim();
  return 'unknown';
}

function rateLimitOk(ip: string): boolean {
  const now = Date.now();
  const hits = (ipHits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_PER_WINDOW) {
    ipHits.set(ip, hits);
    return false;
  }
  hits.push(now);
  ipHits.set(ip, hits);
  return true;
}

export default async function(req: Request): Promise<Response> {
  try {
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