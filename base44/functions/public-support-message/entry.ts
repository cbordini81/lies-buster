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
// The page asks for its form token once as it opens, so the asking is capped
// well above the sending.
const challengeOk = createRateLimiter(20);

// A message is only filed for a form this app actually handed out, and only once
// the person who opened it has answered the question that came with it. The page
// asks for both as it opens; the token is signed over the connection that asked,
// the moment it was issued, and a fingerprint of the right answer — so a script
// posting straight at this function has nothing to post: it must fetch a
// question per message, read it, answer it, wait for the token to age, and keep
// the same connection. That is a human check verified here on the server, and it
// needs no third-party service and no key the owner has to buy.
const FORM_TOKEN_MIN_AGE_MS = 1500;
const FORM_TOKEN_MAX_AGE_MS = 2 * 60 * 60 * 1000;

// The quick check itself: one small sum, drawn fresh for every page that opens.
// It is not a puzzle to solve carefully — it is there so whatever fills the form
// had to read a question and answer it, which a blind form-poster never does.
function quickCheck(): { question: string; answer: string } {
  const bytes = new Uint32Array(2);
  crypto.getRandomValues(bytes);
  const a = 2 + (bytes[0] % 8);
  const b = 2 + (bytes[1] % 8);
  return { question: `How much is ${a} + ${b}?`, answer: String(a + b) };
}

// Only a fingerprint of the answer is signed, never the answer itself, so the
// right answer is never sent to the page and cannot be read back out of the
// token it is given.
async function answerPrint(answer: string): Promise<string> {
  const bytes = new TextEncoder().encode(answer.trim().toLowerCase().replace(/\s+/g, ''));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function formToken(ip: string, issuedAt: number, answer: string): Promise<string> {
  const secret = Deno.env.get('SUPPORT_INBOUND_KEY') || Deno.env.get('BASE44_APP_ID') || '';
  if (!secret) return '';
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const print = await answerPrint(answer);
  const mac = await crypto.subtle.sign('HMAC', key, encoder.encode(`${ip}|${issuedAt}|${print}`));
  return Array.from(new Uint8Array(mac))
    .slice(0, 16)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function tokenIsValid(ip: string, token: unknown, issuedAt: unknown, answer: string): Promise<boolean> {
  const at = Number(issuedAt);
  if (typeof token !== 'string' || !token || !Number.isFinite(at)) return false;
  const age = Date.now() - at;
  if (age < FORM_TOKEN_MIN_AGE_MS || age > FORM_TOKEN_MAX_AGE_MS) return false;
  const expected = await formToken(ip, at, answer);
  if (!expected || expected.length !== token.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ token.charCodeAt(i);
  return diff === 0;
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);

    const clientIP = getClientIP(req);

    // Anyone can post here, so an empty or malformed body must be a plain "no
    // message sent" reply, never an error that reveals the parser.
    const body = await req.json().catch(() => ({}));

    // The token the form asks for as it opens. Signed above, so a caller cannot
    // mint one for itself — and asked for before the sending limits, because
    // opening the page is not a message.
    if (body?.action === 'challenge') {
      if (!challengeOk(clientIP)) {
        return Response.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
      }
      const issuedAt = Date.now();
      const check = quickCheck();
      const token = await formToken(clientIP, issuedAt, check.answer);
      if (!token) {
        return Response.json({ error: 'Support is unavailable right now.' }, { status: 503 });
      }
      return Response.json({ token, issued_at: issuedAt, question: check.question });
    }

    if (!rateLimitOk(clientIP)) {
      return Response.json({ error: 'Too many messages. Please try again later.' }, { status: 429 });
    }
    if (!siteRateLimitOk('all')) {
      return Response.json({ error: 'Too many messages. Please try again later.' }, { status: 429 });
    }

    if (isHoneypotFilled(body)) {
      return Response.json({ ok: true });
    }

    // No form, no message: a body posted without the token this app issued for
    // that connection, or with the quick check answered wrongly, is refused
    // before it can become a record. The token only verifies against the right
    // answer, so a wrong one fails here exactly as a missing token does.
    const answer = String(body?.form_answer ?? '');
    if (!(await tokenIsValid(clientIP, body?.form_token, body?.form_at, answer))) {
      return Response.json(
        { error: 'Please answer the quick check again and send your message.' },
        { status: 400 },
      );
    }

    const parsed = readSupportSubmission(body);
    if (!parsed.ok) {
      return Response.json({ error: parsed.error }, { status: 400 });
    }

    // A support message is a few sentences. A wall of links is not a person.
    const links = parsed.message.match(/https?:\/\/|www\./gi) || [];
    if (links.length > 2) {
      return Response.json({ error: 'Please remove the links and try again.' }, { status: 400 });
    }

    // Two ceilings read from the inbox itself, so they hold whichever machine
    // answers: how much this one address has sent in the last day, and how much
    // the whole inbox has taken. The per-machine caps above cannot see a flood
    // spread across many addresses and many machines; this can. An address that
    // already sent three messages today gets no fourth.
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