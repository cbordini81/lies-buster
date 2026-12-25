import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { requireUser } from '../../shared/auth.ts';
import { googleAccessToken, PLAY_PACKAGE } from '../../shared/googlePlay.ts';
import { certificatePemFromBundle } from '../../shared/aabCertificate.ts';

// Takes a bundle the owner uploaded to this app's own storage and puts it on
// Google Play, which is the one thing a chat message cannot carry.
//
// The upload is done the same way the Play Console does it: open an edit, hand
// Google the bundle, attach the resulting version code to the testing tracks,
// then commit. An edit that is never committed simply disappears, so a failure
// half way through leaves no draft release behind — every failing path discards
// it explicitly rather than hoping.
//
// Owner only: the service account can publish to this app's listing, so nothing
// here runs for anyone else.
const API = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications';
const UPLOAD = 'https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications';

// The tracks a build may be put on. Production is included because the owner
// asks for it by name: a build that reaches everyone is a decision made on
// purpose, never a side effect of sending one to the testers.
const ALLOWED_TRACKS = ['internal', 'alpha', 'production'];

export default async function (req) {
  const base44 = createClientFromRequest(req);

  const user = await requireUser(base44);
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  // A status read carries no bundle, so it is not held to the upload's checks.
  const wantsStatus = body?.status === true;
  const fileUri = String(body?.file_uri || '').trim();
  // A link to the build, for when the file is somewhere else and pasting the
  // address is easier than finding it on this computer.
  const bundleUrl = String(body?.bundle_url || '').trim();
  if (!fileUri && !bundleUrl && !wantsStatus) {
    return Response.json({ error: 'No bundle was uploaded' }, { status: 400 });
  }

  const notes = String(body?.release_notes || '').trim() || 'Stability and crash fixes.';
  const asked = Array.isArray(body?.tracks) ? body.tracks : ALLOWED_TRACKS;
  const tracks = asked.map((t) => String(t)).filter((t) => ALLOWED_TRACKS.includes(t));
  if (!tracks.length) return Response.json({ error: 'No valid track was asked for' }, { status: 400 });

  const access = await googleAccessToken('https://www.googleapis.com/auth/androidpublisher');
  if (access.error) {
    console.error('play sign-in failed:', access.error);
    return Response.json({ error: access.error }, { status: 500 });
  }
  const auth = { Authorization: `Bearer ${access.token}` };

  // A plain read of what the store is serving right now. Without it there is no
  // way to tell whether the build on the phone is the one this page just sent —
  // which is exactly how a months-old build kept being reinstalled while every
  // fix sat in the repository.
  if (body?.status === true) {
    const openRes = await fetch(`${API}/${PLAY_PACKAGE}/edits`, {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(30000),
    });
    const edit = await openRes.json().catch(() => ({}));
    if (!openRes.ok || !edit?.id) {
      return Response.json(
        { error: edit?.error?.message || 'Google Play refused the status read' },
        { status: 502 }
      );
    }
    try {
      const tRes = await fetch(`${API}/${PLAY_PACKAGE}/edits/${edit.id}/tracks`, {
        headers: auth,
        signal: AbortSignal.timeout(30000),
      });
      const tBody = await tRes.json().catch(() => ({}));
      const bRes = await fetch(`${API}/${PLAY_PACKAGE}/edits/${edit.id}/bundles`, {
        headers: auth,
        signal: AbortSignal.timeout(30000),
      });
      const bBody = await bRes.json().catch(() => ({}));
      return Response.json({
        ok: true,
        bundles: (bBody?.bundles || []).map((b: any) => String(b.versionCode)),
        tracks: (tBody?.tracks || []).map((t: any) => ({
          track: t.track,
          releases: (t.releases || []).map((r: any) => ({
            status: r.status,
            version_codes: r.versionCodes || [],
          })),
        })),
      });
    } finally {
      await fetch(`${API}/${PLAY_PACKAGE}/edits/${edit.id}`, {
        method: 'DELETE',
        headers: auth,
        signal: AbortSignal.timeout(20000),
      }).catch(() => {});
    }
  }

  // The exact bytes the owner chose, read back from the app's own storage.
  let bytes: Uint8Array;
  // The reference is checked on its own, before anything is downloaded: if the
  // bundle never really landed in storage, storage refuses the reference, and
  // that has to be said as the upload not finishing rather than as a bundle
  // that could not be read.
  let signedUrl = '';
  if (bundleUrl) {
    // A link pasted instead of a chosen file. Only a plain https address is
    // followed, so the upload can never be pointed at a local or plain-text
    // location.
    if (!/^https:\/\//i.test(bundleUrl)) {
      return Response.json({ error: 'That link has to start with https://' }, { status: 400 });
    }
    signedUrl = bundleUrl;
  } else {
    try {
      const signed = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({
        file_uri: fileUri,
        expires_in: 900,
      });
      signedUrl = String(signed?.signed_url || '');
      if (!signedUrl) throw new Error('no signed url returned');
    } catch (e) {
      console.error('bundle reference refused:', e.message);
      return Response.json(
        {
          error:
            'The bundle did not finish uploading, so there was nothing for Play to receive. Choose the .aab again and press the button once more.',
        },
        { status: 400 }
      );
    }
  }

  try {
    const download = await fetch(signedUrl, { signal: AbortSignal.timeout(120000) });
    if (!download.ok) {
      return Response.json({ error: `The uploaded bundle could not be read (${download.status})` }, { status: 500 });
    }
    bytes = new Uint8Array(await download.arrayBuffer());
    // An .aab is a zip file, so its first bytes are "PK". Anything else here
    // means what came back from storage is not the bundle that was chosen —
    // Play would only answer "not a valid ZIP archive", which says nothing
    // about the real problem. The bytes are checked before Google is asked.
    const zipMagic = bytes[0] === 0x50 && bytes[1] === 0x4b;
    if (!zipMagic || bytes.length < 1024) {
      console.error('bundle read back is not a zip:', bytes.length, 'bytes');
      return Response.json(
        {
          error:
            'What came back is not an .aab (it starts with the wrong bytes). If you pasted a link, it has to open the bundle itself, not a page about it.',
        },
        { status: 400 }
      );
    }
  } catch (e) {
    console.error('bundle read failed:', e.message);
    return Response.json({ error: 'The uploaded bundle could not be read' }, { status: 500 });
  }

  const openRes = await fetch(`${API}/${PLAY_PACKAGE}/edits`, {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json' },
    body: '{}',
    signal: AbortSignal.timeout(30000),
  });
  const edit = await openRes.json().catch(() => ({}));
  if (!openRes.ok || !edit?.id) {
    console.error('edit open failed:', openRes.status, edit?.error?.message || '');
    return Response.json(
      { error: edit?.error?.message || 'Google Play refused to open a release' },
      { status: 502 }
    );
  }

  const discard = async () => {
    await fetch(`${API}/${PLAY_PACKAGE}/edits/${edit.id}`, {
      method: 'DELETE',
      headers: auth,
      signal: AbortSignal.timeout(20000),
    }).catch(() => {});
  };

  try {
    const upRes = await fetch(`${UPLOAD}/${PLAY_PACKAGE}/edits/${edit.id}/bundles?uploadType=media`, {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/octet-stream' },
      body: bytes,
      signal: AbortSignal.timeout(240000),
    });
    const bundle = await upRes.json().catch(() => ({}));
    if (!upRes.ok || !bundle?.versionCode) {
      const reason = bundle?.error?.message || '';
      console.error('bundle upload failed:', upRes.status, reason);
      await discard();
      // Play's own words for a file it could not read as a bundle. Said plainly,
      // because the cause is the file, not the release.
      if (/not a valid ZIP archive|invalid bundle|failed to parse/i.test(reason)) {
        return Response.json(
          {
            error:
              'Google could not read that file as an Android bundle. It is probably a partly downloaded .aab — download it from Cloud Shell again and choose it once more.',
          },
          { status: 400 }
        );
      }
      // A bundle signed with a key Play does not recognise for this app is
      // refused before anything else is looked at. Said as what to do, because
      // Google's own sentence leaves the owner with no next step.
      if (/signed with the wrong key|wrong signing key|signing key/i.test(reason)) {
        // The certificate of the key that actually signed this bundle. A reset in
        // Play Console asks for exactly this, and reading it from the bundle is the
        // difference between one upload and hunting for a keystore on a build
        // machine, so it goes back with the refusal.
        // Reading the certificate must never replace Play's own words: if the
        // bundle's signature block cannot be read, the refusal still has to be
        // shown, so this is allowed to fail quietly.
        let cert = null;
        try {
          cert = await certificatePemFromBundle(bytes);
        } catch (certErr) {
          console.error('certificate read failed:', certErr.message);
        }
        return Response.json(
          {
            error:
              `This build was signed with a key Play does not hold for the app, so Play set it aside. ` +
              `The certificate below is the one it was signed with: save it, then reset the upload key in Play Console → ` +
              `App integrity → Upload key certificate → Request upload key reset. Once that is approved, the build you already ` +
              `have uploads without complaint.`,
            upload_certificate_pem: cert?.pem || '',
            fingerprint: cert?.sha1 || '',
          },
          { status: 400 }
        );
      }
      // A build carrying a version code Play already holds is refused as a
      // duplicate. That is not a failure to fix: it means this exact build is
      // already uploaded, so it is said in those words rather than as a red
      // error that reads like something went wrong.
      if (/already been used|already exists|version code/i.test(reason)) {
        return Response.json({
          already_present: true,
          message:
            'This build carries the same version code as the one already on Play, so Play set it aside and nothing changed. Your fix has not reached your testers yet: build again so the version code moves up, then send that build instead.',
        });
      }
      return Response.json(
        { error: reason || 'Google Play refused the bundle' },
        { status: 502 }
      );
    }

    const versionCode = String(bundle.versionCode);
    const done: Array<{ track: string; ok: boolean; error: string | null }> = [];

    for (const track of tracks) {
      const tRes = await fetch(`${API}/${PLAY_PACKAGE}/edits/${edit.id}/tracks/${track}`, {
        method: 'PUT',
        headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          track,
          releases: [
            {
              versionCodes: [versionCode],
              status: 'completed',
              releaseNotes: [{ language: 'en-US', text: notes }],
            },
          ],
        }),
        signal: AbortSignal.timeout(30000),
      });
      const tBody = await tRes.json().catch(() => ({}));
      done.push({
        track,
        ok: tRes.ok,
        error: tRes.ok ? null : tBody?.error?.message || `refused (${tRes.status})`,
      });
    }

    if (!done.some((t) => t.ok)) {
      console.error('every track refused:', JSON.stringify(done));
      await discard();
      return Response.json(
        {
          error: done.map((t) => `${t.track}: ${t.error}`).join(' · ') || 'Google Play refused the release',
          version_code: versionCode,
        },
        { status: 502 }
      );
    }

    const commitRes = await fetch(`${API}/${PLAY_PACKAGE}/edits/${edit.id}:commit`, {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(60000),
    });
    const commit = await commitRes.json().catch(() => ({}));
    if (!commitRes.ok) {
      // Play's own reasons, not only its summary sentence: "The caller does not
      // have permission" on its own says nothing about which permission or
      // which step, and the answer is always in the errors list.
      const detail = (commit?.error?.errors || [])
        .map((x: any) => `${x.reason || ''}: ${x.message || ''}`.trim())
        .join(' · ');
      console.error('commit failed:', commitRes.status, detail || commit?.error?.message || '', JSON.stringify(done));
      await discard();
      // The one refusal that is not about the build at all. Play took the
      // bundle and gave it a version code, then would not let it out, because
      // the Google account this app signs in with may edit the listing but not
      // publish to a track. Said as the single setting that opens it, because
      // "The caller does not have permission" sends the owner hunting for a
      // fault in a build that is already correct.
      const reason = String(commit?.error?.message || '');
      if (/permission/i.test(reason)) {
        return Response.json(
          {
            error:
              'Google Play accepted this build and gave it version ' + versionCode + ', but will not release it: ' +
              'the Google account the app uploads with can edit the listing and not publish to a track. ' +
              'In Play Console → Users and permissions, open that account → App permissions → Release permissions ' +
              'and tick “Release apps to testing tracks”. Then send it again — the build is already signed, ' +
              'so nothing needs rebuilding.',
            version_code: versionCode,
          },
          { status: 403 }
        );
      }
      return Response.json(
        {
          error: reason || 'Google Play refused to commit the release',
          detail,
          tracks: done,
          version_code: versionCode,
        },
        { status: 502 }
      );
    }

    return Response.json({
      ok: true,
      version_code: versionCode,
      size_mb: Math.round(bytes.length / 1048576),
      tracks: done,
    });
  } catch (e) {
    console.error('play upload crashed:', e.message);
    await discard();
    return Response.json({ error: e.message }, { status: 500 });
  }
}