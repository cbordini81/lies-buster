import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// The app's sitemap, built fresh on every request so a newly published article
// is listed as soon as it lands. The /sitemap.xml file in the app points here
// as a sitemap index, which keeps that address valid XML while the article list
// stays live.
//
// It lists the app's own pages plus /blog and every article.

const SITE = 'https://liesbuster.com';

const PAGES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/features', changefreq: 'monthly', priority: '0.9' },
  { path: '/faq', changefreq: 'monthly', priority: '0.6' },
  { path: '/support', changefreq: 'monthly', priority: '0.5' },
  { path: '/privacy', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms', changefreq: 'yearly', priority: '0.3' },
];

function escapeXml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function urlEntry(loc: string, lastmod?: string, changefreq?: string, priority?: string): string {
  const parts = [`    <loc>${escapeXml(loc)}</loc>`];
  if (lastmod) parts.push(`    <lastmod>${escapeXml(lastmod)}</lastmod>`);
  if (changefreq) parts.push(`    <changefreq>${changefreq}</changefreq>`);
  if (priority) parts.push(`    <priority>${priority}</priority>`);
  return `  <url>\n${parts.join('\n')}\n  </url>`;
}

export default async function (req: Request): Promise<Response> {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const base44 = createClientFromRequest(req);

    // Every article, a page at a time, so a large blog never loads at once.
    const articles: any[] = [];
    let cursor: string | undefined;
    for (let i = 0; i < 25; i++) {
      const page = await base44.asServiceRole.entities.Article.list({
        sort: '-published_at',
        limit: 200,
        ...(cursor ? { cursor } : {}),
      });
      articles.push(...(page?.items || []));
      if (!page?.has_more || !page?.next_cursor) break;
      cursor = page.next_cursor;
    }

    const entries = PAGES.map((page) => urlEntry(`${SITE}${page.path}`, undefined, page.changefreq, page.priority));

    entries.push(urlEntry(`${SITE}/blog`, undefined, 'daily', '0.8'));

    for (const article of articles) {
      const slug = typeof article.slug === 'string' ? article.slug.trim() : '';
      if (!slug) continue;
      const lastmod = article.updated_at || article.published_at || undefined;
      entries.push(urlEntry(`${SITE}/blog/${encodeURIComponent(slug)}`, lastmod, 'monthly', '0.7'));
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;

    return new Response(req.method === 'HEAD' ? null : xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
      },
    });
  } catch (error) {
    console.error('articles-sitemap error:', error);
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>\n`, {
      status: 500,
      headers: { 'Content-Type': 'application/xml; charset=utf-8' },
    });
  }
}