// Reads the signing certificate back out of an Android App Bundle.
//
// Play refuses a bundle signed with a key it does not hold for the app, and the only
// fix is a one-time upload-key reset that asks for the certificate of the key the
// bundle was actually signed with. Digging that out of a build machine is where the
// owner gets stuck, so it is read straight from the bundle instead.
//
// Both containers are parsed by hand: the runtime has no zip reader and no openssl.

type Tlv = { tag: number; headerStart: number; body: number; end: number };

function readTlv(b: Uint8Array, p: number): Tlv {
  const headerStart = p;
  const tag = b[p];
  let len = b[p + 1];
  let q = p + 2;
  if (len & 0x80) {
    const n = len & 0x7f;
    len = 0;
    for (let i = 0; i < n; i++) len = len * 256 + b[q++];
  }
  return { tag, headerStart, body: q, end: q + len };
}

function readChildren(b: Uint8Array, start: number, end: number): Tlv[] {
  const out: Tlv[] = [];
  let p = start;
  while (p + 1 < end) {
    const t = readTlv(b, p);
    if (t.end <= p || t.end > end) break;
    out.push(t);
    p = t.end;
  }
  return out;
}

// The X.509 certificate inside a PKCS#7 SignedData, header bytes included, so it is
// exactly the DER that Play's fingerprint is taken over.
export function certificateDer(pkcs7: Uint8Array): Uint8Array | null {
  if (pkcs7.length < 8) return null;
  const root = readTlv(pkcs7, 0);
  const wrapped = readChildren(pkcs7, root.body, root.end).find((t) => t.tag === 0xa0);
  if (!wrapped) return null;
  const signedData = readChildren(pkcs7, wrapped.body, wrapped.end)[0];
  if (!signedData) return null;
  const certs = readChildren(pkcs7, signedData.body, signedData.end).find((t) => t.tag === 0xa0);
  if (!certs) return null;
  const cert = readChildren(pkcs7, certs.body, certs.end).find((t) => t.tag === 0x30);
  return cert ? pkcs7.slice(cert.headerStart, cert.end) : null;
}

function u16(b: Uint8Array, p: number) {
  return b[p] + b[p + 1] * 256;
}

function u32(b: Uint8Array, p: number) {
  return b[p] + b[p + 1] * 256 + b[p + 2] * 65536 + b[p + 3] * 16777216;
}

async function inflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  const stream = new DecompressionStream("deflate-raw");
  const writer = stream.writable.getWriter();
  // The read has to start before the write is awaited: the compressed block is
  // small, so nothing would drain it otherwise, and the write would wait for a
  // reader that is only asked for afterwards. Closing before the write has
  // landed is what used to throw "close() on a decompression stream with
  // incomplete data" instead of returning the certificate.
  const read = new Response(stream.readable).arrayBuffer();
  try {
    await writer.write(bytes);
    await writer.close();
  } catch (e) {
    // If the block cannot be inflated the read side rejects first, and an
    // unobserved rejection would take the whole request down. It is observed
    // here before the error is passed on.
    await read.catch(() => {});
    throw e;
  }
  return new Uint8Array(await read);
}

// Where the archive's index of entries begins. Its own record sits at the end of
// the file, followed only by an optional comment, so it is searched for from
// there backwards rather than trusting anything earlier.
function endRecord(b: Uint8Array): number {
  const lowest = Math.max(0, b.length - 66000);
  for (let i = b.length - 22; i >= lowest; i--) {
    if (u32(b, i) === 0x06054b50) return i;
  }
  return -1;
}

// The signature block the build wrote into the bundle: META-INF/<name>.RSA (or .DSA
// / .EC), found by its own entry header and inflated if it was compressed.
async function signatureBlock(b: Uint8Array): Promise<Uint8Array | null> {
  for (let i = 0; i + 30 < b.length; i++) {
    if (u32(b, i) !== 0x04034b50) continue;
    const nameLength = u16(b, i + 26);
    if (nameLength < 9 || i + 30 + nameLength > b.length) continue;
    const name = new TextDecoder().decode(b.slice(i + 30, i + 30 + nameLength));
    if (!/^META-INF\/.*\.(RSA|DSA|EC)$/i.test(name)) continue;
    const method = u16(b, i + 8);
    const packed = u32(b, i + 18);
    const start = i + 30 + nameLength + u16(b, i + 28);
    const data = b.slice(start, start + packed);
    return method === 8 ? inflateRaw(data) : data;
  }
  return null;
}

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function toBase64(bytes: Uint8Array) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = bytes[i + 1];
    const c = bytes[i + 2];
    out += B64[a >> 2];
    out += B64[((a & 3) << 4) | ((b === undefined ? 0 : b) >> 4)];
    out += b === undefined ? "=" : B64[((b & 15) << 4) | ((c === undefined ? 0 : c) >> 4)];
    out += c === undefined ? "=" : B64[c & 63];
  }
  return out;
}

// The certificate Play asks for, ready to hand over as a file, plus its fingerprint
// so the owner can see it is the one Play named.
export async function certificatePemFromBundle(bytes: Uint8Array) {
  const block = await signatureBlock(bytes);
  if (!block) return null;
  const der = certificateDer(block);
  if (!der) return null;
  const b64 = toBase64(der);
  const lines: string[] = [];
  for (let i = 0; i < b64.length; i += 64) lines.push(b64.slice(i, i + 64));
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-1", der));
  return {
    pem: `-----BEGIN CERTIFICATE-----\n${lines.join("\n")}\n-----END CERTIFICATE-----\n`,
    sha1: Array.from(digest, (x) => x.toString(16).padStart(2, "0").toUpperCase()).join(":"),
  };
}