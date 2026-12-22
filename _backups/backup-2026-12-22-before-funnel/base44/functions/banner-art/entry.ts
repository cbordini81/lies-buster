// Generates the cinematic key art behind the promotional banner: one fixed
// prompt, 16:9 at 4K, no text in the frame (the lockup is composited on top).
// Admin only — it spends integration credits and its output is a static asset.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.57';
import OpenAI from 'npm:openai@6.45.0';

const PROMPT = `Sleek, seductive wide product photograph for a premium app. A glossy jet-black smartphone stands at an elegant three-quarter angle in the RIGHT half of the frame on a dark polished stone surface, its screen showing softly blurred, out-of-focus chat bubbles (no readable words). Hovering directly over the phone, as if floating just above the glass, a beautifully machined analogue dial gauge: polished champagne-gold and brushed gunmetal bezel, crisp white tick marks and fine numerals, curved sapphire glass with a clean specular reflection, and one slender crimson needle resting just past the centre of the scale. A single warm crimson glow spills from the dial onto the phone's edge.

Mood: luxurious, glossy, clever, quietly confident, expensive editorial advertising. Warm champagne gold and soft amber highlights over deep espresso black, one precise crimson accent, immaculate studio lighting, mirror-clean reflections, crisp micro detail, shallow depth of field, sophisticated and inviting. Absolutely not horror, not sinister, no blood tones, no smoke, no fear.

Composition: the LEFT half is dark, calm empty space with a soft warm gradient, no objects, reserved for a title. Phone and gauge sit in the right half with generous breathing room from the edges.

Absolutely no text, no letters, no numbers on the dial face, no logos, no watermarks, no interface labels, no icons.`;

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