// Authoritative access check — shared by all gated backend functions.
//
// Reads the Entitlement entity — whose writes are admin-only (set by the
// Stripe/PayPal webhooks and the get-access function via service-role) —
// instead of the `premium_unlocked` flag on the User record, which a signed-in
// user can self-set from the browser via base44.auth.updateMe({ premium_unlocked: true }).
// A regular user cannot create or update an Entitlement record, so this cannot
// be bypassed.
//
// Full access is granted when ANY of these is true:
//   1. The user is an admin (always trusted).
//   2. The user has an active paid subscription (premium_unlocked === true,
//      set by the Stripe/PayPal webhook on checkout/renewal, cleared on
//      cancellation/expiry).
//   3. The user is within their one-time 7-day first-use trial
//      (trial_end_date is in the future).

import { openWindowActive } from './openWindow.ts';

// The last moment a paid membership is still good for: the furthest of the
// store subscription the store last reported and any 7-day pass. 0 means "no
// dated purchase", which is the case for a web membership that its own webhook
// ends on cancellation.
export function paidAccessEnd(ent) {
  if (!ent) return 0;
  return Math.max(
    ent.apple_expires_date ? new Date(ent.apple_expires_date).getTime() : 0,
    ent.google_expires_date ? new Date(ent.google_expires_date).getTime() : 0,
    ent.pass_expires_date ? new Date(ent.pass_expires_date).getTime() : 0,
    // The period Stripe last reported paying for. A card that stops being
    // charged ends access here instead of leaving it open forever.
    ent.stripe_expires_date ? new Date(ent.stripe_expires_date).getTime() : 0
  );
}

export async function hasFullAccess(base44, user) {
  if (!user?.id) return false;
  if (user.role === 'admin') return true;
  // The open doors: while the window runs, every signed-in member reads as a
  // member, so no gate and no paywall stands between them and the app.
  if (openWindowActive()) return true;
  // Service-role read of the caller's own record, the same way get-access and
  // the checkout functions read it. A request-scoped read of this admin-only
  // entity came back empty inside a backend function even for a member whose
  // trial was running, so every gated feature refused them with a 403.
  const res = await base44.asServiceRole.entities.Entitlement.filter(
    { user_id: user.id },
    { limit: 1 }
  );
  const ent = res?.items?.[0];
  if (!ent) return false;
  if (ent.premium_unlocked) {
    // A paid membership lasts only as long as the last thing paid for: the
    // store subscription it last reported, or a 7-day pass. Past that date it
    // has lapsed, whether or not a cancellation notice reached us.
    const paidEnd = paidAccessEnd(ent);
    if (!paidEnd || paidEnd > Date.now()) return true;
  }
  if (ent.trial_end_date && new Date(ent.trial_end_date).getTime() > Date.now()) {
    return true;
  }
  return false;
}

// Backward-compatible alias — existing callers (expert-opinion, tarot-reading)
// used isPremiumActive to gate the LLM/premium features. Trial users now also
// get full access, so this delegates to hasFullAccess.
export async function isPremiumActive(base44, user) {
  return hasFullAccess(base44, user);
}

// Ends a member's access everywhere it is read, and closes the one-time trial
// window in the same write: a cancelled membership must never be followed by
// another free 7 days on the next sign-in. `trial_used` is what stops
// get-access from issuing a fresh trial, so it is set here too, and the trial
// end is pulled back to now so no leftover trial day survives the
// cancellation. Writes go through service-role because the Entitlement entity
// is admin-only.
export async function revokeAccess(base44, userId, { clearPaypalSubscriptionId = false } = {}) {
  // A 7-day pass is paid for and has nothing to cancel, so a subscription notice
  // arriving afterwards must never cut its remaining days short — whether it is
  // a late cancellation for an old membership or an out-of-order retry.
  const current = await base44.asServiceRole.entities.Entitlement.filter({ user_id: userId }, { limit: 1 });
  const running = current?.items?.[0]?.pass_expires_date;
  if (running && new Date(running).getTime() > Date.now()) {
    console.log(`Access kept for user ${userId}: a pass runs until ${running}`);
    return;
  }

  const patch: Record<string, unknown> = {
    premium_unlocked: false,
    // The gift belongs to the membership: a lapsed one no longer carries it.
    astro_gift: false,
    trial_used: true,
    trial_end_date: new Date().toISOString(),
    // The paid period Stripe reported must go too, or a revoked member would
    // still read as paid until that date.
    stripe_expires_date: '',
  };
  if (clearPaypalSubscriptionId) patch.paypal_subscription_id = '';

  await base44.asServiceRole.entities.User.update(userId, { premium_unlocked: false });

  const res = await base44.asServiceRole.entities.Entitlement.filter({ user_id: userId }, { limit: 1 });
  const ent = res?.items?.[0];
  if (ent) {
    await base44.asServiceRole.entities.Entitlement.update(ent.id, patch);
  } else {
    await base44.asServiceRole.entities.Entitlement.create({ user_id: userId, ...patch });
  }
}

