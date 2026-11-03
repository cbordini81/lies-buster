// Validation shared by the two ways a support message can reach the Support
// Inbox: the signed-in Contact tab and the public form on /support.

export type SupportSubmission =
  | { ok: true; name: string; email: string; message: string }
  | { ok: false; error: string };

// Bots fill fields people never see.
export function isHoneypotFilled(body: any): boolean {
  return Boolean(body?.website || body?.company_url);
}

export function readSupportSubmission(body: any): SupportSubmission {
  const name = String(body?.name ?? '').trim().slice(0, 100);
  const email = String(body?.email ?? '').trim().toLowerCase().slice(0, 200);
  const message = String(body?.message ?? '').trim().slice(0, 5000);

  if (!name || !email || !message) {
    return { ok: false, error: 'Name, email, and message are required.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }
  if (message.length < 10) {
    return { ok: false, error: 'Message is too short.' };
  }
  return { ok: true, name, email, message };
}