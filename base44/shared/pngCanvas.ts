// PNG canvas helpers shared by the store artwork endpoints (App Store and
// Google Play). Both render a fixed public poster to an exact pixel size, drop
// the alpha channel and lay the real brand mark over the result, so the pixel
// work lives here once instead of in each function.
import { decode as decodePng, encode as encodePng } from 'npm:fast-png@6.2.0';

export type RgbaImage = { width: number; height: number; data: Uint8Array };

// Reads any decoded PNG as straight RGBA, whatever channel count it arrived in.
function toRgba(image: { width: number; height: number; data: Uint8Array | Uint16Array }): Uint8Array {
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

// One PNG buffer straight to RGBA pixels, the shape every preset works with.
export function decodePngToRgba(buffer: ArrayBuffer): RgbaImage {
  const decoded = decodePng(new Uint8Array(buffer));
  return { width: decoded.width, height: decoded.height, data: toRgba(decoded) };
}

// Bilinear resample that fills the target exactly, cropping from the centre so
// the art is never stretched.
export function toExactSize(src: RgbaImage, width: number, height: number): Uint8Array {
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
export function overlayLogo(
  canvas: Uint8Array,
  canvasWidth: number,
  canvasHeight: number,
  logo: RgbaImage,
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

// Store images carry no transparency, and dropping it keeps the file well inside
// both stores' size limits. A single level of noise is added while the alpha is
// dropped: dark cinematic gradients otherwise show visible step banding once the
// store re-compresses them.
export function encodeFlatPng(rgba: Uint8Array, width: number, height: number): Uint8Array {
  const rgb = new Uint8Array(width * height * 3);
  for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
    const dither = rgba[i] < 48 && Math.random() < 0.5 ? 1 : 0;
    rgb[j] = Math.min(255, rgba[i] + dither);
    rgb[j + 1] = Math.min(255, rgba[i + 1] + dither);
    rgb[j + 2] = Math.min(255, rgba[i + 2] + dither);
  }
  return encodePng({ width, height, data: rgb, channels: 3, level: 9 });
}