import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

// The publishing service's webhook: articles written elsewhere land in this
// app's Article table, and the /blog pages read them from there.
//
// This endpoint is public — anyone can reach it — so every POST must carry the
// shared key in the X-API-Key header. GET and HEAD answer 200 without a key so
// the sender can check the endpoint is up before it starts pushing.
//
// Only the columns the Article table has are written. The payload carries more
// (author initials, hreflang tags and so on), and those are dropped here rather
// than being allowed to reach the table.

const MAX_BODY_BYTES = 10 * 1024 * 1024;

// The text columns, copied straight across when the item carries them.
const TEXT_FIELDS = [
  'title',
  'slug',
  'content_html',
  'content_markdown',
  'meta_title',
  'meta_description',
  'subtitle',
  'category',
  'author_name',
  'image_url',
  'read_time',
  'language_code',
];

function sameKey(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function isoOrNow(value: unknown): string {
  const parsed = value ? new Date(String(value)) : null;
  return parsed && !Number.isNaN(parsed.getTime()) ? parsed.toISOString() : new Date().toISOString();
}

// One row built from ONLY the columns the table has.
function buildRow(item: Record<string, unknown>): Record<string, unknown> {
  const row: Record<string, unknown> = { external_id: String(item.id) };

  for (const field of TEXT_FIELDS) {
    const value = item[field];
    if (typeof value === 'string' && value.trim()) row[field] = value;
  }

  const words = Number(item.word_count);
  if (Number.isFinite(words)) row.word_count = Math.round(words);

  if (Array.isArray(item.tags)) row.tags = item.tags;
  if (Array.isArray(item.faqs)) row.faqs = item.faqs;
  if (
    item.json_ld_schema &&
    typeof item.json_ld_schema === 'object' &&
    !Array.isArray(item.json_ld_schema)
  ) {
    row.json_ld_schema = item.json_ld_schema;
  }

  // The source calls it publish_date; the table calls it published_at.
  row.published_at = isoOrNow(item.publish_date || item.published_at);
  row.updated_at = isoOrNow(item.updated_at);

  return row;
}

async function publishArticles(base44: any, articles: unknown[]): Promise<{ created: number; updated: number }> {
  const rows = articles
    .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object' && (item as any).id != null && String((item as any).id).trim() !== '')
    .map(buildRow);

  if (!rows.length) return { created: 0, updated: 0 };

  // Which of these articles already exist? One lookup per batch of ids, not one
  // per article.
  const externalIds = [...new Set(rows.map((row) => row.external_id as string))];
  const existing = new Map<string, any>();
  for (let i = 0; i < externalIds.length; i += 200) {
    const page = await base44.asServiceRole.entities.Article.filter(
      { external_id: { $in: externalIds.slice(i, i + 200) } },
      { limit: 500 }
    );
    for (const record of page?.items || []) existing.set(record.external_id, record);
  }

  const creates: Record<string, unknown>[] = [];
  const updates: Record<string, unknown>[] = [];
  for (const row of rows) {
    const found = existing.get(row.external_id as string);
    if (found) updates.push({ id: found.id, ...row });
    else {
      creates.push(row);
      existing.set(row.external_id as string, { external_id: row.external_id });
    }
  }

  if (creates.length) await base44.asServiceRole.entities.Article.bulkCreate(creates);
  if (updates.length) await base44.asServiceRole.entities.Article.bulkUpdate(updates);

  return { created: creates.length, updated: updates.length };
}

export default async function (req: Request): Promise<Response> {
  const method = (req.method || 'GET').toUpperCase();

  // Health check: the sender asks before it starts pushing.
  if (method === 'GET' || method === 'HEAD') {
    return new Response(method === 'HEAD' ? null : JSON.stringify({ ok: true, endpoint: 'articles-webhook' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    // Two senders reach this endpoint: the original publishing service with the
    // shared X-API-Key header, and Holo with the bearer token it issues.
    const sharedKey = secrets.get('GRANDRANKER_SECRET') || '';
    const holoKey = secrets.get('HOLO_SIGNING_SECRET') || secrets.get('HOLO_WEBHOOK_SECRET') || '';
    if (!sharedKey && !holoKey) {
      console.error('articles-webhook: no webhook key is set');
      return Response.json({ error: 'Webhook is not configured' }, { status: 500 });
    }

    const apiKey = req.headers.get('x-api-key') || '';
    const bearer = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const authorized =
      (!!sharedKey && sameKey(apiKey, sharedKey)) ||
      (!!holoKey && (sameKey(bearer, holoKey) || sameKey(apiKey, holoKey)));

    if (!authorized) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const declared = Number(req.headers.get('content-length') || 0);
    if (declared > MAX_BODY_BYTES) {
      return Response.json({ error: 'Payload too large' }, { status: 413 });
    }

    const raw = await req.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
      return Response.json({ error: 'Payload too large' }, { status: 413 });
    }

    let payload: any = null;
    try {
      payload = JSON.parse(raw);
    } catch {
      payload = null;
    }
    if (!payload || typeof payload !== 'object') {
      return Response.json({ error: 'Unreadable payload' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);
    const eventType = typeof payload.event_type === 'string' ? payload.event_type : '';
    const data = payload.data && typeof payload.data === 'object' ? payload.data : {};

    if (eventType === 'publish_articles') {
      const articles = Array.isArray(data.articles) ? data.articles : [];
      const result = await publishArticles(base44, articles);
      console.log(`articles-webhook: published ${result.created} new, ${result.updated} updated`);
      return Response.json({ ok: true, event_type: eventType, ...result });
    }

    if (eventType === 'unpublish_article') {
      const externalId = data.id != null ? String(data.id).trim() : '';
      if (!externalId) {
        return Response.json({ error: 'data.id is required' }, { status: 400 });
      }
      const removed = await base44.asServiceRole.entities.Article.deleteMany({ external_id: externalId });
      console.log(`articles-webhook: unpublished ${externalId} (${removed?.deleted ?? 0} row)`);
      return Response.json({ ok: true, event_type: eventType, deleted: removed?.deleted ?? 0 });
    }

    // Holo sends the published articles themselves, without our event wrapper.
    const looseArticles = Array.isArray(payload)
      ? payload
      : Array.isArray(payload.articles)
        ? payload.articles
        : payload.id != null && typeof payload.title === 'string'
          ? [payload]
          : null;
    if (!eventType && looseArticles) {
      const result = await publishArticles(base44, looseArticles);
      console.log(`articles-webhook: published ${result.created} new, ${result.updated} updated`);
      return Response.json({ ok: true, ...result });
    }

    // Anything else is acknowledged so the sender does not retry it forever.
    return Response.json({ ok: true, ignored: eventType || null });
  } catch (error) {
    console.error('articles-webhook error:', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}