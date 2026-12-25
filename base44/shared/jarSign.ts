import forge from 'npm:node-forge@1.3.1';
import JSZip from 'npm:jszip@3.10.1';

// Signs an Android App Bundle the way jarsigner does, so Play accepts it as the
// work of the key it already holds for the app.
//
// This exists because the upload key can never leave the vault it is stored in:
// the platform refuses to copy a secret onto a build machine, and it should. So
// the signing happens here, in the app, with the key read straight from the
// secret and never written anywhere.
//
// An .aab is a plain signed jar: a MANIFEST.MF listing every entry with its
// SHA-256, a CERT.SF carrying the digest of each of those sections, and a
// CERT.RSA holding the PKCS#7 signature over the CERT.SF. Google checks all
// three against the certificate registered for the app.

const MANIFEST = 'META-INF/MANIFEST.MF';
const SIGNATURE_FILE = 'META-INF/CERT.SF';
const SIGNATURE_BLOCK = 'META-INF/CERT.RSA';

const utf8 = new TextEncoder();

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function toBinaryString(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return binary;
}

function fromBinaryString(binary: string): Uint8Array {
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
}

async function sha256(bytes: Uint8Array): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return new Uint8Array(digest);
}

// A jar manifest line is never longer than 72 bytes, and a line that has to
// carry on does so after a single leading space. Folded by character, never by
// byte, so a multi-byte name is never cut in half.
function fold(text: string): string {
  const lines: string[] = [];
  let current = '';
  let used = 0;
  for (const char of text) {
    const width = utf8.encode(char).length;
    if (used + width > 72) {
      lines.push(current);
      current = ' ';
      used = 1;
    }
    current += char;
    used += width;
  }
  lines.push(current);
  return lines.join('\r\n') + '\r\n';
}

// The private key and its certificate, out of a PKCS#12 keystore.
function openKeystore(keystore: Uint8Array, password: string) {
  const asn1 = forge.asn1.fromDer(forge.util.createBuffer(keystore));
  const store = forge.pkcs12.pkcs12FromAsn1(asn1, false, password);

  const shrouded = store.getBags({ bagType: forge.pki.oids.pkcs8ShroudedKeyBag })[forge.pki.oids.pkcs8ShroudedKeyBag] || [];
  const plain = store.getBags({ bagType: forge.pki.oids.keyBag })[forge.pki.oids.keyBag] || [];
  const key = (shrouded[0] && shrouded[0].key) || (plain[0] && plain[0].key);
  if (!key) throw new Error('The keystore opened but holds no private key.');

  const certBags = store.getBags({ bagType: forge.pki.oids.certBag })[forge.pki.oids.certBag] || [];
  const certs = certBags.map((bag) => bag.cert).filter(Boolean);
  if (!certs.length) throw new Error('The keystore opened but holds no certificate.');

  // The leaf is the certificate whose public key belongs to this private key:
  // a keystore can carry a whole chain, and signing with the wrong link in it
  // is refused by Play.
  const leaf = certs.find((cert) => {
    const modulus = cert.publicKey && cert.publicKey.n;
    return modulus && key.n && modulus.compareTo(key.n) === 0;
  }) || certs[0];

  return { key, leaf, chain: certs };
}

function fingerprintOf(cert: any): string {
  const der = forge.asn1.toDer(forge.pki.certificateToAsn1(cert)).getBytes();
  const md = forge.md.sha1.create();
  md.update(der);
  const hex = md.digest().toHex().toUpperCase();
  return (hex.match(/../g) || []).join(':');
}

// node-forge writes the SignedData's certificates as a plain SET. The standard
// says that field is [0] IMPLICIT — the same contents, tagged as context 0 — and
// Java's jar verifier reads a bare SET there as the signer list, finds no signer
// in it, and answers "cannot verify signature block file META-INF/CERT". Play
// passes that on as "invalid signature". Retagging the one byte fixes it: the
// contents are already correct, only the tag was wrong.
function retagCertificates(root: any): void {
  const wrapper = root && root.value && root.value[1];        // [0] ContentInfo
  const signedData = wrapper && wrapper.value && wrapper.value[0];
  const fields = signedData && signedData.value;
  if (!fields || fields.length < 5) return;
  // version, digestAlgorithms, encapContentInfo, certificates, signerInfos.
  // The last field is the signer list and must keep its SET tag, so it is
  // skipped; the first three are never a SET of certificates.
  for (let i = 3; i < fields.length - 1; i += 1) {
    const field = fields[i];
    if (field.tagClass === forge.asn1.Class.UNIVERSAL && field.type === forge.asn1.Type.SET) {
      field.tagClass = forge.asn1.Class.CONTEXT_SPECIFIC;
      field.type = 0;
      return;
    }
  }
}

