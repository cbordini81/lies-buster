import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

// Inbound support email: mail sent to support@liesbuster.com is parsed by the
// email provider (SendGrid Inbound Parse, Mailgun route, Postmark inbound) and
// posted here, where it becomes a SupportMessage so it shows up in the admin
// Support Inbox like anything sent through the in-app Contact form.
//
// This endpoint is public — anyone can reach it — so every call must carry the
// SUPPORT_INBOUND_KEY, either as ?key=... in the provider's webhook URL or in
// an X-Support-Key header.

function sameKey(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// "Ada Lovelace <ada@example.com>" -> { name: "Ada Lovelace", email: "ada@example.com" }
function splitAddress(raw: string) {
  const value = String(raw || '').trim();
  const wrapped = value.match(/^(.*?)[<(]([^>)"]+)[>)]\s*$/);
  if (wrapped) {
    return {
      name: wrapped[1].trim().replace(/^["']|["']$/g, ''),
      email: wrapped[2].trim().toLowerCase(),
    };
  }
  return { name: '', email: value.toLowerCase() };
}

function pick(fields: Record<string, string>, keys: string[]): string {
  for (const key of keys) {
    const value = fields[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

export default async function (req: Request): Promise<Response> {
  try {
    const expected = secrets.get('SUPPORT_INBOUND_KEY');
    const supplied =
      new URL(req.url).searchParams.get('key') || req.headers.get('x-support-key') || '';
    if (!expected || !supplied || !sameKey(supplied, expected)) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const contentType = (req.headers.get('content-type') || '').toLowerCase();
    const fields: Record<string, string> = {};

    if (contentType.includes('application/json')) {
      const json = await req.json().catch(() => null);
      if (!json || typeof json !== 'object') {
        return Response.json({ error: 'Unreadable payload' }, { status: 400 });
      }
      for (const [key, value] of Object.entries(json as Record<string, unknown>)) {
        if (typeof value === 'string') {
          fields[key] = value;
        } else if (value && typeof value === 'object') {
          // Postmark nests the sender: FromFull: { Email, Name }
          for (const [subKey, subValue] of Object.entries(value as Record<string, unknown>)) {
            if (typeof subValue === 'string') fields[`${key}.${subKey}`] = subValue;
          }
        }
      }
    } else {
      const form = await req.formData().catch(() => null);
      if (!form) return Response.json({ error: 'Unreadable payload' }, { status: 400 });
      for (const [key, value] of form.entries()) {
        if (typeof value === 'string') fields[key] = value;
      }
    }

    const sender = splitAddress(
      pick(fields, ['FromFull.Email', 'From', 'from', 'sender', 'Sender'])
    );
    const name =
      pick(fields, ['FromFull.Name', 'fromName', 'FromName']) || sender.name || sender.email;
    const subject = pick(fields, ['Subject', 'subject']);
    const rawBody = pick(fields, ['TextBody', 'text', 'body-plain', 'stripped-text', 'body', 'html']);
    const text = rawBody
      .replace(/<[^>]+>/g, ' ')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();

    if (!sender.email || !text) {
      return Response.json({ error: 'Sender or message body missing' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);
    await base44.asServiceRole.entities.SupportMessage.create({
      name: (name || sender.email).slice(0, 100),
      email: sender.email.slice(0, 200),
      message: ((subject ? subject + '\n\n' : '') + text).slice(0, 5000),
      status: 'new',
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error('support-email-inbound error:', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}