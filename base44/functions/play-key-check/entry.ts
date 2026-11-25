import { googleAccessToken, getSubscription } from '../../shared/googlePlay.ts';

// TEMPORARY diagnostic, deleted once it has answered. It tries to do, with the
// service account's own credentials, what the Google Cloud console asks for:
// switch the Android Publisher API on. Then it asks Google about a token that
// cannot exist, so the reply says which wall is left:
//   "has not been used in project ..."  -> the API is still off
//   "has not been granted access"       -> the Play Console link is missing
//   "purchase token was not found"      -> everything is in place
const PROJECT = '198173478626';
const SERVICE = 'androidpublisher.googleapis.com';

export default async function () {
  const auth = await googleAccessToken('https://www.googleapis.com/auth/cloud-platform');
  if (auth.error) return Response.json({ step: 'signin', error: auth.error });

  const enableRes = await fetch(
    `https://serviceusage.googleapis.com/v1/projects/${PROJECT}/services/${SERVICE}:enable`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${auth.token}`, 'Content-Type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(20000),
    }
  );
  const enableData = await enableRes.json().catch(() => ({}));

  // Google's own switch can take a few seconds to reach every service.
  await new Promise((resolve) => setTimeout(resolve, 5000));

  const checked = await getSubscription('probe.invalid.token');

  return Response.json({
    enable_status: enableRes.status,
    enable_ok: enableRes.ok,
    enable_error: enableData?.error?.message || null,
    play_error: checked.error || null,
    got_subscription: !!checked.subscription,
  });
}