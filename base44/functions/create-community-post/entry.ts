import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { hasFullAccess } from '../../shared/entitlement.ts';

// Creates community content (threads, replies, communities, direct messages)
// with the author/sender display name resolved server-side from the
// authenticated user, so callers cannot spoof another member's identity.
// Requires full access (active subscription or active 7-day trial).
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!(await hasFullAccess(base44, user))) {
      return Response.json({ error: 'Subscription required' }, { status: 403 });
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
        record = await base44.entities.Reply.create({
          body: data.body.trim(),
          thread_id: data.thread_id,
          author_name: name
        });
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