function signDetached(sfBytes: Uint8Array, key: any, leaf: any, chain: any[]): Uint8Array {
  const p7 = forge.pkcs7.createSignedData();
  p7.content = forge.util.createBuffer(toBinaryString(sfBytes));
  p7.addSigner({
    key,
    certificate: leaf,
    digestAlgorithm: forge.pki.oids.sha256,
    authenticatedAttributes: [
      { type: forge.pki.oids.contentType, value: forge.pki.oids.data },
      { type: forge.pki.oids.messageDigest },
      { type: forge.pki.oids.signingTime, value: new Date() },
    ],
  });
  // Every link of the chain goes in, the leaf included: forge does not add the
  // signing certificate by itself, and a block carrying a signature but no
  // certificate is one Java cannot check the signature against — it answers
  // "cannot verify signature block file META-INF/CERT" and Play refuses the
  // bundle. The leaf is added first so it is the one a verifier meets.
  p7.addCertificate(leaf);
  for (const cert of chain) {
    if (cert !== leaf) p7.addCertificate(cert);
  }
  p7.sign({ detached: true });
  const asn1 = p7.toAsn1();
  retagCertificates(asn1);
  return fromBinaryString(forge.asn1.toDer(asn1).getBytes());
}

export type SignResult = {
  bytes: Uint8Array;
  fingerprint: string;
  entries: number;
};

// The whole job: an unsigned bundle in, the same bundle signed out.
export async function signAab(
  unsigned: Uint8Array,
  keystore: Uint8Array,
  password: string
): Promise<SignResult> {
  const { key, leaf, chain } = openKeystore(keystore, password);

  const zip = await JSZip.loadAsync(unsigned);
  const names = Object.keys(zip.files).filter((name) => !zip.files[name].dir);

  // The signature files themselves are never described by the manifest, and any
  // signature a previous tool left behind is dropped: one bundle, one signer.
  const signable = names.filter(
    (name) =>
      name !== MANIFEST &&
      !/^META-INF\/[^/]+\.(SF|RSA|DSA|EC)$/i.test(name)
  );
  if (!signable.length) throw new Error('That file holds nothing to sign.');

  const contents = new Map<string, Uint8Array>();
  for (const name of signable) {
    contents.set(name, await zip.file(name).async('uint8array'));
  }

  const mainSection = 'Manifest-Version: 1.0\r\nCreated-By: 1.0 (Android)\r\n\r\n';
  const sections: string[] = [];
  const sfSections: string[] = [];
  for (const name of signable) {
    const digest = toBase64(await sha256(contents.get(name)));
    const section =
      fold(`Name: ${name}`) + fold(`SHA-256-Digest: ${digest}`) + '\r\n';
    sections.push(section);
    const sectionDigest = toBase64(await sha256(utf8.encode(section)));
    sfSections.push(fold(`Name: ${name}`) + fold(`SHA-256-Digest: ${sectionDigest}`) + '\r\n');
  }

  const manifest = mainSection + sections.join('');
  const manifestBytes = utf8.encode(manifest);

  const sfMain =
    'Signature-Version: 1.0\r\n' +
    'Created-By: 1.0 (Android)\r\n' +
    fold(`SHA-256-Digest-Manifest: ${toBase64(await sha256(manifestBytes))}`) +
    fold(`SHA-256-Digest-Manifest-Main-Attributes: ${toBase64(await sha256(utf8.encode(mainSection)))}`) +
    '\r\n';
  const sf = sfMain + sfSections.join('');
  const sfBytes = utf8.encode(sf);
  const block = signDetached(sfBytes, key, leaf, chain);

  // Rebuilt with everything stored uncompressed: the digests are over the
  // entries' own bytes, so how they are packed does not matter, and storing
  // them keeps the rebuild simple enough to trust.
  //
  // The order is not cosmetic — Android's own verifier refuses the whole
  // archive if it is wrong. MANIFEST.MF must be the very first entry, and the
  // two signature files must come immediately after it, before anything they
  // describe. Written last (which is what a builder naturally does) every digest
  // in them can be perfect and Play still answers "invalid signature". Folder
  // entries are suppressed for the same reason: an implicit "META-INF/" written
  // ahead of the manifest pushes the manifest off the first slot.
  const out = new JSZip();
  const add = (name: string, data: Uint8Array) => out.file(name, data, { createFolders: false });
  add(MANIFEST, manifestBytes);
  add(SIGNATURE_FILE, sfBytes);
  add(SIGNATURE_BLOCK, block);
  for (const name of signable) add(name, contents.get(name));
  const signed = await out.generateAsync({ type: 'uint8array', compression: 'STORE' });

  return { bytes: signed, fingerprint: fingerprintOf(leaf), entries: signable.length };
}