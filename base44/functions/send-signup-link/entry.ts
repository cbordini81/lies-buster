import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// The owner's way of reaching someone the platform's own invitation email never
// got to: one plain letter carrying the sign-up address, sent from the app's own
// domain so it arrives from a sender that person can reply to.
//
// It takes no input at all — neither the recipient nor the wording can be chosen
// by the caller — so it can never be used to mail anybody else or to carry
// somebody else's words. There is one address, and it is written here.
const RECIPIENT = 'angelazanelli61@gmail.com';

const SUBJECT = 'Your Lies Buster account: the door is open';

const TEXT = [
  'You were taken off the list, and nothing stands in the way now.',
  '',
  'Create your account with this address and any password you like:',
  'https://liesbuster.com/register',
  '',
  'Go easy on yourself tonight. You deserve a straight answer.',
  '',
  'Lies Buster',
  'https://liesbuster.com',
].join('\n');

const HTML = `<div style="margin:0;padding:0;background:#0a0a0a;">
  <div style="max-width:560px;margin:0 auto;padding:40px 28px;font-family:Georgia,'Times New Roman',serif;font-size:17px;line-height:1.8;color:#fcd34d;">
    <p style="margin:0 0 24px;font-size:22px;">Your door is open again.</p>
    <p style="margin:0 0 20px;">You were taken off the list, and nothing stands in the way now. Create your account with this address, choosing any password you like:</p>
    <p style="margin:0 0 28px;"><a href="https://liesbuster.com/register" style="display:inline-block;background:#fcd34d;color:#000000;padding:14px 26px;border-radius:16px;font-family:Arial,Helvetica,sans-serif;font-weight:bold;text-decoration:none;">Create my account</a></p>
    <p style="margin:0 0 20px;">Or paste this into your browser: https://liesbuster.com/register</p>
    <p style="margin:0 0 28px;font-style:italic;">Go easy on yourself tonight. You deserve a straight answer.</p>
    <p style="margin:0 0 6px;font-size:18px;">Lies Buster</p>
    <p style="margin:0;font-size:14px;color:#a3a3a3;">https://liesbuster.com</p>
  </div>
</div>`;

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    // Owner only: the letter carries a way into the app, so it is never sent on
    // a stranger's say-so.
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const sent = await base44.asServiceRole.integrations.Core.SendEmail({
      to: RECIPIENT,
      subject: SUBJECT,
      html: HTML,
      text: TEXT,
      category: 'transactional',
    });

    console.log(`Sign-up link to ${RECIPIENT}: ${sent?.success === false ? `not sent (${sent.reason})` : 'sent'}`);
    return Response.json({ to: RECIPIENT, sent });
  } catch (error) {
    console.error('Sign-up link failed:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}