import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { requireUser } from '../../shared/auth.ts';
import { findLedger } from '../../shared/trialLedger.ts';
import { paidAccessEnd } from '../../shared/entitlement.ts';
import { DEVICE_CAP, hashDevice, listDevices } from '../../shared/deviceSessions.ts';
import { OPEN_UNTIL, openWindowActive } from '../../shared/openWindow.ts';

// Returns the caller's current access status.
//
// The free week is not started here any more. It begins at checkout, where the
// card is saved and Stripe starts a 7-day trial on the membership: nothing is
// taken that day, and Stripe charges the saved card automatically the moment
// the week ends. This function only reports what has already been started, so
// no free week can exist without a payment method on file.
//
// Response: { access: "subscription" | "trial" | "trial_required" | "expired",
//            trial_end_date, first_charge_date, premium, pass_expires_date,
//            all_features }.

const TRIAL_DAYS = 7;
const TRIAL_MS = TRIAL_DAYS * 24 * 60 * 60 * 1000;

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await requireUser(base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // The owner's open doors, read once: while the window runs every signed-in
    // member is reported as a member, so no gate and no plans prompt stands
    // between them and the app.
    const open = openWindowActive();

    if (user.role === 'admin') {
      // Admins keep full access without a personal trial. The override is still
      // read, so a screen that shows what the member can open agrees with them.
      const adminEntRes = await base44.asServiceRole.entities.Entitlement.filter(
        { user_id: user.id },
        { limit: 1 }
      );
      return Response.json({
        access: 'subscription',
        premium: true,
        trial_end_date: null,
        first_charge_date: null,
        pass_expires_date: adminEntRes?.items?.[0]?.pass_expires_date || null,
        // Owner-granted override, reported as-is so the feature gates on the
        // client open for a member who was granted it.
        all_features: !!adminEntRes?.items?.[0]?.all_features,
        // The welcome gift, so the Astro gate agrees with the server.
        astro_gift: !!adminEntRes?.items?.[0]?.astro_gift,
        open_window: open,
        open_until: OPEN_UNTIL,
      });
    }

    // Service-role reads/writes the admin-only Entitlement record.
    const entRes = await base44.asServiceRole.entities.Entitlement.filter(
      { user_id: user.id },
      { limit: 1 }
    );
    let ent = entRes?.items?.[0];

    // The free week belongs to the address, not the account record. Deleting an
    // account purges this member's Entitlement, so the ledger is what stops the
    // same address from signing up again for another free week.
    const ledger = await findLedger(base44, user.email);
    // An unreadable ledger counts as spent: never offer a free week on a guess.
    const trialSpentBefore = !!ledger?.trial_used || !!ledger?.ledgerUnavailable;

    if (!ent && trialSpentBefore) {
      // This address already had the free week. Record the member with no trial
      // dates at all, so no day of it is ever issued again.
      await base44.asServiceRole.entities.Entitlement.create({
        user_id: user.id,
        premium_unlocked: false,
        trial_used: true,
      });
      ent = { premium_unlocked: false, trial_used: true };
    }

    const trialActive =
      !!ent?.trial_end_date && new Date(ent.trial_end_date).getTime() > Date.now();
    // A store membership lasts only as long as the subscription the store last
    // reported — the same rule the backend gates apply, so the screen and the
    // features never disagree once a subscription has lapsed.
    const paidEnd = paidAccessEnd(ent);
    const subActive = !!ent?.premium_unlocked && (!paidEnd || paidEnd > Date.now());
    const trialUsed = !!ent?.trial_used || trialSpentBefore;

    const access = open
      ? 'subscription'
      : subActive
        ? 'subscription'
        : trialActive
          ? 'trial'
          : trialUsed
            ? 'expired'
            : 'trial_required';

    // 17-2: a handset past the member's three may not use the paid features
    // until one is removed. Only the installed app sends a stable handset name;
    // a browser never does, so a shifting fingerprint can never lock a paying
    // member out of their own account.
    let deviceLimited = false;
    const body = await req.json().catch(() => ({}));
    const rawDevice = String(body?.device_key || '').trim();
    if (subActive && rawDevice && /^[a-z0-9]{8,64}$/i.test(rawDevice)) {
      const key = await hashDevice(rawDevice);
      const devices = await listDevices(base44, user.id);
      deviceLimited = devices.length >= DEVICE_CAP && !devices.some((d) => d.device_key === key);
    }

    return Response.json({
      access,
      trial_end_date: ent?.trial_end_date || null,
      // The day the card saved today would be charged: seven days from now.
      // Reported before any card is entered, so the promise is on screen first.
      first_charge_date:
        access === 'trial_required'
          ? new Date(Date.now() + TRIAL_MS).toISOString()
          : null,
      premium: open || (subActive && !deviceLimited),
      // True when this handset is the one over the three-phone ceiling, so the
      // screen can say why and offer the list to free a slot.
      device_limited: deviceLimited,
      // When a 7-day pass runs out, so the app can show the days that remain
      // instead of implying a membership that will bill again.
      pass_expires_date: ent?.pass_expires_date || null,
      // Owner-granted all-features override — opens the analysis-count
      // features for this member without touching their role or billing.
      all_features: open || !!ent?.all_features,
      // Astro opens on day one of a membership, as the welcome gift, instead
      // of waiting for the 20 reckonings.
      astro_gift: !!ent?.astro_gift,
      // The open doors, so the screen announces the window and knows when it ends.
      open_window: open,
      open_until: OPEN_UNTIL,
    });
  } catch (error) {
    console.error('get-access error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}