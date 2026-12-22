// PNG encoder for the store artwork endpoints.
//
// The npm encoder this replaced wrote unfiltered scanlines, which is fine for
// flat art and wasteful for the cinematic posters the stores want: the largest
// slots came out at 9.1 MB, past the 8 MB ceiling App Store Connect enforces.
// Filtering each row is what brings those down to about 5.9 MB, so the encoder
// lives here and does its own filtering.
//
// Two colour types come out of it: 8-bit RGB (type 2) for store screenshots,
// which carry no transparency, and 8-bit RGBA (type 6) for the one slot that
// asks for a 32-bit PNG — Play's app icon. Its alpha is fully opaque, so the
// image is still a flat, transparent-free file.

// Fixed 4x4 pattern that nudges the darkest tones by one level, so dark
// gradients do not band once a store re-compresses them. A fixed pattern rather
// than noise because it still compresses.
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

// zlib-wrapped deflate, which is exactly what a PNG IDAT stream holds.
async function deflate(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

// channels is the bytes per pixel the file is written with: 3 for RGB, 4 for
// RGBA. The source is always RGBA, so alpha is simply dropped or flattened.
async function encode(rgba, width, height, channels) {
  const bpp = channels;
  const stride = width * bpp;
  const raw = new Uint8Array(stride * height);
  for (let y = 0, j = 0; y < height; y++) {
    const row = (y & 3) << 2;
    for (let x = 0; x < width; x++, j += bpp) {
      const i = (y * width + x) << 2;
      const dither = rgba[i] < 48 && BAYER4[row + (x & 3)] < 8 ? 1 : 0;
      raw[j] = Math.min(255, rgba[i] + dither);
      raw[j + 1] = Math.min(255, rgba[i + 1] + dither);
      raw[j + 2] = Math.min(255, rgba[i + 2] + dither);
      if (bpp === 4) raw[j + 3] = 255;
    }
  }

  // Each row keeps whichever of the five PNG filters makes it smallest.
  const filtered = new Uint8Array((stride + 1) * height);
  const candidates = [
    new Uint8Array(stride),
    new Uint8Array(stride),
    new Uint8Array(stride),
    new Uint8Array(stride),
    new Uint8Array(stride),
  ];
  const zeroRow = new Uint8Array(stride);

  for (let y = 0; y < height; y++) {
    const rowStart = y * stride;
    const prev = y === 0 ? zeroRow : raw.subarray(rowStart - stride, rowStart);

    for (let i = 0; i < stride; i++) {
      const x = raw[rowStart + i];
      const a = i >= bpp ? raw[rowStart + i - bpp] : 0;
      const b = prev[i];
      const c = i >= bpp ? prev[i - bpp] : 0;
      candidates[0][i] = x;
      candidates[1][i] = (x - a) & 255;
      candidates[2][i] = (x - b) & 255;
      candidates[3][i] = (x - ((a + b) >> 1)) & 255;
      // Paeth, inlined: a predictor call per byte was the slow part.
      const p = a + b - c;
      const pa = p > a ? p - a : a - p;
      const pb = p > b ? p - b : b - p;
      const pc = p > c ? p - c : c - p;
      const pred = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      candidates[4][i] = (x - pred) & 255;
    }

    // Cost is measured on every 4th byte rather than all of them: it picks the
    // same filter in practice and keeps a 5.9-megapixel slot to a few seconds.
    let best = 0;
    let bestCost = Infinity;
    for (let f = 0; f < 5; f++) {
      const cand = candidates[f];
      let cost = 0;
      for (let i = 0; i < stride; i += 4) {
        const v = cand[i];
        cost += v < 128 ? v : 256 - v;
      }
      if (cost < bestCost) {
        bestCost = cost;
        best = f;
      }
    }
    const at = y * (stride + 1);
    filtered[at] = best;
    filtered.set(candidates[best], at + 1);
  }

  const ihdr = new Uint8Array(13);
  const view = new DataView(ihdr.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  ihdr[8] = 8; // bit depth
  ihdr[9] = bpp === 4 ? 6 : 2; // colour type: truecolour with / without alpha

  const parts = [
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', await deflate(filtered)),
    chunk('IEND', new Uint8Array(0)),
  ];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

// 24-bit truecolour: every store screenshot and feature graphic.
export async function encodeFlatPng(rgba, width, height) {
  return encode(rgba, width, height, 3);
}

// 32-bit truecolour with an opaque alpha channel: Play's app icon slot.
export async function encodeRgbaPng(rgba, width, height) {
  return encode(rgba, width, height, 4);
}