// Reads what Google last stored for the homepage, and whether the testimonial
// that Gemini kept quoting is gone from the live page. Called by the scheduled
// workflow that emails Claudia the morning after she requested indexing.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const HOME = 'https://liesbuster.com/';
// The wording Gemini reported. If none of it is on the live page, the only
// copy left anywhere is Google's stored one.
const NEEDLES = ['princess88', 'decade of therapy', 'this actually works'];
// What Google's stored copy said before indexing was requested. Anything newer
// than this means it has re-read the page.
const BASELINE_CRAWL = '2026-12-03T04:13:40Z';

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const conn = await base44.asServiceRole.connectors.getConnection('google_search_console');
    const token = conn?.accessToken;
    if (!token) return Response.json({ error: 'Search Console is not connected' }, { status: 400 });

    const inspectRes = await fetch(
      'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inspectionUrl: HOME,
          siteUrl: 'https://liesbuster.com/',
          languageCode: 'en-AU',
        }),
        signal: AbortSignal.timeout(15000),
      }
    );
    const inspection = await inspectRes.json().catch(() => ({}));
    if (!inspectRes.ok) {
      console.error('crawl check failed', inspectRes.status, inspection?.error?.message);
      return Response.json(
        { error: inspection?.error?.message || 'Search Console could not read the page' },
        { status: 500 }
      );
    }

    const indexStatus = inspection?.inspectionResult?.indexStatusResult || {};

    // The live page, read the same way: if the wording is not there, the copy
    // Gemini is quoting can only be Google's older one.
    let quoteOnLivePage = null;
    try {
      const pageRes = await fetch(HOME, { signal: AbortSignal.timeout(15000) });
      const html = (await pageRes.text()).toLowerCase();
      quoteOnLivePage = NEEDLES.some((n) => html.includes(n));
    } catch (e) {
      console.error('live page read failed', e?.message);
    }

    const when = (iso: string) =>
      iso
        ? new Date(iso).toLocaleString('en-AU', {
            timeZone: 'Australia/Brisbane',
            dateStyle: 'long',
            timeStyle: 'short',
          })
        : 'not recorded';

    return Response.json({
      last_crawl_time: indexStatus.lastCrawlTime || null,
      crawl_date: when(indexStatus.lastCrawlTime),
      // False while Google's stored copy is still the one from before the
      // request, which is the only case worth emailing about.
      recrawled:
        !!indexStatus.lastCrawlTime &&
        new Date(indexStatus.lastCrawlTime).getTime() > new Date(BASELINE_CRAWL).getTime(),
      verdict: indexStatus.verdict || 'unknown',
      coverage_state: indexStatus.coverageState || 'unknown',
      quote_on_live_page: quoteOnLivePage,
      quote_state:
        quoteOnLivePage === null
          ? 'The live page could not be read just now.'
          : quoteOnLivePage
            ? 'The wording is still on the live page.'
            : 'The wording is not on the live page.',
      checked_at: when(new Date().toISOString()),
    });
  } catch (error) {
    console.error('seo-crawl-check failed', error?.message);
    return Response.json({ error: error?.message }, { status: 500 });
  }
}