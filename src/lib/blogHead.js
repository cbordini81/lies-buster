// Every tag a blog page writes into the document head goes through here, so the
// page leaves nothing behind when the reader moves on.
//
// Search engines and AI crawlers are served the rendered page by the platform,
// which means the tags set here — canonical, og:*, and the article's own
// structured data — are what they read.

const MARK = 'data-blog-head';

export function applyHead({ title, description, canonical, image, type = 'article', jsonLd }) {
  const restores = [];

  const previousTitle = document.title;
  if (title) document.title = title;

  const upsertMeta = (attr, key, content) => {
    if (!content) return;
    const existing = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (existing) {
      const previous = existing.getAttribute('content');
      restores.push(() => {
        if (previous === null) existing.removeAttribute('content');
        else existing.setAttribute('content', previous);
      });
      existing.setAttribute('content', content);
      return;
    }
    const created = document.createElement('meta');
    created.setAttribute(attr, key);
    created.setAttribute('content', content);
    created.setAttribute(MARK, '1');
    document.head.appendChild(created);
  };

  const upsertLink = (rel, href) => {
    if (!href) return;
    const existing = document.head.querySelector(`link[rel="${rel}"]`);
    if (existing) {
      const previous = existing.getAttribute('href');
      restores.push(() => {
        if (previous === null) existing.removeAttribute('href');
        else existing.setAttribute('href', previous);
      });
      existing.setAttribute('href', href);
      return;
    }
    const created = document.createElement('link');
    created.setAttribute('rel', rel);
    created.setAttribute('href', href);
    created.setAttribute(MARK, '1');
    document.head.appendChild(created);
  };

  upsertMeta('name', 'description', description);
  upsertMeta('property', 'og:type', type);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:image', image);
  upsertMeta('property', 'og:url', canonical);
  upsertMeta('name', 'twitter:card', image ? 'summary_large_image' : 'summary');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', image);
  upsertLink('canonical', canonical);

  if (jsonLd) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute(MARK, '1');
    script.textContent = typeof jsonLd === 'string' ? jsonLd : JSON.stringify(jsonLd);
    document.head.appendChild(script);
  }

  return () => {
    document.title = previousTitle;
    document.head.querySelectorAll(`[${MARK}]`).forEach((element) => element.remove());
    restores.forEach((restore) => restore());
  };
}

// A missing article is a real 404, so the platform hands crawlers that status
// instead of a 200 page.
export function markNotFound() {
  const tag = document.createElement('meta');
  tag.setAttribute('name', 'prerender-status-code');
  tag.setAttribute('content', '404');
  tag.setAttribute(MARK, '1');
  document.head.appendChild(tag);

  const robots = document.createElement('meta');
  robots.setAttribute('name', 'robots');
  robots.setAttribute('content', 'noindex, follow');
  robots.setAttribute(MARK, '1');
  document.head.appendChild(robots);

  return () => {
    tag.remove();
    robots.remove();
  };
}