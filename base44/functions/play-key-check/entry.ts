import { secrets } from 'base44:runtime';
import { playConfigured, getSubscription } from '../../shared/googlePlay.ts';

// TEMPORARY diagnostic, deleted as soon as it has answered. Reports the shape of
// what is stored (booleans only) and runs the app's real Play sign-in with a
// deliberately invalid token, so the error tells the cases apart:
//   "Google Play sign-in failed"     -> Google rejected the key
//   "...unreadable"/"...incomplete"  -> the stored value is not a usable key
//   "The purchase token was not found" (or any other Google message)
//                                    -> sign-in worked, the key is good

function shape(raw: any) {
  const value = String(raw || '').trim();
  let parsed = false;
  let hasEmail = false;
  let hasKey = false;
  try {
    const account = JSON.parse(value);
    parsed = true;
    hasEmail = !!account?.client_email;
    hasKey = !!account?.private_key;
  } catch (e) {
    parsed = false;
  }
  return {
    present: !!value,
    starts_with_brace: value.startsWith('{'),
    mentions_service_account: value.includes('service_account'),
    parsed,
    has_email: hasEmail,
    has_key: hasKey,
    size: value.length < 200 ? 'under-200' : value.length < 1000 ? 'under-1000' : 'over-1000',
  };
}

export default async function () {
  const configured = playConfigured();
  const checked = await getSubscription('probe.invalid.token');
  return Response.json({
    shape_main: shape(secrets.get('GOOGLE_PLAY_SERVICE_ACCOUNT_JSON')),
    shape_alt: shape(secrets.get('google-play-billing')),
    configured,
    play_error: checked.error || null,
    got_subscription: !!checked.subscription,
  });
}