// TEMPORARY test harness: runs the real greeting and letter functions against
// real member records, and proves the Astro welcome gift is read the way the
// Astro gate reads it. Deleted as soon as the check is done.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { welcomeGreeting, welcomeLetter, hasAstroGift } from '../../shared/entitlement.ts';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    // 1) The greeting, computed by the app's own function, for every real member.
    const users = await base44.asServiceRole.entities.User.list('-created_date', 200);
    const greetings = users.map((u) => ({
      email: u.email,
      display_name: u.display_name || null,
      full_name: u.full_name || null,
      greeting: welcomeGreeting(u),
    }));

    // 2) Synthetic edge cases, through the same function.
    const edge = [
      { label: 'no name at all', user: { email: 'x@y.com' }, expect: 'Honey' },
      { label: 'name typed lowercase', user: { email: 'z@y.com', full_name: 'maria rossi' }, expect: 'Maria' },
      { label: 'display name wins', user: { email: 'a@y.com', display_name: 'Angy', full_name: 'angelazanelli61' }, expect: 'Angy' },
      { label: 'email prefix as name', user: { email: 'bordiniengineering@libero.it', full_name: 'bordiniengineering' }, expect: 'Honey' },
      { label: 'real name equal to prefix', user: { email: 'claudia@kaliber.com.au', full_name: 'claudia' }, expect: 'Claudia' },
      { label: 'prefix with digits', user: { email: 'misstlove63@gmail.com', full_name: 'misstlove63' }, expect: 'Honey' },
    ].map((c) => ({
      label: c.label,
      got: welcomeGreeting(c.user),
      expect: c.expect,
      pass: welcomeGreeting(c.user) === c.expect,
    }));

    // 3) The letter itself, exactly as it is sent, for one named member and one
    //    member with no name.
    const named = welcomeLetter(welcomeGreeting({ email: 'c@y.com', full_name: 'Catherine Cartagena' }));
    const unnamed = welcomeLetter(welcomeGreeting({ email: 'n@y.com' }));
    const letterChecks = {
      named_opens_with_name: named.includes('Well, hey there, Catherine.'),
      unnamed_opens_with_honey: unnamed.includes('Well, hey there, Honey.'),
      no_em_dash: !named.includes('\u2014') && !unnamed.includes('\u2014'),
      never_says_reading: !/\breading(s)?\b/i.test(named),
      says_analyses: /\banalys(e|es)\b/i.test(named),
      astro_gift_stated: named.includes('Most folks have to wait their turn for Astro') && named.includes('the door is already open'),
      astro_link: named.includes('https://liesbuster.com/astro'),
      prices: ['$5.99', '$12.99', '$95.00', '39% off'].every((p) => named.includes(p)),
      pass_no_renew: named.includes('nothing renews'),
      free_days_monthly: named.includes('It opens with seven free days'),
      three_on_me: named.includes('Three text analyses are on me'),
      sign_off: named.includes('You deserve a straight answer'),
      length_chars: named.length,
    };

    // 4) The Astro welcome gift, read through the same function the Astro gate
    //    uses, on a throwaway record that is deleted straight after.
    const probeId = 'welcome-audit-probe-' + Date.now();
    let giftRead = null;
    try {
      await base44.asServiceRole.entities.Entitlement.create({ user_id: probeId, astro_gift: true, premium_unlocked: true });
      const granted = await hasAstroGift(base44, { id: probeId });
      await base44.asServiceRole.entities.Entitlement.updateMany({ user_id: probeId }, { $set: { astro_gift: false } });
      const revoked = await hasAstroGift(base44, { id: probeId });
      giftRead = { granted_reads_true: granted === true, cleared_reads_false: revoked === false };
    } finally {
      await base44.asServiceRole.entities.Entitlement.deleteMany({ user_id: probeId });
    }
    const leftover = await base44.asServiceRole.entities.Entitlement.count({ user_id: probeId });

    // 5) Optional: post the letter the app actually builds, exactly as the app
    //    sends it, so arrival can be checked in the mailbox.
    const body = await req.json().catch(() => ({}));
    let sent = null;
    if (body?.send) {
      const first_name = welcomeGreeting({ email: 'probe@liesbuster.com' });
      sent = await base44.asServiceRole.integrations.Core.SendEmail({
        to: body.send,
        subject: `Welcome in, ${first_name}`,
        html: welcomeLetter(first_name),
        category: 'transactional',
      });
    }

    const failedLetterChecks = Object.entries(letterChecks)
      .filter(([k, v]) => k !== 'length_chars' && v !== true)
      .map(([k]) => k);

    return Response.json({
      greetings: greetings.map((g) => `${g.email} -> ${g.greeting}`),
      edge_failures: edge.filter((e) => !e.pass).map((e) => `${e.label}: got ${e.got}, wanted ${e.expect}`),
      letter_failures: failedLetterChecks,
      letter_length: letterChecks.length_chars,
      gift: giftRead,
      probe_records_left: leftover,
      sent,
      verdict:
        edge.every((e) => e.pass) &&
        failedLetterChecks.length === 0 &&
        giftRead?.granted_reads_true &&
        giftRead?.cleared_reads_false &&
        leftover === 0
          ? 'ALL CHECKS PASS'
          : 'FAILURES ABOVE',
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}