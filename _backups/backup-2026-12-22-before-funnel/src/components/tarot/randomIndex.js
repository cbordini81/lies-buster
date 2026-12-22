// Uniform integer in [0, size). Rejection sampling avoids modulo bias.
// Uses fresh browser entropy, never the question or the clock.
export default function randomIndex(size) {
  const limit = Math.floor(0x100000000 / size) * size;
  const value = new Uint32Array(1);
  do {
    globalThis.crypto.getRandomValues(value);
  } while (value[0] >= limit);
  return value[0] % size;
}