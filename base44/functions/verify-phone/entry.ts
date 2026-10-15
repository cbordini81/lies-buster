import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';

// Public endpoint (the trial flow is open, like checkout). SMS sending is
// gated by IP + per-phone rate limits; verification attempts are capped on
// the record itself to stop brute-forcing the 6-digit code.
const sendLimiter = createRateLimiter(5);   // 5 sends/hour per IP
const phoneSendLimiter = createRateLimiter(3); // 3 sends/hour per phone number

const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 5;

function normalizePhone(raw) {
  const cleaned = String(raw || '').replace(/[^\d+]/g, '');
  if (!cleaned.startsWith('+')) return null;
  const num = cleaned.slice(1);
  if (!/^\d{8,15}$/.test(num)) return null;
  return cleaned;
}

async function hashCode(code) {
  const data = new TextEncoder().encode(code);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function sendTwilioSMS(to, text) {
  const sid = secrets.get('TWILIO_ACCOUNT_SID');
  const token = secrets.get('TWILIO_AUTH_TOKEN');
  const from = secrets.get('TWILIO_PHONE_NUMBER');
  if (!sid || !token || !from) {
    throw new Error('SMS service is not configured yet. Please try again later.');
  }
  const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`;
  const params = new URLSearchParams();
  params.append('From', from);
  params.append('To', to);
  params.append('Body', text);
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${sid}:${token}`)}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: params,
    signal: AbortSignal.timeout(10000)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error('Twilio SMS error:', err);
    throw new Error('Could not send the SMS code. Please try again later.');
  }
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    // Require a signed-in app user for both send and verify — the 'send'
    // action triggers a paid outbound Twilio SMS, so it must not be open to
    // anonymous callers (SMS pumping / cost abuse).
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Sign in to verify your phone.' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const action = body?.action;

    if (action === 'send') {
      const phone = normalizePhone(body?.phone);
      if (!phone) {
        return Response.json({ error: 'Enter your number with the country code, e.g. +1 415 555 1234.' }, { status: 400 });
      }
      if (!sendLimiter(getClientIP(req))) {
        return Response.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
      }
      if (!phoneSendLimiter(phone)) {
        return Response.json({ error: 'Too many codes sent to this number. Please try again later.' }, { status: 429 });
      }

      const code = String(Math.floor(100000 + Math.random() * 900000));
      const codeHash = await hashCode(code);
      const expires = new Date(Date.now() + CODE_TTL_MS).toISOString();

      const existing = await base44.asServiceRole.entities.PhoneVerification.filter({ phone }, { limit: 1 });
      const rec = existing?.items?.[0];
      if (rec) {
        await base44.asServiceRole.entities.PhoneVerification.update(rec.id, {
          code_hash: codeHash,
          code_expires: expires,
          attempts: 0,
          verified: false
        });
      } else {
        await base44.asServiceRole.entities.PhoneVerification.create({
          phone,
          code_hash: codeHash,
          code_expires: expires,
          attempts: 0,
          verified: false,
          trial_used: false
        });
      }

      await sendTwilioSMS(phone, `Your Lies Buster verification code is ${code}. It expires in 10 minutes.`);
      return Response.json({ ok: true });
    }

    if (action === 'verify') {
      const phone = normalizePhone(body?.phone);
      const code = String(body?.code || '').replace(/\D/g, '');
      if (!phone) {
        return Response.json({ error: 'Enter your number with the country code.' }, { status: 400 });
      }
      if (code.length !== 6) {
        return Response.json({ error: 'Enter the 6-digit code we sent you.' }, { status: 400 });
      }
      const existing = await base44.asServiceRole.entities.PhoneVerification.filter({ phone }, { limit: 1 });
      const rec = existing?.items?.[0];
      if (!rec) {
        return Response.json({ error: 'Request a code first.' }, { status: 400 });
      }
      if ((rec.attempts || 0) >= MAX_ATTEMPTS) {
        return Response.json({ error: 'Too many attempts. Please request a new code.' }, { status: 400 });
      }
      if (!rec.code_expires || new Date(rec.code_expires).getTime() < Date.now()) {
        return Response.json({ error: 'This code has expired. Please request a new one.' }, { status: 400 });
      }
      if (await hashCode(code) === rec.code_hash) {
        await base44.asServiceRole.entities.PhoneVerification.update(rec.id, { verified: true, attempts: 0 });
        return Response.json({ ok: true, verified: true });
      }
      await base44.asServiceRole.entities.PhoneVerification.update(rec.id, { attempts: (rec.attempts || 0) + 1 });
      return Response.json({ error: 'Invalid code. Please try again.' }, { status: 400 });
    }

    return Response.json({ error: 'Invalid action.' }, { status: 400 });
  } catch (error) {
    console.error('verify-phone error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}