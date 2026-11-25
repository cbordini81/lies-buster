import { getSubscription } from '../../shared/googlePlay.ts';

// TEMPORARY diagnostic, deleted once it has answered. Google's own switch can
// take a few minutes to reach every service, so this waits first and then asks
// Google about a token that cannot exist. The reply says which wall is left:
//   "has not been used in project ..."  -> the API is still off in that project
//   "has not been granted access"       -> the Play Console link is missing
//   "purchase token was not found"      -> everything is in place
export default async function () {
  const before = await getSubscription('probe.invalid.token');
  await new Promise((resolve) => setTimeout(resolve, 40000));
  const after = await getSubscription('probe.invalid.token');
  return Response.json({
    first_answer: before.error || 'reached Google',
    second_answer: after.error || 'reached Google',
    reached_google: !after.error || !/has not been used in project|is disabled/i.test(after.error),
  });
}