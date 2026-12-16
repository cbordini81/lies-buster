import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Makes the iOS build pick the newest Xcode installed on the runner instead of
// one pinned major version.
//
// Apple's advisory ITMS-90725 (sent on the 5.2 delivery) says that from April
// 2027 an upload must be built with the iOS 27 SDK. The pipeline selected
// `Xcode_26*`, so it would have kept choosing Xcode 26 even once the runner
// image carried Xcode 27. This removes that pin, once.
//
// It changes exactly one line in one file on main:
//   .github/workflows/ios.yml
//
// It makes no App Store Connect call of any kind, so the build already in
// review is never read, changed or resubmitted. The build pipeline itself runs
// on workflow_dispatch only, so committing cannot start a build, and the commit
// carries [skip ci] so no push-triggered workflow runs either.
//
// Safe to call more than once: once the selector is version-agnostic it does
// nothing at all.
const REPO = 'cbordini81/lies-buster';
const PATH = '.github/workflows/ios.yml';
const BRANCH = 'main';

const OLD_SELECT = 'X="$(ls -d /Applications/Xcode_26*.app 2>/dev/null | sort -V | tail -1)"';
const NEW_SELECT = 'X="$(ls -d /Applications/Xcode_*.app 2>/dev/null | sort -V | tail -1)"';
const OLD_MESSAGE = 'This image has no Xcode 26, so the archive could never be accepted by Apple.';
const NEW_MESSAGE = 'This image has no versioned Xcode installed, so nothing could be compiled.';

function encodeBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function decodeBase64(b64) {
  const binary = atob(String(b64 || '').replace(/\s/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    // A workflow step calls this as the app admin, but the URL is public, so the
    // admin check is the caller check.
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const dryRun = body?.dryRun === true;

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('github');
    const gh = (path, init = {}) =>
      fetch(`https://api.github.com/repos/${REPO}${path}`, {
        ...init,
        signal: AbortSignal.timeout(20000),
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'User-Agent': 'LiesBuster-Pipeline',
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        },
      });

    const read = await gh(`/contents/${PATH}?ref=${BRANCH}`);
    if (!read.ok) {
      const detail = (await read.text()).slice(0, 300);
      console.error('bumpXcodeSelector: could not read the workflow', { status: read.status, detail });
      return Response.json({ error: 'Could not read the workflow', status: read.status, detail }, { status: 502 });
    }
    const file = await read.json();
    const current = decodeBase64(file.content);

    if (current.includes(NEW_SELECT)) {
      return Response.json({ skipped: true, reason: 'The selector is already version-agnostic, so nothing was committed.' });
    }
    if (!current.includes(OLD_SELECT)) {
      console.warn('bumpXcodeSelector: the pinned selector was not found, leaving the file alone');
      return Response.json({ skipped: true, reason: 'The pinned selector was not found in the file, so nothing was changed.' });
    }

    const updated = current
      .replace(OLD_SELECT, () => NEW_SELECT)
      .replace(OLD_MESSAGE, () => NEW_MESSAGE);

    if (dryRun) {
      return Response.json({
        dryRun: true,
        wouldCommit: true,
        file: PATH,
        from: OLD_SELECT,
        to: NEW_SELECT,
        bytes: { before: current.length, after: updated.length },
      });
    }

    const write = await gh(`/contents/${PATH}`, {
      method: 'PUT',
      body: JSON.stringify({
        message: 'Pick the newest Xcode on the runner instead of pinning 26 [skip ci]',
        content: encodeBase64(updated),
        sha: file.sha,
        branch: BRANCH,
      }),
    });
    const written = await write.json();
    if (!write.ok) {
      console.error('bumpXcodeSelector: could not commit', { status: write.status, detail: written?.message });
      return Response.json({ error: 'Could not commit', status: write.status, detail: written?.message }, { status: 502 });
    }

    console.log('bumpXcodeSelector: committed', { commit: written.commit?.sha });
    return Response.json({
      committed: true,
      file: PATH,
      commit: written.commit?.sha,
      url: written.commit?.html_url,
    });
  } catch (error) {
    console.error('bumpXcodeSelector error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}