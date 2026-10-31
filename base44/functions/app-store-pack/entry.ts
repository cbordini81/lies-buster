// Forced-download endpoint for the App Store Connect artwork. Each preset is a
// fixed public file this app uploaded: the response is served as an attachment
// with the exact filename Apple should see, so a click saves the PNG instead of
// opening it. Only the presets below can be requested — no caller-supplied URL.
const ASSETS: Record<string, { url: string; filename: string }> = {
  'ipad-1': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/e02358956_lies-buster-ipad-art-4.png',
    filename: 'ipad-1-lies-buster-2064x2752.png',
  },
  'ipad-2': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/b528fbb57_lies-buster-ipad-art-5.png',
    filename: 'ipad-2-lies-buster-2064x2752.png',
  },
  'ipad-3': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/42c8ac324_lies-buster-ipad-art-6.png',
    filename: 'ipad-3-lies-buster-2064x2752.png',
  },
  'ipad-4': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/3a1ab418d_lies-buster-ipad-art-7.png',
    filename: 'ipad-4-lies-buster-2064x2752.png',
  },
  'ipad-5': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/87b13b8f3_lies-buster-ipad-art-8.png',
    filename: 'ipad-5-lies-buster-2064x2752.png',
  },
  'ipad-6': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/dbb5b0192_lies-buster-ipad-art-9.png',
    filename: 'ipad-6-lies-buster-2064x2752.png',
  },
  header: {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/1e01c5a94_lies-buster-header.png',
    filename: '1-lies-buster-header-3840x1646.png',
  },
  'shot-1': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/379621f73_lies-buster-1179x2556-1.png',
    filename: '2-lies-buster-screenshot-1-1179x2556.png',
  },
  'shot-2': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/10e28c4a4_lies-buster-1179x2556-2.png',
    filename: '3-lies-buster-screenshot-2-1179x2556.png',
  },
  'shot-3': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/d56556ee6_lies-buster-1179x2556-3.png',
    filename: '4-lies-buster-screenshot-3-1179x2556.png',
  },
  'shot-4': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/475aa3b82_lies-buster-phone-art-4.png',
    filename: '5-lies-buster-screenshot-4-1179x2556.png',
  },
  'shot-5': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/0b2ab08bf_lies-buster-phone-art-5.png',
    filename: '6-lies-buster-screenshot-5-1179x2556.png',
  },
  'shot-6': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/bf11f80fd_lies-buster-phone-art-6.png',
    filename: '7-lies-buster-screenshot-6-1179x2556.png',
  },
  'shot-7': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/1a95a9d41_lies-buster-phone-art-7.png',
    filename: '8-lies-buster-screenshot-7-1179x2556.png',
  },
  'shot-8': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/872009746_lies-buster-phone-art-8.png',
    filename: '9-lies-buster-screenshot-8-1179x2556.png',
  },
  'shot-9': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/89e412fff_lies-buster-phone-art-9.png',
    filename: '10-lies-buster-screenshot-9-1179x2556.png',
  },
  search: {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/a8ef8094c_lies-buster-search-results-3840x2160.png',
    filename: '11-lies-buster-search-results-3840x2160.png',
  },
  // iPhone 6.5" display — same cards, second phone slot
  'duo-1': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/caa6216f1_lies-buster-duo-1.png',
    filename: '12-lies-buster-iphone65-1-1242x2688.png',
  },
  'duo-2': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/a20ff9892_lies-buster-duo-2.png',
    filename: '13-lies-buster-iphone65-2-1242x2688.png',
  },
  'duo-3': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/6d2e53e24_lies-buster-duo-3.png',
    filename: '14-lies-buster-iphone65-3-1242x2688.png',
  },
  'duo-4': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/967e66db6_lies-buster-duo-4.png',
    filename: '15-lies-buster-iphone65-4-1242x2688.png',
  },
  'duo-5': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/d6d046c22_lies-buster-duo-5.png',
    filename: '16-lies-buster-iphone65-5-1242x2688.png',
  },
  'duo-6': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/99d48d706_lies-buster-duo-6.png',
    filename: '17-lies-buster-iphone65-6-1242x2688.png',
  },
  // iPad 11-inch
  'ipad11-1': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/1e77e2629_lies-buster-ipad11-1.png',
    filename: 'ipad11-1-lies-buster-1668x2388.png',
  },
  'ipad11-2': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/c200b44b1_lies-buster-ipad11-2.png',
    filename: 'ipad11-2-lies-buster-1668x2388.png',
  },
  'ipad11-3': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/3e9f0f683_lies-buster-ipad11-3.png',
    filename: 'ipad11-3-lies-buster-1668x2388.png',
  },
  'ipad11-4': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/9dbaaee3c_lies-buster-ipad11-4.png',
    filename: 'ipad11-4-lies-buster-1668x2388.png',
  },
  'ipad11-5': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/1da66c6b5_lies-buster-ipad11-5.png',
    filename: 'ipad11-5-lies-buster-1668x2388.png',
  },
  'ipad11-6': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/537357081_lies-buster-ipad11-6.png',
    filename: 'ipad11-6-lies-buster-1668x2388.png',
  },
};

export default async function (req: Request) {
  try {
    const url = new URL(req.url);
    let name = url.searchParams.get('a') || url.searchParams.get('name') || '';
    if (!name && req.method === 'POST') {
      const body = await req.json().catch(() => ({}));
      name = body?.a || body?.name || '';
    }

    const asset = ASSETS[name];
    if (!asset) {
      return Response.json({ error: 'Unknown asset', available: Object.keys(ASSETS) }, { status: 404 });
    }

    const upstream = await fetch(asset.url, { signal: AbortSignal.timeout(30000) });
    if (!upstream.ok) {
      return Response.json({ error: 'Artwork unavailable' }, { status: 502 });
    }
    const bytes = await upstream.arrayBuffer();

    return new Response(bytes, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Content-Disposition': `attachment; filename="${asset.filename}"`,
        'Content-Length': String(bytes.byteLength),
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    });
  } catch (error) {
    console.error('app-store-pack failed', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}