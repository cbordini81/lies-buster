import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

function escapeHtml(str: string) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    if (!await base44.auth.isAuthenticated()) {
      return Response.json({ error: 'Please sign in.' }, { status: 401 });
    }
    const user = await base44.auth.me();
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Admin access required.' }, { status: 403 });
    }

    const body = await req.json();
    const messageId = body?.message_id;
    const replyBody = (body?.reply_body || '').trim().slice(0, 10000);

    if (!messageId || !replyBody) {
      return Response.json({ error: 'Message ID and reply are required.' }, { status: 400 });
    }

    const message = await base44.entities.SupportMessage.get(messageId);
    if (!message) {
      return Response.json({ error: 'Message not found.' }, { status: 404 });
    }

    const safeName = escapeHtml(message.name);
    const safeReply = escapeHtml(replyBody).replace(/\n/g, '<br/>');

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: message.email,
      subject: 'Re: Your Lies Buster support message',
      body: `Hi ${safeName},<br/><br/>${safeReply}<br/><br/>— The Lies Buster Team`,
      text: `Hi ${message.name},\n\n${replyBody}\n\n— The Lies Buster Team`,
      from_name: 'Lies Buster Support',
    });

    await base44.entities.SupportMessage.update(messageId, {
      status: 'replied',
      reply_body: replyBody,
      replied_date: new Date().toISOString(),
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error('reply-support error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}