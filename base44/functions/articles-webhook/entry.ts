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

// One text field holds 20,000 characters, and a real article body is often
// longer than that — the publishing service's articles regularly run past it.
// A long body is therefore cut on paragraph boundaries into parts that each
// fit, kept in content_parts (markdown in markdown_parts), and the blog joins
// them back into one body in order. content_html keeps the first part, so
// anything that reads only that column still shows the opening of the article.
const FIELD_MAX = 18000; // bytes one field holds, with room to spare

const encoder = new TextEncoder();
function byteLength(text: string): number {
  return encoder.encode(text).length;
}

// Each piece is measured in the bytes the table actually stores, not in
// characters: an accented letter, a curly quote or a long dash takes more than
// one, so counting characters let a body that looked short arrive too large and
// the whole row was refused.
function chunkText(text: string): string[] {
  const parts: string[] = [];
  let rest = text;
  while (byteLength(rest) > FIELD_MAX) {
    // The furthest character that still fits, then the last paragraph break
    // before it, so a piece never ends mid-sentence.
    let cut = Math.min(rest.length, FIELD_MAX);
    while (cut > 1 && byteLength(rest.slice(0, cut)) > FIELD_MAX) {
      cut = Math.max(1, Math.floor(cut * 0.9));
    }
    let para = rest.lastIndexOf('</p>', cut);
    if (para < cut / 2) para = rest.lastIndexOf('\n\n', cut);
    if (para >= cut / 2) cut = rest.startsWith('</p>', para) ? para + 4 : para;
    parts.push(rest.slice(0, cut));
    rest = rest.slice(cut);
  }
  if (rest) parts.push(rest);
  return parts;
}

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

