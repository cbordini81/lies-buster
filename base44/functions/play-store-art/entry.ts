// Exact-size Google Play listing artwork, served as a file download.
//
// Play Console will not publish a listing without a 512 x 512 app icon, a
// 1024 x 500 feature graphic and at least two phone screenshots. Every preset
// below is rendered from the app's own promotional art at the exact size Play
// accepts; only these presets are servable — no caller-supplied URL or size.
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';
import { decodePngToRgba, toExactSize, overlayLogo } from '../../shared/pngCanvas.ts';
import { encodeFlatPng, encodeRgbaPng } from '../../shared/pngEncode.ts';

// Each call decodes, rescales and re-encodes a full-size image, so the URL is
// capped: a person saving their listing art needs a dozen, a script hammering it
// would otherwise use the app's processing time for free.
const downloadLimitOk = createRateLimiter(60);

const BASE =
  'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/';

// The brand mark itself. It is the app icon, and is laid over poster art rather
// than ever being redrawn by an image model.
const LOGO =
  'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/efa7fb120_logo.png';

type Preset = {
  // Written as a 32-bit PNG. Only Play's icon slot asks for that.
  rgba?: boolean;
  width: number;
  height: number;
  filename: string;
  source: string;
  // 0 means the source already carries the brand mark, so it is not laid again.
  logoWidth: number;
  logoCenterY: number;
};

const PRESETS: Record<string, Preset> = {
  // Play Console's app icon slot: 512 x 512, no transparency.
  icon: {
    width: 512,
    height: 512,
    filename: 'lies-buster-play-icon-512x512.png',
    source: LOGO,
    logoWidth: 0,
    logoCenterY: 0,
    rgba: true,
  },
  // Play's feature graphic slot: 1024 x 500, shown at the top of the listing.
  // The wide cinematic banner already carries the mark.
  feature: {
    width: 1024,
    height: 500,
    filename: 'lies-buster-play-feature-1024x500.png',
    source: BASE + 'd3bcdb236_lies-buster-banner-5244x2950.png',
    logoWidth: 0,
    logoCenterY: 0,
  },
  // Phone screenshots: 1080 x 2160 is the tallest shape Play accepts (no side
  // may be more than twice the other) and keeps the cards' framing intact.
  'phone-1': {
    width: 1080,
    height: 2160,
    filename: 'lies-buster-play-phone-1-1080x2160.png',
    source: BASE + '475aa3b82_lies-buster-phone-art-4.png',
    logoWidth: 0,
    logoCenterY: 0,
  },
  'phone-2': {
    width: 1080,
    height: 2160,
    filename: 'lies-buster-play-phone-2-1080x2160.png',
    source: BASE + '0b2ab08bf_lies-buster-phone-art-5.png',
    logoWidth: 0,
    logoCenterY: 0,
  },
  'phone-3': {
    width: 1080,
    height: 2160,
    filename: 'lies-buster-play-phone-3-1080x2160.png',
    source: BASE + 'bf11f80fd_lies-buster-phone-art-6.png',
    logoWidth: 0,
    logoCenterY: 0,
  },
  'phone-4': {
    width: 1080,
    height: 2160,
    filename: 'lies-buster-play-phone-4-1080x2160.png',
    source: BASE + '1a95a9d41_lies-buster-phone-art-7.png',
    logoWidth: 0,
    logoCenterY: 0,
  },
  'phone-5': {
    width: 1080,
    height: 2160,
    filename: 'lies-buster-play-phone-5-1080x2160.png',
    source: BASE + '872009746_lies-buster-phone-art-8.png',
    logoWidth: 0,
    logoCenterY: 0,
  },
  'phone-6': {
    width: 1080,
    height: 2160,
    filename: 'lies-buster-play-phone-6-1080x2160.png',
    source: BASE + '89e412fff_lies-buster-phone-art-9.png',
    logoWidth: 0,
    logoCenterY: 0,
  },
};

export default async function (req: Request) {
  try {
    if (!downloadLimitOk(getClientIP(req))) {
      return Response.json({ error: 'Too many downloads. Please try again later.' }, { status: 429 });
    }

    const name = new URL(req.url).searchParams.get('f') || '';
    const preset = PRESETS[name];
    if (!preset) {
      return Response.json(
        { error: 'Unknown format', available: Object.keys(PRESETS) },
        { status: 404 }
      );
    }

    const upstream = await fetch(preset.source, { signal: AbortSignal.timeout(30000) });
    if (!upstream.ok) return Response.json({ error: 'Artwork unavailable' }, { status: 502 });

    const source = decodePngToRgba(await upstream.arrayBuffer());
    const rgba =
      source.width === preset.width && source.height === preset.height
        ? source.data
        : toExactSize(source, preset.width, preset.height);

    if (preset.logoWidth > 0) {
      const markUpstream = await fetch(LOGO, { signal: AbortSignal.timeout(30000) });
      if (!markUpstream.ok) return Response.json({ error: 'Brand mark unavailable' }, { status: 502 });
      overlayLogo(
        rgba,
        preset.width,
        preset.height,
        decodePngToRgba(await markUpstream.arrayBuffer()),
        Math.round(preset.width * preset.logoWidth),
        Math.round(preset.height * preset.logoCenterY)
      );
    }

    // Play's icon slot is the one file it asks for as a 32-bit PNG; the icon's
    // alpha is opaque, so nothing is see-through.
    const png = preset.rgba
      ? await encodeRgbaPng(rgba, preset.width, preset.height)
      : await encodeFlatPng(rgba, preset.width, preset.height);

    return new Response(png, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Content-Disposition': `attachment; filename="${preset.filename}"`,
        'Content-Length': String(png.byteLength),
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        // The in-app dialog saves these with fetch(), and in the builder preview
        // the page origin is not this one — without this the browser blocks the
        // read. Public artwork, no credentials, so any origin may ask.
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    console.error('play-store-art failed', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}