// Exact-size App Store screenshots, served as a file download.
//
// App Store Connect accepts only the exact pixel size of each display slot, so
// every preset below is one of those slots, rendered from the app's own
// promotional card and encoded by the shared filtered PNG encoder — that
// filtering is what keeps the largest slots under Apple's 8 MB file ceiling.
// Only these presets are servable: no caller-supplied URL, size or filename.
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';
import { decodePngToRgba, toExactSize, overlayLogo } from '../../shared/pngCanvas.ts';
import { encodeFlatPng } from '../../shared/pngEncode.ts';

// Every call decodes, rescales and re-encodes a full-size image, so the URL is
// capped: a person saving their store screenshots needs a dozen, a script
// hammering it would otherwise use the app's processing time for free.
const downloadLimitOk = createRateLimiter(60);

const BASE =
  'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/';

// The brand mark itself. It is always laid over the poster art, never left out
// and never redrawn by an image model.
const LOGO =
  'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/efa7fb120_logo.png';

const PRESETS: Record<
  string,
  {
    width: number;
    height: number;
    filename: string;
    source: string;
    logoWidth: number;
    logoCenterY: number;
  }
> = {
  // 13-inch iPad (iPad Pro 13"), portrait — dramatic poster, 3:4
  ipad13: {
    width: 2064,
    height: 2752,
    filename: 'lies-buster-ipad13-2064x2752.png',
    source: BASE + '1f7cb1a1c_generated_a05c62d6.png',
    logoWidth: 0.42,
    logoCenterY: 0.2,
  },
  // iPhone with Dynamic Island, large display (16/17/18 Pro Max), portrait.
  // Accepted, but optional — App Store Connect only requires the medium one.
  iphone69: {
    width: 1320,
    height: 2868,
    filename: 'lies-buster-iphone69-1320x2868.png',
    source: BASE + '701ba46d7_generated_435d5a73.png',
    logoWidth: 0.56,
    logoCenterY: 0.165,
  },
  // iPhone with Dynamic Island, medium display — the one size App Store
  // Connect actually requires to submit an iPhone app (16/17/18 Pro, iPhone 15
  // Pro and up). Same 0.46 portrait shape as the tall poster above, so the art
  // needs no reframing at all.
  iphoneMedium: {
    width: 1206,
    height: 2622,
    filename: 'lies-buster-iphone-medium-1206x2622.png',
    source: BASE + '701ba46d7_generated_435d5a73.png',
    logoWidth: 0.56,
    logoCenterY: 0.165,
  },
  // The other portrait size the medium slot still accepts.
  iphoneMediumAlt: {
    width: 1179,
    height: 2556,
    filename: 'lies-buster-iphone-medium-1179x2556.png',
    source: BASE + '701ba46d7_generated_435d5a73.png',
    logoWidth: 0.56,
    logoCenterY: 0.165,
  },
  // iPhone with Face ID (medium display) — 6.1" and 5.8" slots, the ones the
  // older 1242 x 2688 file belongs beside. Both accept these two sizes.
  iphone61: {
    width: 1170,
    height: 2532,
    filename: 'lies-buster-iphone-61-1170x2532.png',
    source: BASE + '701ba46d7_generated_435d5a73.png',
    logoWidth: 0.56,
    logoCenterY: 0.165,
  },
  iphone58: {
    width: 1125,
    height: 2436,
    filename: 'lies-buster-iphone-58-1125x2436.png',
    source: BASE + '701ba46d7_generated_435d5a73.png',
    logoWidth: 0.56,
    logoCenterY: 0.165,
  },
  // iPhone with Face ID (large display) — 6.5" slot. 1242 x 2688 only ever
  // belonged here; App Store Connect rejects it in a medium slot.
  iphone65: {
    width: 1242,
    height: 2688,
    filename: 'lies-buster-iphone-65-1242x2688.png',
    source: BASE + '701ba46d7_generated_435d5a73.png',
    logoWidth: 0.56,
    logoCenterY: 0.165,
  },
  iphone65Alt: {
    width: 1284,
    height: 2778,
    filename: 'lies-buster-iphone-65-1284x2778.png',
    source: BASE + '701ba46d7_generated_435d5a73.png',
    logoWidth: 0.56,
    logoCenterY: 0.165,
  },
  // iPhone Duo, outer (cover) display, portrait. Its shape is close to the
  // 13-inch iPad poster, so that artwork carries over with a slight side crop.
  duoOuter: {
    width: 1398,
    height: 2034,
    filename: 'lies-buster-duo-outer-1398x2034.png',
    source: BASE + '1f7cb1a1c_generated_a05c62d6.png',
    logoWidth: 0.42,
    logoCenterY: 0.2,
  },
  // iPhone Duo, inner (folding) display, portrait.
  duoInner: {
    width: 2007,
    height: 2853,
    filename: 'lies-buster-duo-inner-2007x2853.png',
    source: BASE + '1f7cb1a1c_generated_a05c62d6.png',
    logoWidth: 0.42,
    logoCenterY: 0.2,
  },
  // Apple Watch, Ultra 4/3 — the newest accepted watch size.
  watchUltra: {
    width: 422,
    height: 514,
    filename: 'lies-buster-watch-ultra-422x514.png',
    source: BASE + '1f7cb1a1c_generated_a05c62d6.png',
    logoWidth: 0.38,
    logoCenterY: 0.22,
  },
  // Apple Watch Series 10/11/12.
  watch46: {
    width: 416,
    height: 496,
    filename: 'lies-buster-watch-46mm-416x496.png',
    source: BASE + '1f7cb1a1c_generated_a05c62d6.png',
    logoWidth: 0.38,
    logoCenterY: 0.22,
  },
  // Apple Watch Series 7/8/9.
  watch45: {
    width: 396,
    height: 484,
    filename: 'lies-buster-watch-45mm-396x484.png',
    source: BASE + '1f7cb1a1c_generated_a05c62d6.png',
    logoWidth: 0.38,
    logoCenterY: 0.22,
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

    // The brand mark goes on every poster, always from the real file.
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

    // Eight-bit RGB with filtered scanlines: store images carry no transparency,
    // and the filtering is what keeps the largest slots under Apple's 8 MB cap.
    const png = await encodeFlatPng(rgba, preset.width, preset.height);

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
    console.error('app-store-screenshot failed', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}