// HMAC-SHA256 over the exact raw body bytes, hex-encoded.
async function hmacHex(secret: string, body: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

// Holo sends one article per delivery with camelCase fields; this maps it onto
// the names buildRow already understands, so both senders share one writer.
function holoItem(article: Record<string, any>, sentAt: unknown): Record<string, unknown> {
  const images = Array.isArray(article.images) ? article.images : [];
  const firstImage = images.find((image: any) => image && typeof image.url === 'string' && image.url);
  const featured = typeof article.featuredImage === 'string' ? article.featuredImage : '';
  return {
    id: article.id,
    slug: article.slug,
    title: article.title,
    subtitle: article.excerpt,
    content_html: article.contentHtml,
    content_markdown: article.contentMarkdown,
    meta_title: article.metaTitle,
    meta_description: article.metaDescription,
    image_url: featured || (firstImage ? firstImage.url : undefined),
    publish_date: article.publishedAt,
    updated_at: sentAt,
  };
}

// Where the article can be read, for the acknowledgement Holo shows back.
function appOrigin(req: Request): string {
  const header = (req.headers.get('x-base44-app-url') || '').replace(/\/+$/, '');
  return header || 'https://liesbuster.com';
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

  // A body too long for one field is cut into parts here, before the row is
  // written, and the parts are cleared when the body fits again so an older
  // long version is never joined onto a new short one.
  for (const [field, partsField] of [
    ['content_html', 'content_parts'],
    ['content_markdown', 'markdown_parts'],
  ] as const) {
    const value = row[field];
    if (typeof value !== 'string' || !value.trim()) continue;
    if (byteLength(value) > FIELD_MAX) {
      const parts = chunkText(value);
      row[partsField] = parts;
      row[field] = parts[0];
    } else {
      row[partsField] = [];
    }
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
    const declared = Number(req.headers.get('content-length') || 0);
    if (declared > MAX_BODY_BYTES) {
      return Response.json({ error: 'Payload too large' }, { status: 413 });
    }

    // The body is read raw and kept exactly as sent: an HMAC signature is only
    // valid over the original bytes, so it is verified before anything parses.
    const raw = await req.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
      return Response.json({ error: 'Payload too large' }, { status: 413 });
    }

    // Three senders reach this endpoint: the original publishing service with the
    // shared X-API-Key header, and Holo either with the bearer token it issues or
    // with the X-Holo-Signature HMAC over the raw body.
    // The shared key the publishing service holds. A key reissued in its
    // dashboard is saved under the second name while the older value stays in
    // place, and both are accepted, so the sender keeps working whichever one
    // it is holding.
    const sharedKeys = [
      secrets.get('GRANDRANKER_SECRET') || '',
      secrets.get('GRANDRANKER_SECRET_2') || '',
    ].filter(Boolean);
    // Holo's secret is kept under either name; both are accepted so a value
    // saved under the older name still verifies. The signing secret Holo issues
    // is the one stored as HOLO_SIGNING_SECRET, so it is tried first.
    const holoKeys = [
      secrets.get('HOLO_SIGNING_SECRET') || '',
      secrets.get('HOLO_WEBHOOK_SECRET') || '',
    ].filter(Boolean);
    if (!sharedKeys.length && !holoKeys.length) {
      console.error('articles-webhook: no webhook key is set');
      return Response.json({ error: 'Webhook is not configured' }, { status: 500 });
    }

    const apiKey = req.headers.get('x-api-key') || '';
    const bearer = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const signature = req.headers.get('x-holo-signature') || '';
    let authorized =
      sharedKeys.some((key) => sameKey(apiKey, key)) ||
      holoKeys.some((key) => sameKey(bearer, key) || sameKey(apiKey, key));

    // The HMAC is only checked once the bearer has not already passed, so a
    // signature is never computed for a request that needs no body hashing.
    if (!authorized && signature) {
      for (const key of holoKeys) {
        if (sameKey(signature, `sha256=${await hmacHex(key, raw)}`)) {
          authorized = true;
          break;
        }
      }
    }

    if (!authorized) {
      // Which of the two failure kinds it was, so a rejection is never a
      // guessing game: no credential arrived at all, or one arrived and did
      // not match.
      const reason = signature || bearer || apiKey ? 'bad_credentials' : 'missing_credentials';
      console.warn(
        `articles-webhook: rejected ${req.headers.get('x-holo-event') || 'unnamed'} delivery ` +
          `${req.headers.get('x-holo-delivery') || ''} (${reason}; signature ${
            signature ? 'present' : 'absent'
          }, authorization ${bearer ? 'present' : 'absent'})`
      );
      return Response.json({ error: 'Unauthorized', reason }, { status: 401 });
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

    // Holo SEO publishing (contract version 1): one article per delivery. The
    // deliveryId is stable across retries, and the article is upserted on its
    // own id, so a retried delivery can only ever refresh the same row.
    const holoEvent = typeof payload.event === 'string' ? payload.event : '';
    if (holoEvent === 'article.published' || holoEvent === 'article.updated') {
      const deliveryId = typeof payload.deliveryId === 'string' ? payload.deliveryId : '';
      if (payload.test === true) {
        console.log(`articles-webhook: Holo test delivery ${deliveryId} acknowledged, nothing written`);
        return Response.json({ ok: true, message: 'Test webhook received' });
      }
      const article = payload.article;
      if (!article || typeof article !== 'object' || article.id == null || String(article.id).trim() === '') {
        return Response.json({ error: 'article.id is required' }, { status: 400 });
      }
      const result = await publishArticles(base44, [holoItem(article, payload.sentAt)]);
      const slug = typeof article.slug === 'string' ? article.slug : '';
      console.log(
        `articles-webhook: Holo ${holoEvent} ${deliveryId} article ${article.id} ` +
          `(${result.created} new, ${result.updated} updated)`
      );
      return Response.json({
        ok: true,
        event: holoEvent,
        ...result,
        ...(slug ? { url: `${appOrigin(req)}/blog/${encodeURIComponent(slug)}` } : {}),
      });
    }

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