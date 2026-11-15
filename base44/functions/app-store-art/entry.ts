// Cinematic artwork for the App Store screenshot cards. Each preset is a fixed
// prompt written here — the caller only chooses which preset and which shape, so
// nothing arbitrary is ever forwarded to the image model.
import OpenAI from 'npm:openai@6.45.0';
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.57';

const STYLE =
  'Cinematic editorial product photography, deep oxblood maroon and near-black palette, intense crimson red accents with warm amber highlights, volumetric haze, dust particles, dramatic high-contrast film lighting, shallow depth of field, photorealistic, sharp micro detail, moody, premium, no text, no logos, no watermarks, no user interface chrome.';

// The brand preset is the one card allowed to carry the logo, so it is lit
// differently: the supplied artwork is the hero and must arrive untouched.
const STYLE_WITH_LOGO =
  'Cinematic editorial product photography, deep oxblood maroon and near-black palette, intense crimson red accents with warm amber highlights, volumetric haze, dust particles, dramatic high-contrast film lighting, photorealistic, sharp micro detail, moody, premium. The supplied logo artwork is reproduced exactly as given, unaltered and crisp, as the centred hero object. No watermarks, no additional lettering.';

const LOGO_URL = 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/efa7fb120_logo.png';

const PRESETS: Record<string, string> = {
  scan:
    'A hand in shadow holding a dark smartphone in close-up; on its screen a private message conversation with three message bubbles, and a fine intense red laser scan line sweeping across the words, leaving a glowing crimson analysis grid and small crosshair markers over the text. Blurred soft glowing glyphs instead of readable words.',
  gauge:
    'An enormous polished analogue dial gauge filling the frame, a slender red needle spiking hard into the crimson danger zone, tick marks glowing amber, curved glass with reflections, an arc of red light around the rim, wisps of smoke drifting across the face.',
  compare:
    'Two smartphones standing upright side by side on a dark polished surface, one screen lit in cool amber, the other burning deep red, a taut filament of red light arcing between them, mirrored reflections below, dust motes in the beams.',
  lock:
    'A dark smartphone suspended inside a floating translucent obsidian cube, a single molten red seam running through the glass, warm amber keyhole glow, light shafts cutting the haze, the phone perfectly sealed and untouched.',
  threads:
    'Extreme macro of a handwritten note on dark paper, glowing crimson threads strung between single words like a constellation map, tiny knots of light at each connection, fibres of the paper catching amber rim light.',
  days:
    'A dark smartphone standing on a maroon surface, seven glowing amber day markers arcing above it like a countdown ring, the nearest marker burning brightest, red sparks and embers drifting upward, long dramatic shadows.',
  scandesk:
    'A dark smartphone standing upright on a polished near-black surface at a low three-quarter angle, its screen holding a soft-focus message conversation, a fine intense crimson laser scan line sweeping diagonally across the glass and leaving a faint glowing analysis grid with tiny crosshair markers floating just above the screen, long reflections below, dust in the beam. Blurred soft glowing glyphs instead of readable words.',
  betweenlines:
    'Extreme macro of a page of blurred glowing handwritten lines on dark charcoal paper seen at a raking angle; in the narrow gaps between the lines, thin threads of crimson light pick out hidden marks and small words that only appear between the text, warm amber rim light on the paper fibres, dust motes drifting, the hidden marks the only sharp thing in frame.',
  brand:
    'The Lies Buster logo held centred as a single hero object against a deep oxblood near-black field, warm amber rim light along its edges, a soft crimson glow blooming behind it, volumetric haze and slow dust drifting through the light, a faint reflection beneath it on polished dark stone, wide negative space all around.',
};

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    // Any failure to identify the caller means "not an admin": this generator
    // spends integration credits, so it fails closed rather than leaking the
    // auth error to a stranger.
    let user = null;
    try { user = await base44.auth.me(); } catch { user = null; }
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const id = String(body?.id || '');
    const prompt = PRESETS[id];
    if (!prompt) {
      return Response.json({ error: 'Unknown preset', available: Object.keys(PRESETS) }, { status: 400 });
    }
    // 16:9 is the shape of a Mac App Preview frame; the phone cards stay 9:16.
    const ASPECTS = ['3:4', '9:16', '16:9'];
    const aspect = ASPECTS.includes(body?.aspect) ? body.aspect : '9:16';

    const { baseURL, token, headers } = base44.asServiceRole.aiGateway.connection();
    const client = new OpenAI({ baseURL, apiKey: token, defaultHeaders: headers, maxRetries: 0 });

    const withLogo = id === 'brand';
    const { data } = await client.images.generate({
      model: 'automatic',
      prompt: `${prompt} ${withLogo ? STYLE_WITH_LOGO : STYLE}`,
      n: 1,
      response_format: 'url',
      aspect_ratio: aspect,
      resolution: '2K',
      ...(withLogo ? { reference_image_urls: [LOGO_URL] } : {}),
    });

    const url = data?.[0]?.url;
    if (!url) return Response.json({ error: 'No image returned' }, { status: 502 });
    return Response.json({ id, aspect, url });
  } catch (error) {
    console.error('app-store-art failed', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}