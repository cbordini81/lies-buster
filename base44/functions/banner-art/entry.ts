// Generates the cinematic key art behind the promotional banner: one fixed
// prompt, 16:9 at 4K, no text in the frame (the lockup is composited on top).
// Admin only — it spends integration credits and its output is a static asset.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.57';
import OpenAI from 'npm:openai@6.45.0';

const PROMPT = `Cinematic wide key art for a deception-analysis mobile app. A dark smartphone floats at a slight three-quarter angle in the RIGHT third of the frame, its screen glowing with soft blurred chat bubbles (no readable words), one thin crimson laser plane sweeping across the glass and leaving faint amber scan lines with small crosshair ticks. Deep oxblood maroon and near-black palette, intense crimson accents, warm amber rim light, volumetric haze, drifting dust motes, fine film grain, dramatic high-contrast studio lighting, shallow depth of field, photorealistic forensic noir mood, premium editorial product photography.

Composition: the LEFT half is almost entirely dark empty shadow and haze only, no objects, generous negative space reserved for a title. The phone and its crimson glow stay in the right third with breathing room from the edges.

Absolutely no text, no letters, no numbers, no logos, no watermarks, no interface labels, no icons.`;

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const { baseURL, token, headers } = base44.asServiceRole.aiGateway.connection();
    const client = new OpenAI({ baseURL, apiKey: token, defaultHeaders: headers, maxRetries: 0 });

    const { data } = await client.images.generate({
      model: 'automatic',
      prompt: PROMPT,
      n: 1,
      response_format: 'url',
      aspect_ratio: '16:9',
      resolution: '4K',
      output_format: 'png',
    });

    const url = data?.[0]?.url;
    if (!url) return Response.json({ error: 'No image returned' }, { status: 502 });
    return Response.json({ url });
  } catch (error) {
    console.error('banner-art failed', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}