// Grants full access everywhere it is read: the mirrored flag on the User record
// and the authoritative, admin-only Entitlement record. Used by the payment
// webhooks on a completed checkout, a renewal, or a reactivation.
// `extra` carries provider details written alongside the grant (the App Store
// transaction id and expiry) so one upsert keeps the record whole.
export async function grantAccess(base44, userId, extra = {}) {
  await base44.asServiceRole.entities.User.update(userId, { premium_unlocked: true });
  await base44.asServiceRole.entities.Entitlement.upsert(
    // The welcome gift travels with the grant itself: a member who subscribes
    // today gets Astro today, whichever provider took the payment.
    [{ user_id: userId, premium_unlocked: true, astro_gift: true, ...extra }],
    { key: 'user_id' }
  );
  await sendWelcomeOnce(base44, userId);
}

// The welcome gift, read on the caller's own record. Astro opens at 20
// reckonings for everyone else; a member who has subscribed is welcomed in on
// day one. Written only by grantAccess, so a member cannot hand it to
// themselves.
export async function hasAstroGift(client, user) {
  if (!user?.id) return false;
  try {
    const res = await client.asServiceRole.entities.Entitlement.filter({ user_id: user.id }, { limit: 1 });
    return !!res?.items?.[0]?.astro_gift;
  } catch (e) {
    console.error('astro gift lookup failed:', e.message);
    return false;
  }
}

// The welcome letter, as it is sent: a short, generously spaced letter set in a
// serif face, in the member's own name, in the order the owner locked —
// greeting, what the app is, what the member now has, Astro open today as the
// welcome gift, then how they pay, then the sign-off. No em-dashes, and the app
// analyses messages, it never gives readings.
// The greeting a member sees, read off their own record: the name they chose in
// the app first, then the one on the account, and "Honey" only when they have
// set neither. Exported so the letter can be checked against real members
// without sending anything to them.
export function welcomeGreeting(user: any) {
  // Some accounts carry the email's own prefix as their full name, filled in at
  // sign-up: greeting somebody "Bordiniengineering" is not their name. A name
  // that is only the address before the @ counts as no name, unless it reads
  // like a real one, a plain word of ordinary length.
  const local = String(user?.email || '').split('@')[0].trim().toLowerCase();
  const real = (value: any) => {
    const n = String(value || '').trim();
    if (!n) return '';
    // An address typed into a name field is never a name.
    if (n.includes('@')) return '';
    const isAddressPrefix = n.toLowerCase() === local && (/\d/.test(n) || n.length >= 14);
    return isAddressPrefix ? '' : n;
  };
  const name = real(user?.display_name) || real(user?.full_name);
  const first = name.split(/\s+/)[0] || 'Honey';
  // Typed names arrive in whatever case the member used; the greeting sets the
  // first letter as a sentence would, so "claudia" reads "Claudia".
  return first.charAt(0).toUpperCase() + first.slice(1);
}

