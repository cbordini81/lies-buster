// Reads the signing certificate back out of an Android App Bundle.
//
// Play refuses a bundle signed with a key it does not hold for the app, and the
// only fix is a one-time upload-key reset that asks for the certificate of the key
// the bundle was actually signed with. Digging that out of a build machine is where
// the owner gets stuck, so it is read straight from the bundle instead.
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

function tlvChildren(b: Uint8Array, start: number, end: number): Tlv[] {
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

// The X.509 certificate inside a PKCS#7 SignedData, header bytes included, so it
// is exactly the DER that Play's fingerprint is taken over.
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

function u16(b: Uint8Array, p: number) {
  return b[p] | (b[p + 1] << 8);
}

function u32(b: Uint8Array, p: number) {
  return b[p] + b[p + 1] * 256 + b[p + 2] * 65536 + b[p + 3] * 16777216;
}

async function inflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  const stream = new DecompressionStream("deflate-raw");
  const writer = stream.writable.getWriter();
  writer.write(bytes);
  writer.close();
  return new Uint8Array(await new Response(stream.readable).arrayBuffer());
}

// The signature block the build wrote into the bundle: META-INF/<name>.RSA
// (or .DSA / .EC), read through the zip central directory.
async function signatureBlock(b: Uint8Array): Promise<Uint8Array | null> {
  let eocd = -1;
  for (let i = b.length - 22; i >= 0 && i >= b.length - 66000; i--) {
    if (b[i] === 0x50 && b[i + 1] === 0x4b && b[i + 2] === 0x05 && b[i + 3] === 0x06) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) return null;

  let p = u32(b, eocd + 16);
  const total = u16(b, eocd + 10);
  for (let i = 0; i < total; i++) {
    if (p + 46 > b.length || u32(b, p) !== 0x02014b50) return null;
    const method = u16(b, p + 10);
    const packed = u32(b, p + 20);
    const nameLength = u16(b, p + 28);
    const extraLength = u16(b, p + 30);
    const commentLength = u16(b, p + 32);
    const localOffset = u32(b, p + 42);
    const name = new TextDecoder().decode(b.slice(p + 46, p + 46 + nameLength));
    if (/^META-INF\/.*\.(RSA|DSA|EC)$/i.test(name)) {
      const start = localOffset + 30 + u16(b, localOffset + 26) + u16(b, localOffset + 30);
      const data = b.slice(start, start + packed);
      return method === 8 ? inflateRaw(data) : data;
    }
    p += 46 + nameLength + u16(b, p + 30) + u16(b, p + 32);
  }
  return null;
}

// A bundle whose signature block is stored uncompressed can be read even if the
// directory walk above does not land on it: the PKCS#7 SignedData header itself
// is a fixed byte pattern, and the certificate is found from there.
function signatureBlockByScan(b: Uint8Array): Uint8Array | null {
  const oid = [0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x07, 0x02];
  for (let i = 0; i + 20 < b.length; i++) {
    let hit = true;
    for (let j = 0; j < oid.length; j++) {
      if (b[i + j] !== oid[j]) {
        hit = false;
        break;
      }
    }
    if (!hit) continue;
    const start = b[i - 4] === 0x30 && b[i - 3] === 0x82 ? i - 4 : i - 3;
    const outer = readTlv(b, start);
    if (outer.end > b.length) continue;
    return b.slice(start, outer.end);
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

// The certificate Play asks for, ready to paste into an upload-key reset, plus
// its fingerprint so the owner can see it is the one Play named.
export async function certificatePemFromBundle(bytes: Uint8Array) {
  const block = (await signatureBlock(bytes)) || signatureBlockByScan(bytes);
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