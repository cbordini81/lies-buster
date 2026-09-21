import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const name = (body?.name || '').trim();
    const email = (body?.email || '').trim();
    const message = (body?.message || '').trim();

    if (!name || !email || !message) {
      return Response.json({ error: 'Name, email, and message are required.' }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: 'Please provide a valid email address.' }, { status: 400 });
    }

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: 'cbordini@gmail.com',
      subject: `New Lies Buster contact message from ${name}`,
      body: `You received a new message via the Lies Buster contact form.\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      from_name: 'Lies Buster Contact',
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error('send-contact error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}