export function welcomeLetter(first_name: string) {
  const p = 'margin:0 0 24px;';
  return `<div style="margin:0;padding:0;background:#ffffff;">
  <div style="max-width:600px;margin:0 auto;padding:44px 30px;font-family:Georgia,'Times New Roman',serif;font-size:17px;line-height:1.85;color:#1a1a1a;">
    <p style="margin:0 0 30px;font-size:23px;line-height:1.35;">Well, hey there, ${first_name}.</p>
    <p style="${p}">You're in, and I'm glad you are. Lies Buster does one thing, and it does it well: it reads a message the way a professional cryptologist reads one. You paste in what they wrote, and it tells you what the words are doing, in plain English, no drama, no guesswork. Then it hands you something solid to stand on.</p>
    <p style="${p}">Every marker in it was set by a working professional, all of them, and they are all working for you from the first message you paste in. (Fully designed by humans, for humans... that's why it took us so long to actually launch lol) Your own history is kept too, so you can look back and see the pattern instead of wondering about it.</p>
    <p style="${p}">Now here's the part I like best. Most folks have to wait their turn for Astro. Twenty analyses before the door even cracks open. Not you. You're walking in the front way today, as a thank you for coming in early, and the door is already open. Put your birthday in at <a href="https://liesbuster.com/astro" style="color:#8a5a1c;text-decoration:underline;">liesbuster.com/astro</a> and see what the sky was doing the day you showed up. No waiting, no counting, just go on in.</p>
    <p style="${p}">And while you're here, there's a good deal more of the shop to walk through. The tarot reads like an old friend who has known you a while. Twin Flames shows you what the two of you are made of. Full Moon tells you what is moving overhead right now. Soul goes deeper still. Trends keeps every analysis you run, so the pattern shows itself instead of hiding. And the Community is full of people asking the same questions you are, at two in the morning, and getting a straight answer back. Keep going and they open up to you, one at a time, the way a good shop should.</p>
    <p style="${p}">Three text analyses are on me. To keep walking the journey, choose whichever pair of boots fits you best, my love. Here they are, plain as day.</p>
    <p style="${p}"><b>The week pass, $5.99.</b> One payment, seven days. It is a set week: it ends when it ends, nothing renews, nothing to cancel, and no card is left behind.</p>
    <p style="${p}"><b>The monthly, $12.99.</b> It opens with seven free days. You save your card at checkout, nothing is taken that day, and the first charge only lands when those seven days are done.</p>
    <p style="${p}"><b>The year, $95.00.</b> That is 39% off the monthly rate, and it opens with the same seven free days.</p>
    <p style="${p}">Prices are in US dollars. The checkout shows the exact amount in your own currency before you pay.</p>
    <p style="margin:0 0 28px;font-style:italic;font-size:19px;">Go easy on yourself tonight. You deserve a straight answer.</p>
    <p style="margin:0 0 8px;font-size:19px;">Lies Buster</p>
    <p style="margin:0;font-size:14px;line-height:1.6;"><a href="https://liesbuster.com" style="color:#8a5a1c;text-decoration:underline;">liesbuster.com</a></p>
  </div>
</div>`;
}

// The welcome email, sent once and only once per member.
//
// It is sent from the grant rather than from a separate trigger so it cannot
// outrun the access it announces, and `welcome_sent_at` is stamped on the same
// record straight after: a retried webhook, a renewal, or a second provider
// notice all find it set and send nothing. A refused send (the member has
// unsubscribed) is stamped too, so it is never retried in a loop.
export async function sendWelcomeOnce(base44, userId) {
  try {
    const res = await base44.asServiceRole.entities.Entitlement.filter({ user_id: userId }, { limit: 1 });
    const ent = res?.items?.[0];
    if (!ent || ent.welcome_sent_at) return;

    const user = await base44.asServiceRole.entities.User.get(userId);
    if (!user?.email) return;

    // The member's own name, never a fixed one, so the greeting never calls
    // somebody by a name that isn't theirs.
    const first_name = welcomeGreeting(user);

    // Sent as a plain letter rather than the designed template: Gmail files a
    // branded HTML mail from a young domain under Updates, where most members
    // never look. The same words as plain text, sent as the membership notice
    // it is, reach the main inbox instead.
    const sent = await base44.asServiceRole.integrations.Core.SendEmail({
      to: user.email,
      subject: `Welcome in, ${first_name}`,
      html: welcomeLetter(first_name),
      category: 'transactional',
    });
    console.log(
      `Welcome email to ${user.email}: ${sent?.success === false ? `not sent (${sent.reason})` : 'sent'}`
    );

    await base44.asServiceRole.entities.Entitlement.update(ent.id, {
      welcome_sent_at: new Date().toISOString(),
    });
  } catch (e) {
    // A welcome email that fails must never fail the payment it followed.
    console.error('Welcome email failed:', e.message);
  }
}

// The thank you that follows a payment, as a designed email of its own rather
// than part of the welcome letter. It goes out once per purchase: a retried
// webhook, a second provider notice for the same charge, and the activation and
// sale events PayPal sends for one payment all find the stamp and send nothing.
// The window is a day, so a genuinely new purchase later is still thanked.
export async function sendThankYouOnce(base44, userId) {
  try {
    const res = await base44.asServiceRole.entities.Entitlement.filter({ user_id: userId }, { limit: 1 });
    const ent = res?.items?.[0];
    if (!ent) return;
    const last = ent.thankyou_sent_at ? new Date(ent.thankyou_sent_at).getTime() : 0;
    if (last && Date.now() - last < 24 * 60 * 60 * 1000) return;

    const user = await base44.asServiceRole.entities.User.get(userId);
    if (!user?.email) return;

    // The member's own name, exactly as the welcome letter takes it.
    const sent = await base44.asServiceRole.integrations.Core.SendEmail({
      to: user.email,
      template_name: 'ThankYou',
      variables: { first_name: welcomeGreeting(user), app_url: 'https://liesbuster.com' },
      category: 'transactional',
    });
    console.log(
      `Thank you email to ${user.email}: ${sent?.success === false ? `not sent (${sent.reason})` : 'sent'}`
    );

    await base44.asServiceRole.entities.Entitlement.update(ent.id, {
      thankyou_sent_at: new Date().toISOString(),
    });
  } catch (e) {
    // A thank you that fails must never fail the payment it followed.
    console.error('Thank you email failed:', e.message);
  }
}

