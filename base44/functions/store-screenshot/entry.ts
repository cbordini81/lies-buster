// Exact-size App Store screenshots, served as a download.
//
// App Store Connect only accepts the exact pixel size of each display slot, and
// answers a missing one with "you must upload a screenshot for ...". Each preset
// below is one of those required slots, rendered from the app's own promotional
// card so the listing keeps the branding the rest of the artwork uses. Only the
// presets listed here can be requested — no caller-supplied URL or size.
import sharp from 'npm:sharp@0.35.5';

const BASE =
  'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/';

const PRESETS: Record<string, { width: number; height: number; filename: string; source: string }> = {
  // 13-inch iPad (iPad Pro 13" M4), portrait
  ipad13: {
    width: 2064,
    height: 2752,
    filename: 'lies-buster-ipad13-2064x2752.png',
    source: BASE + 'e02358956_lies-buster-ipad-art-4.png',
  },
  // iPhone with Dynamic Island, 6.9-inch (16 Pro Max), portrait
  iphone69: {
    width: 1320,
    height: 2868,
    filename: 'lies-buster-iphone69-1320x2868.png',
    source: BASE + '00486c9ee_lies-buster-d63-1.png',
  },
};

export default async function (req: Request) {
  try {
    const url = new URL(req.url);
    const name = url.searchParams.get('f') || url.searchParams.get('format') || '';
    const preset = PRESETS[name];
    if (!preset) {
      return Response.json(
        { error: 'Unknown format', available: Object.keys(PRESETS) },
        { status: 404 }
      );
    }

    const upstream = await fetch(preset.source, { signal: AbortSignal.timeout(30000) });
    if (!upstream.ok) {
      return Response.json({ error: 'Artwork unavailable' }, { status: 502 });
    }

    const png = await sharp(Buffer.from(await upstream.arrayBuffer()))
      .resize(preset.width, preset.height, { fit: 'cover', position: 'centre' })
      .png()
      .toBuffer();

    return new Response(png, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Content-Disposition': `attachment; filename="${preset.filename}"`,
        'Content-Length': String(png.byteLength),
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    });
  } catch (error) {
    console.error('store-screenshot failed', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}