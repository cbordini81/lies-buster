// Forced-download endpoint for the App Store Connect artwork. Each preset is a
// fixed public file this app uploaded: the response is served as an attachment
// with the exact filename Apple should see, so a click saves the PNG instead of
// opening it. Only the presets below can be requested — no caller-supplied URL.
const ASSETS: Record<string, { url: string; filename: string }> = {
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
  search: {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/a8ef8094c_lies-buster-search-results-3840x2160.png',
    filename: '5-lies-buster-search-results-3840x2160.png',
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