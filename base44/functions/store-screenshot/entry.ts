// Exact-size App Store screenshots, served as a file download.
//
// App Store Connect accepts only the exact pixel size of each display slot.
// Each preset below is one of the two slots it refuses to publish without,
// rendered from the app's own promotional card. Only these presets are
// servable — no caller-supplied URL, size or filename.
import { decode as decodePng, encode as encodePng } from 'npm:fast-png@6.2.0';

const BASE =
  'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/';

const PRESETS: Record<string, { width: number; height: number; filename: string; source: string }> = {
  // 13-inch iPad (iPad Pro 13"), portrait — dramatic poster, 3:4
  ipad13: {
    width: 2064,
    height: 2752,
    filename: 'lies-buster-ipad13-2064x2752.png',
    source: BASE + 'a55e61d9a_generated_99e6bac7.png',
  },
  // iPhone with Dynamic Island, 6.9-inch (16 Pro Max), portrait — tall poster
  iphone69: {
    width: 1320,
    height: 2868,
    filename: 'lies-buster-iphone69-1320x2868.png',
    source: BASE + '09aed8e7d_generated_903d49bc.png',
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

export default async function (req: Request) {
  try {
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

    // App Store screenshots carry no transparency, and dropping it keeps the
    // file comfortably inside Apple's size limit.
    const rgb = new Uint8Array((preset.width * preset.height) * 3);
    for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
      rgb[j] = rgba[i];
      rgb[j + 1] = rgba[i + 1];
      rgb[j + 2] = rgba[i + 2];
    }
    const png = encodePng({ width: preset.width, height: preset.height, data: rgb, channels: 3 });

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