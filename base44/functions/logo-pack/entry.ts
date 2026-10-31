// Forced-download endpoint for the in-app branding marks.
//
// The three PNGs already exist in public storage, but a storage link opens in
// the browser instead of saving, and an uploader needs an actual file. This
// returns each one as a real download with its own filename. Only these fixed
// assets are served, so the endpoint can never be pointed at another file.
const FILES: Record<string, { url: string; name: string }> = {
  banner: {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/b056f25d0_lies-buster-banner-5244x2950.png',
    name: 'lies-buster-banner-5244x2950.png',
  },
  '5244x2950': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/525d5d719_lies-buster-5244x2950.png',
    name: 'lies-buster-5244x2950.png',
  },
  '3840x2560': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/ebb9c3552_lies-buster-3840x2560.png',
    name: 'lies-buster-3840x2560.png',
  },
  '1920x1280': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/a345a5e10_lies-buster-1920x1280.png',
    name: 'lies-buster-1920x1280.png',
  },
};

export default async function (req) {
  try {
    const url = new URL(req.url);
    const body = await req.json().catch(() => ({}));
    const size = String(url.searchParams.get('size') || body?.size || '').toLowerCase();

    if (!size) {
      return Response.json({ sizes: Object.keys(FILES) });
    }

    const file = FILES[size];
    if (!file) {
      return Response.json({ error: 'Unknown size' }, { status: 400 });
    }

    const source = await fetch(file.url, { signal: AbortSignal.timeout(20000) });
    if (!source.ok) {
      console.error('logo-pack could not read the artwork:', source.status);
      return Response.json({ error: 'The artwork could not be read' }, { status: 502 });
    }
    const bytes = await source.arrayBuffer();

    return new Response(bytes, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Content-Disposition': `attachment; filename="${file.name}"`,
        'Content-Length': String(bytes.byteLength),
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('logo-pack failed:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}