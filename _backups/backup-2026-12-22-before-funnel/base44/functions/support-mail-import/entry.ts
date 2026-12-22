import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Pulls mail addressed to the business support mailbox (support@liesbuster.com)
// out of Gmail and files it as a SupportMessage, so it appears in the admin
// Support Inbox exactly like a message from the in-app Contact tab.
//
// Two ways in:
//  - Gmail webhook (workflow trigger): { data: { new_message_ids: [...] } }
//  - admin "refresh" from the Support Inbox: { recent: true } — scans the last
//    few days for anything the webhook missed.

const SUPPORT_ADDRESS = 'support@liesbuster.com';

function header(headers: any[], name: string): string {
  const found = (headers || []).find((h) => String(h?.name).toLowerCase() === name.toLowerCase());
  return found?.value ? String(found.value) : '';
}

function decodeBase64Url(data: string): string {
  const normalized = String(data || '').replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function htmlToText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|tr|li)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Gmail nests the readable part somewhere inside payload.parts.
function messageBody(payload: any): string {
  let plain = '';
  let html = '';

  const walk = (part: any) => {
    if (!part) return;
    const mime = String(part.mimeType || '');
    const data = part.body?.data;
    if (data && mime === 'text/plain' && !plain) plain = decodeBase64Url(data);
    if (data && mime === 'text/html' && !html) html = decodeBase64Url(data);
    for (const child of part.parts || []) walk(child);
  };
  walk(payload);

  if (plain.trim()) return plain.trim();
  if (html.trim()) return htmlToText(html);
  return '';
}

// "Ada Lovelace <ada@example.com>" -> { name, email }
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

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);

    // Called by the platform on behalf of the workflow's admin, but the URL is
    // public — so check the caller is that admin before touching the mailbox.
    const caller = await base44.auth.me().catch(() => null);
    if (!caller) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (caller.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const { accessToken } = await base44.asServiceRole.connectors.getConnection('gmail');
    if (!accessToken) {
      return Response.json({ error: 'The support mailbox is not connected yet.' }, { status: 400 });
    }
    const authHeader = { Authorization: `Bearer ${accessToken}` };

    let messageIds: string[] = Array.isArray(body?.data?.new_message_ids)
      ? body.data.new_message_ids
      : [];

    // Manual refresh: look back over recent mail in case a notice was missed.
    if (!messageIds.length) {
      const query = encodeURIComponent(`to:${SUPPORT_ADDRESS} newer_than:3d -from:${SUPPORT_ADDRESS}`);
      const listRes = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${query}&maxResults=25`,
        { headers: authHeader }
      );
      if (!listRes.ok) {
        const detail = await listRes.text();
        console.error('support-mail-import list failed:', listRes.status, detail);
        return Response.json({ error: 'Could not read the mailbox.' }, { status: 502 });
      }
      const list = await listRes.json();
      messageIds = (list.messages || []).map((m: any) => m.id);
    }

    let imported = 0;

    for (const messageId of messageIds) {
      const res = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}?format=full`,
        { headers: authHeader }
      );
      if (!res.ok) continue;
      const message = await res.json();

      const headers = message?.payload?.headers || [];
      const sender = splitAddress(header(headers, 'From'));
      const subject = header(headers, 'Subject');

      // Our own replies and anything we sent ourselves are not support requests.
      if (!sender.email || sender.email === SUPPORT_ADDRESS) continue;

      const alreadyFiled = await base44.asServiceRole.entities.SupportMessage.filter(
        { email_message_id: messageId },
        { limit: 1 }
      );
      if ((alreadyFiled.items || []).length) continue;

      const text = messageBody(message?.payload).slice(0, 4500);
      if (!text) continue;

      await base44.asServiceRole.entities.SupportMessage.create({
        name: (sender.name || sender.email).slice(0, 100),
        email: sender.email.slice(0, 200),
        message: ((subject ? subject + '\n\n' : '') + text).slice(0, 5000),
        status: 'new',
        email_message_id: messageId,
      });
      imported += 1;
    }

    return Response.json({ ok: true, imported });
  } catch (error) {
    console.error('support-mail-import error:', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}