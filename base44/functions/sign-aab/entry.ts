import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';
import { signAab } from '../../shared/jarSign.ts';

// Signs an Android bundle with the app's own upload key, which never leaves the
// secret vault it is stored in.
//
// Play refuses a bundle signed with any key other than the one registered for
// the app, and the platform rightly refuses to copy a secret onto a build
// machine. This closes that gap: the bundle comes in through app storage, is
// signed here, and goes back to storage ready for the upload that puts it on
// Play. Nothing about the key is returned, logged or kept.
//
// Owner only: the key belongs to this app's Play listing.

// The value in the vault arrives exactly as it was pasted, so it can carry the
// shell prompt, a wrapping line or a data: prefix around it. A keystore is one
// unbroken run of base64, so the longest such run is what is taken and anything
// around it is ignored. Nothing about the value is ever reported: only whether
// what came out is a keystore at all.
function keystoreBytes(value: string): Uint8Array {
  const cleaned = value
    .replace(/^data:[^,]*,/i, '')
    .replace(/\s+/g, '')
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const runs = cleaned.split(/[^A-Za-z0-9+/]/).filter(Boolean);
  let longest = runs.sort((a, b) => b.length - a.length)[0] || '';
  // Base64 never ends on a single leftover character; if it does, that character
  // is not part of the run.
  if (longest.length % 4 === 1) longest = longest.slice(0, -1);
  const padded = longest + '='.repeat((4 - (longest.length % 4)) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
}

// The password the key was made with is exactly 20 letters and digits: the
// script that creates it strips every other character. So a paste that carried
// the shell prompt along with it (password.txt has no trailing newline, so the
// prompt lands on the same line) is still answerable — every 20-character run
// inside what was pasted is tried, and only a run the keystore actually opens
// is accepted. The MAC decides; nothing here is a guess that can be wrong.
function passwordCandidates(value: string): string[] {
  const out: string[] = [];
  const add = (v: string) => {
    const t = v.trim();
    if (t && !out.includes(t)) out.push(t);
  };
  add(value);
  for (const run of value.match(/[A-Za-z0-9]{20,}/g) || []) {
    add(run.slice(0, 20));
    add(run.slice(-20));
  }
  return out;
}

export default async function (req) {
  const base44 = createClientFromRequest(req);

  const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const fileUri = String(body?.file_uri || '').trim();
  if (!fileUri) return Response.json({ error: 'No bundle was given to sign' }, { status: 400 });
  // The fingerprint Play holds. When it is given, a key that does not match it
  // stops the job here rather than producing a bundle Play would set aside.
  const expected = String(body?.expected_fingerprint || '').trim().toUpperCase();

  const keystoreB64 = String(secrets.get('UPLOAD_KEYSTORE_BASE64') || '').replace(/\s+/g, '');
  const password = String(secrets.get('UPLOAD_KEYSTORE_PASSWORD') || '').trim();
  if (!keystoreB64 || !password) {
    console.error('upload key not configured');
    return Response.json(
      { error: 'The upload key is not in the vault yet, so nothing can be signed.' },
      { status: 400 }
    );
  }

  let unsigned: Uint8Array;
  try {
    const signedUrl = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({
      file_uri: fileUri,
      expires_in: 900,
    });
    const url = String(signedUrl?.signed_url || '');
    if (!url) throw new Error('no signed url returned');
    const download = await fetch(url, { signal: AbortSignal.timeout(120000) });
    if (!download.ok) throw new Error(`storage answered ${download.status}`);
    unsigned = new Uint8Array(await download.arrayBuffer());
  } catch (e) {
    console.error('bundle read failed:', e.message);
    return Response.json(
      { error: 'The bundle could not be read back from storage. Choose it again and press the button once more.' },
      { status: 400 }
    );
  }

  if (unsigned[0] !== 0x50 || unsigned[1] !== 0x4b || unsigned.length < 1024) {
    console.error('not a zip:', unsigned.length, 'bytes');
    return Response.json({ error: 'That file is not an Android bundle.' }, { status: 400 });
  }

  // The two boxes are easy to swap, and the password is short while the key is
  // thousands of characters, so each case is named rather than guessed at.
  if (!password) {
    return Response.json(
      { error: 'The password box is empty. It needs the ~20 characters printed by: cat ~/liesbuster-keys/password.txt' },
      { status: 400 }
    );
  }
  if (password.length > 64) {
    return Response.json(
      {
        error:
          'The password box holds something far longer than a password — it looks like the key itself went in there. ' +
          'The key belongs in the first box, the short password in the second.',
      },
      { status: 400 }
    );
  }

  const keystore = keystoreBytes(keystoreB64);
  // A PKCS#12 keystore is an ASN.1 sequence (0x30), an older JKS one starts
  // FE ED. Anything else means the box does not hold the key at all — most
  // often the password was pasted into the key's box.
  const isKeystore = keystore[0] === 0x30 || (keystore[0] === 0xfe && keystore[1] === 0xed);
  if (!isKeystore || keystore.length < 512) {
    console.error('vault value is not a keystore:', keystore.length, 'bytes');
    return Response.json(
      {
        error:
          'What is stored under the key is not a keystore — it is too short or starts with the wrong bytes. ' +
          'The key box needs the output of: base64 -w0 ~/liesbuster-keys/upload.jks — a line of several thousand characters. ' +
          'The password box needs the 20 characters from password.txt.',
      },
      { status: 400 }
    );
  }

  let result;
  let failure = '';
  for (const candidate of passwordCandidates(password)) {
    try {
      result = await signAab(unsigned, keystore, candidate);
      failure = '';
      break;
    } catch (e) {
      failure = String(e.message || '');
      // Only a key that will not open is worth another cut of the same paste;
      // anything else would fail again in exactly the same way.
      if (!/mac|password|integrity|invalid|unsupported/i.test(failure)) break;
    }
  }
  if (!result) {
    console.error('signing failed:', failure);
    // A key that will not open is the password's fault, and saying so is the
    // difference between one more paste and hunting for the problem.
    if (/mac|integrity|password|invalid|unsupported/i.test(failure)) {
      return Response.json(
        {
          error:
            'The keystore is there but the password does not open it. Check the password box holds the exact characters ' +
            'from password.txt — no quotes, no spaces.',
        },
        { status: 400 }
      );
    }
    return Response.json({ error: `The bundle could not be signed: ${failure}` }, { status: 500 });
  }

  if (expected && result.fingerprint !== expected) {
    console.error('key fingerprint does not match:', result.fingerprint);
    return Response.json(
      {
        error:
          'The key in the vault is not the one Play holds for this app, so signing it here would only produce a bundle Play sets aside. Nothing was uploaded.',
        fingerprint: result.fingerprint,
        expected,
      },
      { status: 400 }
    );
  }

  try {
    const uploaded = await base44.asServiceRole.integrations.Core.UploadPrivateFile({
      file: new File([result.bytes], 'lies-buster-signed.aab', { type: 'application/octet-stream' }),
    });
    if (!uploaded?.file_uri) throw new Error('storage returned no reference');
    return Response.json({
      ok: true,
      file_uri: uploaded.file_uri,
      fingerprint: result.fingerprint,
      entries: result.entries,
      size_mb: Math.round(result.bytes.length / 1048576),
    });
  } catch (e) {
    console.error('signed bundle upload failed:', e.message);
    return Response.json({ error: 'The signed bundle could not be stored.' }, { status: 500 });
  }
}