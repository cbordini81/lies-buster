// Exact-size App Store screenshots, served as a file download.
//
// App Store Connect accepts only the exact pixel size of each display slot.
// Each preset below is one of the two slots it refuses to publish without,
// rendered from the app's own promotional card. Only these presets are
// servable — no caller-supplied URL, size or filename.
import { decode as decodePng, encode as encodePng } from 'npm:fast-png@6.2.0';
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';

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

// Reads any decoded PNG as straight RGBA, whatever channel count it arrived in.
function toRgba(image: { width: number; height: number; data: Uint8Array | Uint16Array }) {
  const channels = Math.round(image.data.length / (image.width * image.height));
  const source = image.data as Uint8Array;
  if (channels === 4) return source;
  const rgba = new Uint8Array(image.width * image.height * 4);
  for (let i = 0; i < image.width * image.height; i++) {
    const from = i * channels;
    const to = i * 4;
    rgba[to] = source[from];
    rgba[to + 1] = channels > 1 ? source[from + 1] : source[from];
    rgba[to + 2] = channels > 2 ? source[from + 2] : source[from];
    rgba[to + 3] = 255;
  }
  return rgba;
}

// Bilinear resample that fills the target exactly, cropping from the centre so
// the card is never stretched.
function toExactSize(src: { width: number; height: number; data: Uint8Array }, width: number, height: number) {
  const scale = Math.max(width / src.width, height / src.height);
  const offsetX = (src.width * scale - width) / 2;
  const offsetY = (src.height * scale - height) / 2;
  const out = new Uint8Array(width * height * 4);

  for (let y = 0; y < height; y++) {
    const sy = Math.min(src.height - 1, Math.max(0, (y + offsetY) / scale));
    const y0 = Math.floor(sy);
    const y1 = Math.min(src.height - 1, y0 + 1);
    const fy = sy - y0;
    for (let x = 0; x < width; x++) {
      const sx = Math.min(src.width - 1, Math.max(0, (x + offsetX) / scale));
      const x0 = Math.floor(sx);
      const x1 = Math.min(src.width - 1, x0 + 1);
      const fx = sx - x0;

      const a = (src.width * y0 + x0) << 2;
      const b = (src.width * y0 + x1) << 2;
      const c = (src.width * y1 + x0) << 2;
      const d = (src.width * y1 + x1) << 2;
      const o = (width * y + x) << 2;

      for (let ch = 0; ch < 3; ch++) {
        const top = src.data[a + ch] * (1 - fx) + src.data[b + ch] * fx;
        const bottom = src.data[c + ch] * (1 - fx) + src.data[d + ch] * fx;
        out[o + ch] = Math.round(top * (1 - fy) + bottom * fy);
      }
      out[o + 3] = 255;
    }
  }
  return out;
}

// Lays the brand mark over the finished canvas. The mark arrives as a square
// tile carrying its own dark surround, so it is feathered into a soft circle:
// the artwork melts into the poster instead of sitting on it as a pasted square.
function overlayLogo(
  canvas: Uint8Array,
  canvasWidth: number,
  canvasHeight: number,
  logo: { width: number; height: number; data: Uint8Array },
  size: number,
  centerY: number
) {
  const mark =
    logo.width === size && logo.height === size
      ? logo.data
      : toExactSize(logo, size, size);
  const x0 = Math.round((canvasWidth - size) / 2);
  const y0 = Math.round(centerY - size / 2);
  const radius = size / 2;
  const solid = 0.7; // fully opaque to here, then fades out to the edge

  for (let y = 0; y < size; y++) {
    const ty = y0 + y;
    if (ty < 0 || ty >= canvasHeight) continue;
    const cy = y + 0.5 - radius;
    for (let x = 0; x < size; x++) {
      const tx = x0 + x;
      if (tx < 0 || tx >= canvasWidth) continue;
      const cx = x + 0.5 - radius;
      const distance = Math.sqrt(cx * cx + cy * cy) / radius;
      if (distance >= 1) continue;

      let alpha = 1;
      if (distance > solid) {
        const t = (distance - solid) / (1 - solid);
        alpha = 1 - t * t * (3 - 2 * t);
      }

      const from = (size * y + x) << 2;
      const to = (canvasWidth * ty + tx) << 2;
      for (let ch = 0; ch < 3; ch++) {
        canvas[to + ch] = Math.round(canvas[to + ch] * (1 - alpha) + mark[from + ch] * alpha);
      }
    }
  }
}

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

    const decoded = decodePng(new Uint8Array(await upstream.arrayBuffer()));
    const source = {
      width: decoded.width,
      height: decoded.height,
      data: toRgba(decoded),
    };
    const rgba =
      source.width === preset.width && source.height === preset.height
        ? source.data
        : toExactSize(source, preset.width, preset.height);

    // The brand mark goes on every poster, always from the real file.
    const markUpstream = await fetch(LOGO, { signal: AbortSignal.timeout(30000) });
    if (!markUpstream.ok) return Response.json({ error: 'Brand mark unavailable' }, { status: 502 });
    const markDecoded = decodePng(new Uint8Array(await markUpstream.arrayBuffer()));
    overlayLogo(
      rgba,
      preset.width,
      preset.height,
      { width: markDecoded.width, height: markDecoded.height, data: toRgba(markDecoded) },
      Math.round(preset.width * preset.logoWidth),
      Math.round(preset.height * preset.logoCenterY)
    );

    // App Store screenshots carry no transparency, and dropping it keeps the
    // file comfortably inside Apple's size limit.
    // A single level of noise is added while the transparency is dropped: dark
    // cinematic gradients otherwise show visible step banding once Apple
    // re-compresses them.
    const rgb = new Uint8Array((preset.width * preset.height) * 3);
    for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
      const dither = rgba[i] < 48 && Math.random() < 0.5 ? 1 : 0;
      rgb[j] = Math.min(255, rgba[i] + dither);
      rgb[j + 1] = Math.min(255, rgba[i + 1] + dither);
      rgb[j + 2] = Math.min(255, rgba[i + 2] + dither);
    }
    const png = encodePng({
      width: preset.width,
      height: preset.height,
      data: rgb,
      channels: 3,
      level: 9,
    });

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