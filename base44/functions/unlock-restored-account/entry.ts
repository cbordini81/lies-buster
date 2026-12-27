import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { setFullUnlock, resolveUserIdByEmail } from '../../shared/entitlement.ts';

// The restored account: one address, unlocked for good, and never charged.
//
// This person's membership was lost when the account was removed, and the owner
// asked for it back in full rather than making her buy it again. The grant is
// written the moment her account first admits her (the Before Admission hook
// calls this), so everything is already open on the screen she lands on — there
// is no second step for her to take, and nothing to remember to switch on later.
//
// It takes no input at all: the address is written here, so the endpoint can
// only ever unlock this one person. Unlocking somebody twice is harmless — the
// same three fields are set again.
const RESTORED_EMAIL = 'angelazanelli61@gmail.com';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    const userId = await resolveUserIdByEmail(base44, RESTORED_EMAIL);
    if (!userId) {
      // Her account does not exist yet. The hook runs again on her next entry.
      console.log(`Restored account ${RESTORED_EMAIL}: no account yet`);
      return Response.json({ granted: false, reason: 'no_account_yet' });
    }

    await setFullUnlock(base44, userId, true);

    console.log(`Restored account ${RESTORED_EMAIL}: premium, every feature and the Astro gift opened`);
    return Response.json({ granted: true, user_id: userId });
  } catch (error) {
    console.error('Restored account unlock failed:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}