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

  // The ten dramatic frames. Each one names where the subject sits so the
  // headline always lands on empty darkness instead of on top of the subject.
  needle:
    'A colossal machined brass and gunmetal analogue dial occupying the right two thirds of the frame, a domed glass face, a slender crimson needle slammed deep past the final tick into the red, sparks spitting off the needle tip, thin smoke curling across the glass, tick marks glowing amber, the left third dropped into pure black negative space, obsessively detailed brushed metal, dramatic low-key rim light, 85mm macro, photorealistic.',
  reveal:
    'A single black smartphone standing upright in darkness on wet obsidian, its screen blazing; a hard blade of crimson light slices out of the glass itself and cuts through thick drifting smoke, and in that blade faint glowing letterforms hang suspended in the air behind the phone, revealing what the screen hides, embers rising, the phone right of centre, the left side pure black, cinematic.',
  xray:
    'A black-gloved hand holding a black smartphone at chest height in a dark room, the screen washed by a crimson X-ray scan: beneath the soft blurred message bubbles a ghostly skeleton of glowing letterforms shines through the glass like bone through skin, hard scanlines, floating dust, tight crimson rim light, the phone left of centre, the right side pure black, photorealistic macro, cinematic.',
  mask:
    'A white porcelain theatrical mask hanging in black space, fracturing apart along thin cracks as molten crimson light bursts through the breaks, shards frozen mid-air with tiny glowing glyphs burning inside each fragment, ash and smoke drifting, hard raking side light, the mask in the lower centre, the upper third pure black, hyper detailed, cinematic.',
  trace:
    'A vintage polygraph machine on a dark table, its paper tape unspooling toward the lens carrying a violent jagged crimson ink trace, polished steel needles and brass dials, red ink spatter, dust hanging in one hard shaft of light, the machine filling the lower half, the upper half pure black emptiness, macro photorealistic, cinematic.',
  altar:
    'An enormous circular gauge mounted like an altarpiece in a dark cathedral hall, a lone silhouette standing before it for scale, the crimson needle climbing, god rays and incense smoke crossing the nave, wet stone floor carrying a red reflection, the gauge filling the upper frame, the lower third dark, cinematic wide shot, photorealistic.',
  duality:
    'Two black smartphones face to face on a mirror of black water, one screen lit warm amber, the other burning crimson, a taut filament of crimson lightning arcing between the two screens, doubled reflections below, embers lifting through the dark, the phones in the lower centre, the top third pure black, cinematic macro.',
  iris:
    'Extreme macro of a human eye reflected in the black glass of a phone, a crimson iris threaded with fine amber filaments, the phone edge cutting one bright diagonal across the frame, tiny blurred message glyphs caught in the pupil, wet specular highlights, the eye filling the right half, the left half deep shadow, hyper detailed, cinematic.',
  monolith:
    'A rough slab of cracked black volcanic stone standing in a dark void, molten crimson light bleeding out of the fractures, ash and embers drifting past, glossy wet stone catching a single hard beam, centred composition with polished black space above and below, macro photorealistic, cinematic, extremely detailed.',
  storm:
    'A black smartphone standing alone on dark ground inside a storm of torn paper notes and crimson laser planes slicing through falling rain, the papers frozen mid-air and lit from behind, the phone screen glowing softly, beams cutting the haze, the phone in the lower centre, the upper half pure black, dramatic cinematic, photorealistic.',
  turnedaway:
    'A full-body silhouette of a tall lean athletic man standing dead centre, caught mid-turn away from the camera: torso twisted, one shoulder dropped toward the lens, hips angled the other way, head turned aside, one arm crossing low across his body, wearing a tight fitted shirt and trousers, a bold, unmistakably masculine, sensual outline. He is a completely flat, solid, PURE BLACK two dimensional silhouette shape with zero interior detail — no skin, no face, no fabric, no highlights, no grey, no shading, no reflections, just one single flat black shape. He stands against a plain, flat, pure white seamless studio background that fills the entire frame, evenly lit, with absolutely no ground shadow, no gradient, no grey, no haze, no floor, no props, no text and no logos: a clean high contrast graphic cut-out.',
  hero:
    'Cinematic photographic poster plate, shot on an 85mm lens at f2: a tall lean athletic man in a fitted black shirt and dark trousers, seen from behind, caught mid-turn away from the camera, torso twisted, one shoulder dropped toward us, his body standing half behind a colossal black smartphone that floats upright in the centre of the frame. He overlaps the left edge of the handset so that roughly half of him is visible beside it: the crown of his head, his shoulders and his left arm rise above and beside the phone, the rest of him hidden behind it. On the phone\'s dark glass a single large question mark glows faintly in warm gold, with one hairline fracture running through the glass. Deep oxblood maroon and near-black palette, hard crimson key light and warm amber rim light carving his silhouette, volumetric haze, drifting dust motes, wet dark stone floor with a soft crimson reflection beneath the phone. The entire right third of the frame is empty near-black negative space left clear for typography. Photorealistic, high end editorial advertising photography, extreme micro detail, dramatic and sensual, no text, no lettering, no watermark, no logos, no user interface chrome, no icons.',
  hero2:
    'One single real photograph, low key, shot on a 50mm lens: a genuine modern black smartphone stands upright in the centre of the frame in the foreground, real glass, real metal edge, a thin crimson highlight along its rim and the room reflected faintly in its glass. Standing directly behind that phone is a tall, lean, athletic man, and the phone covers the middle of him completely: only the left half of him shows, beside and above the handset, his head turned away in profile looking off to the left, one shoulder and one arm visible, the rest of his body hidden behind the glass. He reads as a nearly black backlit silhouette with no facial features and no interior detail. Behind his shoulder the room falls to darkness. On the phone glass a single question mark glows warm gold, softly out of focus and blurred at its edges, diffuse like light through smoke, not a crisp graphic. Deep oxblood maroon and near black palette, hard crimson rim light, volumetric haze, drifting dust, wet dark stone floor with a faint reflection. The right third of the frame is empty black. Photorealistic, editorial advertising photography, fine grain, extremely detailed, no lettering, no watermark, no logos, no drawn elements, no illustration.',
  hero3:
    'One single real photograph, low key, 50mm lens: a genuine modern black smartphone stands upright in the centre foreground, real glass and metal, the room reflected faintly in its face, a slim crimson highlight along its rim. Behind it stands a tall lean athletic man and the phone hides his chest and hips completely: his head, shoulder and one arm show above and beside the left edge of the handset, his head turned away in profile looking off to the left, never at the camera. He is a PURE BLACK SILHOUETTE: his whole body is crushed to solid flat black, no skin tone anywhere, no face, no eyes, no clothing detail, no texture, nothing but a thin crimson rim light tracing the outline of his shoulder, arm and jaw so his shape reads. On the phone glass a single question mark glows warm gold, softly out of focus, blurred and diffuse at its edges like light through smoke, never a crisp graphic. Deep oxblood and near black palette, hard crimson rim light on the stone floor, volumetric haze, drifting dust, wet reflections. The right third of the frame is empty black. Photorealistic advertising photography, fine grain, extremely detailed, no lettering, no watermark, no logos, no drawn elements, no illustration, no cartoon.',

  // The freedom campaign: one woman, three ways of breaking out of the lie.
  // Each frame keeps its right side black so the headline has somewhere to land.
  freedom1:
    'One single real photograph, low key, 50mm lens: a slender woman in a long dark dress caught mid-stride as she steps out of a colossal cracked mirror standing in black space, her body a pure black silhouette, hair and dress lifting with the movement, one bare foot landing on wet black stone. The mirror glass bursts outward in shards, each shard holding a blurred face of someone else, and molten crimson light pours through every fracture and floods the floor toward the lens. Warm amber rim light traces her outline, smoke and dust drift through the beams. She strides toward the right, away from the mirror; the shattered glass fills the left of the frame, the right third is empty near-black negative space. Photorealistic high-end editorial advertising photography, extreme micro detail, dramatic, sensual, fine grain, no lettering, no watermark, no logos, no drawn elements, no illustration, no cartoon.',
  freedom2:
    'One single real photograph, dramatic low key, 85mm lens: a woman stands tall and still in the centre of the frame, seen from behind, chin lifted, shoulders bare, a flowing dark dress whipping around her. Thousands of torn paper notes covered in faint handwriting spiral around her in a slow vortex, frozen mid-air and lit from behind. A hard crimson beam cuts the haze behind her while ahead of her the darkness opens into a warm gold glow. Her whole body is crushed to near-black silhouette with a thin crimson rim light along her shoulder, arm and jaw, her hair lifting. Wet dark stone floor carries a crimson reflection. The right third of the frame is empty black negative space. Photorealistic cinematic advertising photography, fine grain, extremely detailed, no lettering, no watermark, no logos, no drawn elements, no illustration, no cartoon.',
  freedom3:
    'One single real photograph, wide cinematic 35mm shot: a long dark corridor lined with tall mirrors, every mirror showing a different distorted reflection of the same woman, and she walks away from the camera down the middle of it, a taut black-silhouetted figure in a long coat, her stride long and certain. At the far end the corridor tears open into a brilliant warm gold doorway of light that floods the polished floor and reaches toward her feet, while crimson light bleeds out from behind the mirrors. Haze, dust and a faint reflection in the wet floor. The right side of the frame stays deep black negative space. Photorealistic cinematic advertising photography, extreme detail, dramatic, hopeful, fine grain, no lettering, no watermark, no logos, no drawn elements, no illustration, no cartoon.',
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
    // One preset or a batch of them: a card set is always built together, and
    // doing it in a single call keeps ten renders off the critical path.
    const batch = Array.isArray(body?.ids) && body.ids.length > 0;
    const ids: string[] = batch ? body.ids.map((v: unknown) => String(v)) : [String(body?.id || '')];
    const unknown = ids.filter((i) => !PRESETS[i]);
    if (unknown.length) {
      return Response.json({ error: 'Unknown preset', requested: unknown, available: Object.keys(PRESETS) }, { status: 400 });
    }
    if (ids.length > 6) {
      return Response.json({ error: 'At most six presets per call' }, { status: 400 });
    }
    // 16:9 is the shape of a Mac App Preview frame; the phone cards stay 9:16.
    const ASPECTS = ['3:4', '9:16', '16:9'];
    const aspect = ASPECTS.includes(body?.aspect) ? body.aspect : '9:16';

    const { baseURL, token, headers } = base44.asServiceRole.aiGateway.connection();
    const client = new OpenAI({ baseURL, apiKey: token, defaultHeaders: headers, maxRetries: 0 });

    const render = async (id: string) => {
      const withLogo = id === 'brand';
      const { data } = await client.images.generate({
        model: 'automatic',
        prompt: `${PRESETS[id]} ${withLogo ? STYLE_WITH_LOGO : STYLE}`,
        n: 1,
        response_format: 'url',
        aspect_ratio: aspect,
        resolution: '2K',
        ...(withLogo ? { reference_image_urls: [LOGO_URL] } : {}),
      });
      const url = data?.[0]?.url;
      if (!url) throw new Error(`No image returned for ${id}`);
      return { id, aspect, url };
    };

    if (!batch) {
      const one = await render(ids[0]);
      return Response.json(one);
    }

    const settled = await Promise.allSettled(ids.map(render));
    const images = settled.map((s, i) => (s.status === 'fulfilled'
      ? s.value
      : { id: ids[i], error: (s.reason as Error)?.message || 'failed' }));
    return Response.json({ images });
  } catch (error) {
    console.error('app-store-art failed', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}