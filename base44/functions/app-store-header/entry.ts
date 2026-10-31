import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import OpenAI from 'npm:openai@6.45.0';

// One-off generator for the App Store promo header. Admin only: it spends
// integration credits and its output is a static asset, not app data.
const LOGO = 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/1be59fbf7_davinci__image1__i_want_actual_binary_code_to_show_through2.png';

const PROMPT = `App Store promotional header banner key art for a mobile app called "Lies Buster", an app that analyses text messages and emails to spot deception.

Layout: ultra-wide 21:9 cinematic banner. Keep every important element inside the central band, because the store crops the far edges.

LEFT THIRD — the brand lockup. Use the emblem from the reference image supplied: reproduce it exactly, keeping its shapes, colours and internal detail unchanged, and remove the square background around it so the emblem floats on the dark scene, with a soft warm amber rim glow behind it. Directly beneath the emblem, the wordmark "LIES BUSTER" in heavy condensed white capital letters with a thin crimson rule, and below that, in smaller light grey spaced-out capitals, the tagline "READ BETWEEN THE LINES."

RIGHT OF CENTRE — a dark smartphone floating at a slight three-quarter angle towards the viewer, its screen showing two or three soft abstract chat bubbles (blurred, no readable interface text). A thin crimson scanning plane sweeps across the screen with faint glowing amber analysis readout lines and small tick marks, like a lie detector reading a message. Crimson light spills from the screen onto the phone edge.

Background: near-black charcoal with a deep crimson radial glow behind the phone, warm amber rim light, a very faint binary code texture in the shadows, soft volumetric haze, subtle film grain.

Style: premium app marketing key art, dramatic studio lighting, high contrast, crisp sharp focus, clean and uncluttered with generous dark negative space, photographic realism with a sci-fi forensic mood.

Text rules: the ONLY words rendered are "LIES BUSTER" and "READ BETWEEN THE LINES." Both spelled exactly. No other lettering, no gibberish characters, no extra logos, no watermarks, no UI labels.`;

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const { baseURL, token, headers } = base44.asServiceRole.aiGateway.connection();
    const client = new OpenAI({ baseURL, apiKey: token, defaultHeaders: headers, maxRetries: 0 });

    const { data, usage } = await client.images.generate({
      model: 'automatic',
      prompt: PROMPT,
      n: 1,
      response_format: 'url',
      aspect_ratio: '21:9',
      resolution: '4K',
      output_format: 'png',
      reference_image_urls: [LOGO],
    });

    const url = data?.[0]?.url;
    if (!url) return Response.json({ error: 'No image returned' }, { status: 502 });

    return Response.json({ url, credits: usage?.base44_credits ?? null });
  } catch (error) {
    console.error('app-store-header failed', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}