// Finds an app user id by email address. The runtime refuses filter() on the
// User entity ("Not available for the User entity"), which is why the payment
// webhooks could not resolve a payer at all — so the lookup lists users and
// matches the email here. The webhooks run with no signed-in user, and a payer
// address only ever comes from a signature-verified provider event or from the
// email our own checkout put on the session.
export async function resolveUserIdByEmail(base44, email) {
  const target = String(email || '').trim().toLowerCase();
  if (!target) return null;
  const users = await base44.asServiceRole.entities.User.list('-created_date', 1000);
  const match = (users || []).find(
    (u) => String(u.email || '').trim().toLowerCase() === target
  );
  return match ? match.id : null;
}

// Resolves the app user a payment belongs to, most dependable signal first:
// the user id our own checkout wrote into the session/subscription metadata,
// then the subscription id recorded on the entitlement, then the payer email.
export async function resolvePayingUser(base44, { userId, subscriptionId, email } = {}) {
  if (userId) {
    try {
      const user = await base44.asServiceRole.entities.User.get(userId);
      if (user && user.id) return user;
    } catch (e) {
      console.error('User id lookup failed:', e.message);
    }
  }
  if (subscriptionId) {
    try {
      const entRes = await base44.asServiceRole.entities.Entitlement.filter(
        { paypal_subscription_id: subscriptionId },
        { limit: 1 }
      );
      const ent = entRes?.items?.[0];
      if (ent?.user_id) return await base44.asServiceRole.entities.User.get(ent.user_id);
    } catch (e) {
      console.error('Subscription lookup failed:', e.message);
    }
  }
  const byEmailId = await resolveUserIdByEmail(base44, email);
  if (!byEmailId) return null;
  return await base44.asServiceRole.entities.User.get(byEmailId);
}

// The owner-granted all-features override, read on the caller's own entitlement
// record. It opens the analysis-count features (Astro 20, Full Moon 111, Twin
// Flames 250, Soul 400) without touching the member's role, their premium
// subscription, or their trial — a member cannot write this field themselves
// because Entitlement writes are admin-only.
export async function hasAllFeatures(client, user) {
  if (!user?.id) return false;
  // The open doors lift the reckoning thresholds with everything else.
  if (openWindowActive()) return true;
  try {
    // Service-role read, as in hasFullAccess — the request-scoped read of this
    // admin-only entity returns nothing inside a backend function.
    const res = await client.asServiceRole.entities.Entitlement.filter({ user_id: user.id }, { limit: 1 });
    return !!res?.items?.[0]?.all_features;
  } catch (e) {
    console.error('all-features lookup failed:', e.message);
    return false;
  }
}

// Sets or clears the override on a member's entitlement record, creating the
// record when the member has none yet so the grant survives alongside their
// premium and trial fields. Admin-only writes.
export async function setAllFeatures(base44, userId, enabled) {
  const res = await base44.asServiceRole.entities.Entitlement.filter({ user_id: userId }, { limit: 1 });
  const ent = res?.items?.[0];
  if (ent) {
    await base44.asServiceRole.entities.Entitlement.update(ent.id, { all_features: !!enabled });
  } else {
    await base44.asServiceRole.entities.Entitlement.create({ user_id: userId, all_features: !!enabled });
  }
}

// The tester switch: opens every gate at once. The premium screens (Soul, Twin
// Flames, Full Moon, Dailies, Tarot, the expert opinion) read premium_unlocked,
// and the analysis-count screens read all_features — a grant that set only one
// of them left half the app shut for whoever was meant to test it. Astro's
// welcome gift travels with it, so nothing sits at a milestone. Revoking clears
// all three and leaves no dated purchase behind, so access ends the moment it is
// taken back.
export async function setFullUnlock(base44, userId, enabled) {
  const res = await base44.asServiceRole.entities.Entitlement.filter({ user_id: userId }, { limit: 1 });
  const ent = res?.items?.[0];
  const fields = {
    premium_unlocked: !!enabled,
    all_features: !!enabled,
    astro_gift: !!enabled,
  };
  if (ent) {
    await base44.asServiceRole.entities.Entitlement.update(ent.id, fields);
  } else {
    await base44.asServiceRole.entities.Entitlement.create({ user_id: userId, ...fields });
  }
}