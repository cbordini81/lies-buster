import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { hasFullAccess } from '../../shared/entitlement.ts';
import { requireUser } from '../../shared/auth.ts';
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';

const postLimitOk = createRateLimiter(60);

// Creates community content (threads, replies, communities, direct messages)
// with the author/sender display name resolved server-side from the
// authenticated user, so callers cannot spoof another member's identity.
// Also raises the in-app notification for the member on the receiving end.
// Requires full access (active subscription or active 7-day trial).

const PREVIEW_LENGTH = 140;

// The reply is already saved when this runs, so a notification problem is
// logged and never turned into a failure for the member who posted.
async function notifyThreadAuthor(base44, user, name, threadId, preview) {
  try {
    const thread = await base44.entities.Thread.get(threadId);
    const authorId = thread?.created_by_id;
    if (!authorId || authorId === user.id) return;
    await base44.asServiceRole.entities.Notification.create({
      user_id: authorId,
      kind: 'reply',
      actor_name: name,
      preview: preview.slice(0, PREVIEW_LENGTH),
      thread_id: threadId,
      community_id: thread.community_id || '',
      read: false
    });
  } catch (error) {
    console.error('reply notification failed:', error);
  }
}

async function notifyMessageRecipient(base44, user, name, data) {
  if (!data.recipient_id || data.recipient_id === user.id) return;
  try {
    await base44.asServiceRole.entities.Notification.create({
      user_id: data.recipient_id,
      kind: 'message',
      actor_name: name,
      preview: data.body.trim().slice(0, PREVIEW_LENGTH),
      partner_id: user.id,
      read: false
    });
  } catch (error) {
    console.error('message notification failed:', error);
  }
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await requireUser(base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!(await hasFullAccess(base44, user))) {
      return Response.json({ error: 'Subscription required' }, { status: 403 });
    }

    // Posting raises notifications for other members, so it gets a ceiling:
    // generous for a person typing in a conversation, closed to a script.
    if (!postLimitOk(getClientIP(req))) {
      return Response.json({ error: 'Too many posts. Please slow down.' }, { status: 429 });
    }

    const name = (user.display_name?.trim() || user.full_name || user.email || 'Member');

    const body = await req.json().catch(() => ({}));
    const { type, ...data } = body;

    let record;
    switch (type) {
      case 'thread': {
        if (!data.body?.trim() || !data.community_id) {
          return Response.json({ error: 'Body and community_id are required' }, { status: 400 });
        }
        const threadTitle = (data.title?.trim() || data.body.trim().split(/\r?\n/)[0].slice(0, 100));
        record = await base44.entities.Thread.create({
          title: threadTitle,
          body: data.body.trim(),
          community_id: data.community_id,
          author_name: name
        });
        break;
      }
      case 'reply': {
        if (!data.body?.trim() || !data.thread_id) {
          return Response.json({ error: 'Body and thread_id are required' }, { status: 400 });
        }
        const replyBody = data.body.trim();
        record = await base44.entities.Reply.create({
          body: replyBody,
          thread_id: data.thread_id,
          author_name: name
        });
        await notifyThreadAuthor(base44, user, name, data.thread_id, replyBody);
        break;
      }
      case 'community': {
        if (!data.name?.trim()) {
          return Response.json({ error: 'Name is required' }, { status: 400 });
        }
        record = await base44.entities.Community.create({
          name: data.name.trim(),
          description: data.description?.trim() || '',
          category: data.category?.trim() || 'General',
          emoji: data.emoji || '💬',
          author_name: name
        });
        break;
      }
      case 'message': {
        if (!data.body?.trim() || !data.recipient_id) {
          return Response.json({ error: 'Body and recipient_id are required' }, { status: 400 });
        }
        record = await base44.entities.DirectMessage.create({
          recipient_id: data.recipient_id,
          recipient_name: data.recipient_name || '',
          sender_name: name,
          body: data.body.trim(),
          read: false
        });
        await notifyMessageRecipient(base44, user, name, data);
        break;
      }
      default:
        return Response.json({ error: 'Invalid post type' }, { status: 400 });
    }

    return Response.json(record);
  } catch (error) {
    console.error('create-community-post error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}