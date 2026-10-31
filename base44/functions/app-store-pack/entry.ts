// Forced-download endpoint for the App Store Connect artwork. Each preset is a
// fixed public file this app uploaded: the response is served as an attachment
// with the exact filename Apple should see, so a click saves the PNG instead of
// opening it. Only the presets below can be requested — no caller-supplied URL.
const ASSETS: Record<string, { url: string; filename: string }> = {
  'ipad-1': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/e7c716d6b_lies-buster-ipad-logo-4.png',
    filename: 'ipad-1-lies-buster-2064x2752.png',
  },
  'ipad-2': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/ee151dcbe_lies-buster-ipad-logo-5.png',
    filename: 'ipad-2-lies-buster-2064x2752.png',
  },
  'ipad-3': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/73717d027_lies-buster-ipad-logo-6.png',
    filename: 'ipad-3-lies-buster-2064x2752.png',
  },
  'ipad-4': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/be33f2636_lies-buster-ipad-logo-7.png',
    filename: 'ipad-4-lies-buster-2064x2752.png',
  },
  'ipad-5': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/821955503_lies-buster-ipad-logo-8.png',
    filename: 'ipad-5-lies-buster-2064x2752.png',
  },
  'ipad-6': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/643e7c6d2_lies-buster-ipad-logo-9.png',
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
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/6be97fed8_lies-buster-phone-logo-4.png',
    filename: '5-lies-buster-screenshot-4-1179x2556.png',
  },
  'shot-5': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/1f3e562ca_lies-buster-phone-logo-5.png',
    filename: '6-lies-buster-screenshot-5-1179x2556.png',
  },
  'shot-6': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/3db9e3a5a_lies-buster-phone-logo-6.png',
    filename: '7-lies-buster-screenshot-6-1179x2556.png',
  },
  'shot-7': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/94f6965cb_lies-buster-phone-logo-7.png',
    filename: '8-lies-buster-screenshot-7-1179x2556.png',
  },
  'shot-8': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/2e2b38b24_lies-buster-phone-logo-8.png',
    filename: '9-lies-buster-screenshot-8-1179x2556.png',
  },
  'shot-9': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/dc3c804f7_lies-buster-phone-logo-9.png',
    filename: '10-lies-buster-screenshot-9-1179x2556.png',
  },
  search: {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/a8ef8094c_lies-buster-search-results-3840x2160.png',
    filename: '11-lies-buster-search-results-3840x2160.png',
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