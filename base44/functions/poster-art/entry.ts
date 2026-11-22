// Renders the marketing screens: generated key art, the real logo and the
// wordmark, set in real display type inside a browser so the lettering is crisp.
// Every design is captured in four shapes — 16:9, 9:16, 1:1 and 4:3 — at 2.4x,
// so the set stays consistent across stores. A colour grade lifts the key art
// (saturation, contrast and a per-design glow) so the backgrounds read vivid.
// Admin only: a paid browser session.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.56';
import { Stagehand } from 'npm:@browserbasehq/stagehand@3.7.3';

const LOGO = 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/efa7fb120_logo.png';

const ART = {
  burst: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/b1ac8b15e_generated_image.png',
  shatter: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/36f079674_generated_image.png',
  dial: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/8f575d8ce_generated_image.png',
  hiding: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/2a8a558ad_generated_image.png',
  free: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/092767402_generated_image.png',
  cracked: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/ddd83a546_generated_image.png',
  threads: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/abda3fdad_generated_image.png',
  dialPhone: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/77b1c7c06_generated_image.png',
  bond: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/7b446184e_generated_image.png',
};

const CSS = `
*{margin:0;padding:0;box-sizing:border-box}
html,body{overflow:hidden;background:#050506}
.poster{position:relative;width:100%;height:100%}
/* The grade: the key art is pushed brighter, more saturated and punchier so it
   stops reading as a grey smoke study and starts reading as a poster. */
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:saturate(1.55) contrast(1.16) brightness(1.08)}
.glow{position:absolute;inset:0;mix-blend-mode:screen}
.grade{position:absolute;inset:0;mix-blend-mode:soft-light;opacity:.9;background:linear-gradient(155deg,#ff2d55 0%,#ff7a18 48%,#ffd76a 100%)}
.veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(3,3,4,.94) 0%,rgba(3,3,4,.5) 15%,rgba(3,3,4,0) 33%,rgba(3,3,4,0) 58%,rgba(3,3,4,.55) 79%,rgba(3,3,4,.96) 100%)}
.vignette{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(0,0,0,0) 40%,rgba(0,0,0,.78) 100%)}
.top,.bottom{position:absolute;left:0;right:0;display:flex;flex-direction:column;align-items:center;text-align:center}
.top{justify-content:flex-start}
.bottom{justify-content:flex-end}
.logo{height:auto;filter:drop-shadow(0 0 34px rgba(255,152,48,.95)) drop-shadow(0 6px 30px rgba(210,30,30,.85)) brightness(1.12) saturate(1.15)}
.wordmark{font-family:'Bebas Neue',sans-serif;line-height:.9;letter-spacing:.14em;margin-right:-.14em;color:#fff;text-shadow:0 6px 40px rgba(0,0,0,.95)}
.rule{background:linear-gradient(90deg,rgba(212,175,55,0),#d4af37,rgba(212,175,55,0))}
.kicker{font-family:'Archivo',sans-serif;font-weight:600;letter-spacing:.5em;margin-right:-.5em;color:#e9c45c;text-transform:uppercase;text-shadow:0 2px 14px rgba(0,0,0,.8)}
.phrase{font-family:'Bebas Neue',sans-serif;line-height:.95;letter-spacing:.09em;margin-right:-.09em;color:#fff;text-shadow:0 8px 44px rgba(0,0,0,.95)}
.phrase em{font-style:normal;color:#ff2b1c;text-shadow:0 0 52px rgba(255,43,28,.75),0 8px 44px rgba(0,0,0,.9)}
.phrase em.gold{color:#f0c34a;text-shadow:0 0 52px rgba(240,195,74,.8),0 8px 44px rgba(0,0,0,.9)}
.url{font-family:'Archivo',sans-serif;font-weight:600;letter-spacing:.55em;margin-right:-.55em;color:rgba(255,255,255,.55);text-transform:uppercase}

/* The loud designs: the key art is pushed to the edge of blown-out, a hot core
   is burnt into the middle, and the lettering carries its own light. */
/* The lockup: no key art, just the mark and the name on a lit field. */
.wash{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,#4d0d07 0%,#1c0405 42%,#050506 100%)}
.frame{position:absolute;inset:54px;border:1px solid rgba(212,175,55,.32);border-radius:4px}
.lockup{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.flare{position:absolute;inset:0;mix-blend-mode:screen;background:radial-gradient(circle at 50% 50%,rgba(255,126,26,.42),rgba(255,40,0,.18) 38%,rgba(0,0,0,0) 62%)}
.hot .bg{filter:saturate(1.85) contrast(1.28) brightness(1.14)}
.hot .grade{opacity:1}
.hot .veil{background:linear-gradient(180deg,rgba(3,3,4,.9) 0%,rgba(3,3,4,.4) 14%,rgba(3,3,4,0) 31%,rgba(3,3,4,0) 61%,rgba(3,3,4,.48) 80%,rgba(3,3,4,.95) 100%)}
.hot .phrase{text-shadow:0 0 70px rgba(255,64,20,.6),0 10px 50px rgba(0,0,0,.95)}
.hot .phrase em{text-shadow:0 0 80px rgba(255,42,18,.95),0 0 26px rgba(255,110,26,.85),0 8px 44px rgba(0,0,0,.9)}
.hot .wordmark{text-shadow:0 0 46px rgba(255,60,20,.55),0 6px 40px rgba(0,0,0,.95)}

/* landscape design canvas: 1600 x 900 */
.l .top{top:34px;gap:12px}
.l .bottom{bottom:40px;gap:12px}
.l .logo{width:124px}
.l .wordmark{font-size:96px}
.l .rule{width:220px;height:2px}
.l .kicker{font-size:14px}
.l .phrase{font-size:82px}
.l .url{font-size:12px}

/* portrait design canvas: 900 x 1600 */
.p .top{top:48px;gap:14px}
.p .bottom{bottom:56px;gap:14px}
.p .logo{width:158px}
.p .wordmark{font-size:118px}
.p .rule{width:230px;height:2px}
.p .kicker{font-size:15px}
.p .phrase{font-size:90px}
.p .url{font-size:12px}

/* ten-sixteenths design canvas: 900 x 1440 — the shape the phone key art is
   painted in, so it drops in with no crop at all */
.x .top{top:44px;gap:12px}
.x .bottom{bottom:48px;gap:12px}
.x .logo{width:150px}
.x .wordmark{font-size:112px}
.x .rule{width:224px;height:2px}
.x .kicker{font-size:14px}
.x .phrase{font-size:88px}
.x .url{font-size:12px}

/* square design canvas: 1200 x 1200 */
.s .top{top:44px;gap:12px}
.s .bottom{bottom:50px;gap:12px}
.s .logo{width:132px}
.s .wordmark{font-size:100px}
.s .rule{width:210px;height:2px}
.s .kicker{font-size:13px}
.s .phrase{font-size:80px}
.s .url{font-size:12px}

/* four-thirds design canvas: 1600 x 1200 */
.t .top{top:40px;gap:12px}
.t .bottom{bottom:46px;gap:12px}
.t .logo{width:126px}
.t .wordmark{font-size:98px}
.t .rule{width:215px;height:2px}
.t .kicker{font-size:13px}
.t .phrase{font-size:86px}
.t .url{font-size:12px}

/* four-thirds lockup: the mark, the name, the line */
.t .lockup{gap:28px}
.t .lockup .logo{width:272px;border-radius:38px;box-shadow:0 0 0 1px rgba(212,175,55,.42),0 0 90px rgba(255,72,24,.5),0 26px 70px rgba(0,0,0,.7)}
.t .lockup .wordmark{font-size:174px;letter-spacing:.15em;margin-right:-.15em}
.t .lockup .rule{width:360px;height:3px}
.t .lockup .kicker{font-size:19px;letter-spacing:.62em;margin-right:-.62em}

/* The polygraph dial, set as a brass medallion floating over the scene: three
   rings of metal, an inner shadow that seats it in the smoke, and a red halo
   borrowed from the phone's own glow. */
.medallion{position:absolute;left:50%;transform:translateX(-50%);border-radius:50%;overflow:hidden;box-shadow:0 0 0 1.5px rgba(212,175,55,.6),0 0 0 10px rgba(10,4,3,.62),0 0 0 11px rgba(212,175,55,.26),0 34px 80px rgba(0,0,0,.9),0 0 130px rgba(255,64,20,.42)}
.medallion .shot{position:absolute;inset:0;background-size:118%;background-position:center;background-repeat:no-repeat;filter:saturate(1.4) contrast(1.14) brightness(1.08)}
.medallion .sheen{position:absolute;inset:0;background:radial-gradient(circle at 50% 16%,rgba(255,226,160,.26),rgba(0,0,0,0) 48%),linear-gradient(180deg,rgba(0,0,0,0) 52%,rgba(0,0,0,.5) 100%)}
.medallion .ring{position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(255,230,170,.4),inset 0 -46px 90px rgba(0,0,0,.6),inset 0 44px 96px rgba(255,96,32,.2)}
.p .medallion{top:404px;width:400px;height:400px}
.x .medallion{top:366px;width:366px;height:366px}
.x .frame{inset:32px;border-color:rgba(212,175,55,.24)}
/* The mark sits as a gold-ringed badge, the same treatment as the lockup. */
.logo-badge{border-radius:20px;box-shadow:0 0 0 1px rgba(212,175,55,.45),0 18px 46px rgba(0,0,0,.65)}
.p .frame{inset:34px;border-color:rgba(212,175,55,.24)}
/* A whisper of film grain, so the flat gradients read as print, not screen. */
.grain{position:absolute;inset:0;mix-blend-mode:overlay;opacity:.13;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/></filter><rect width='180' height='180' filter='url(%23g)'/></svg>");background-size:200px 200px}
`;

const BRAND = `
  <img class="logo" src="${LOGO}" alt="">
  <div class="wordmark">LIES BUSTER</div>
  <div class="rule"></div>
  <div class="kicker">Neurolinguistic deceit analysis</div>`;

const WORD_ONLY = `
  <img class="logo" src="${LOGO}" alt="">
  <div class="wordmark">LIES BUSTER</div>`;

const URL_LINE = `<div class="url">liesbuster.com</div>`;

type Shape = 'l' | 'p' | 'x' | 's' | 't';

type Poster = {
  id: string;
  art: string;
  pos: string;
  glow: string;
  top: string;
  bottom: string;
  hot?: boolean;
  shapes?: Shape[];
  center?: string;
  // Art that sits in front of the scene: the polygraph dial as a brass medallion.
  overlay?: string;
  frame?: boolean;
};

const POSTERS: Poster[] = [
  {
    id: '1-expose-who-is-lying',
    art: ART.burst,
    pos: 'center 45%',
    glow: 'radial-gradient(circle at 50% 47%,rgba(255,72,18,.72),rgba(255,0,92,.3) 40%,rgba(0,0,0,0) 68%)',
    top: BRAND,
    bottom: `<div class="phrase">EXPOSE WHO IS <em>LYING</em> TO YOU</div>${URL_LINE}`,
  },
  {
    id: '2-read-between-the-lines',
    art: ART.shatter,
    pos: 'center',
    glow: 'radial-gradient(circle at 50% 42%,rgba(255,32,64,.66),rgba(255,96,0,.26) 42%,rgba(0,0,0,0) 70%)',
    top: BRAND,
    bottom: `<div class="phrase">READ BETWEEN<br><em>THE LINES</em></div>${URL_LINE}`,
  },
  {
    id: '3-every-lie-leaves-a-trace',
    art: ART.dial,
    pos: 'center 50%',
    glow: 'radial-gradient(circle at 50% 50%,rgba(255,172,40,.66),rgba(255,62,0,.26) 45%,rgba(0,0,0,0) 72%)',
    top: `<div class="phrase">EVERY LIE LEAVES A <em>TRACE</em></div>`,
    bottom: BRAND,
  },
  {
    id: '4-someone-is-hiding-something',
    art: ART.hiding,
    pos: 'center 42%',
    glow: 'radial-gradient(circle at 50% 45%,rgba(236,22,54,.7),rgba(126,0,44,.3) 45%,rgba(0,0,0,0) 72%)',
    top: WORD_ONLY,
    bottom: `<div class="phrase">SOMEONE IS<br><em>HIDING</em> SOMETHING</div>${URL_LINE}`,
  },
  {
    id: '5-break-free-from-the-lies',
    art: ART.free,
    pos: 'center',
    glow: 'radial-gradient(circle at 50% 48%,rgba(255,192,72,.7),rgba(255,92,20,.3) 45%,rgba(0,0,0,0) 74%)',
    top: WORD_ONLY,
    bottom: `<div class="phrase"><em class="gold">BREAK FREE</em><br>FROM THE LIES</div>${URL_LINE}`,
  },
  {
    id: '6-lies-crack-more-than-glass',
    art: ART.cracked,
    pos: 'center 52%',
    glow: 'radial-gradient(circle at 50% 52%,rgba(255,86,16,.85),rgba(255,0,40,.38) 42%,rgba(0,0,0,0) 70%)',
    top: BRAND,
    bottom: `<div class="phrase">LIES CRACK MORE THAN <em>GLASS</em></div>${URL_LINE}`,
    hot: true,
    shapes: ['l'],
  },
  {
    id: '7-we-see-the-patterns',
    art: ART.threads,
    pos: 'center',
    glow: 'radial-gradient(circle at 50% 46%,rgba(255,40,60,.8),rgba(255,110,0,.34) 44%,rgba(0,0,0,0) 72%)',
    top: BRAND,
    bottom: `<div class="phrase">WE SEE THE <em>PATTERNS</em><br>BETWEEN THE WORDS</div>${URL_LINE}`,
    hot: true,
    shapes: ['p'],
  },
  {
    id: '8-dial-and-phone',
    art: ART.dialPhone,
    pos: 'center 48%',
    glow: 'radial-gradient(circle at 50% 48%,rgba(255,60,20,.8),rgba(255,140,20,.3) 44%,rgba(0,0,0,0) 72%)',
    top: WORD_ONLY,
    bottom: `<div class="phrase">ONE MESSAGE. ONE <em>VERDICT</em>.</div>${URL_LINE}`,
    hot: true,
    shapes: ['l'],
  },
  {
    id: '9-the-thread-never-lies',
    art: ART.bond,
    pos: 'center 45%',
    glow: 'radial-gradient(circle at 50% 47%,rgba(255,46,26,.85),rgba(255,150,40,.32) 44%,rgba(0,0,0,0) 74%)',
    top: WORD_ONLY,
    bottom: `<div class="phrase">THE THREAD NEVER <em>LIES</em></div>${URL_LINE}`,
    hot: true,
    shapes: ['p'],
  },
  {
    id: '11-dial-and-broken-phone',
    art: ART.cracked,
    pos: 'center',
    glow: 'radial-gradient(circle at 50% 52%,rgba(255,64,18,.62),rgba(255,0,60,.22) 44%,rgba(0,0,0,0) 74%)',
    top: `<img class="logo logo-badge" src="${LOGO}" alt="">
      <div class="wordmark">LIES BUSTER</div>
      <div class="rule"></div>
      <div class="kicker">Neurolinguistic deceit analysis</div>`,
    bottom: `<div class="phrase">THE PHONE BREAKS.<br>THE <em>TRUTH</em> DOESN'T.</div><div class="rule"></div>${URL_LINE}`,
    overlay: `<div class="medallion"><div class="shot" style="background-image:url(${ART.dial})"></div><div class="sheen"></div><div class="ring"></div></div>`,
    frame: true,
    hot: true,
    shapes: ['x'],
  },
  {
    id: '10-logo-lockup',
    art: '',
    pos: 'center',
    glow: 'radial-gradient(circle at 50% 44%,rgba(255,64,26,.52),rgba(130,0,32,.24) 46%,rgba(0,0,0,0) 72%)',
    top: '',
    bottom: '',
    center: `<img class="logo" src="${LOGO}" alt="">
      <div class="wordmark">LIES BUSTER</div>
      <div class="rule"></div>
      <div class="kicker">Neurolinguistic deceit analysis</div>`,
    hot: true,
    shapes: ['t'],
  },
];

const CANVAS: Record<Shape, [number, number]> = {
  l: [1600, 900],
  p: [900, 1600],
  x: [900, 1440],
  s: [1200, 1200],
  t: [1600, 1200],
};

const LABEL: Record<Shape, string> = { l: '16x9', p: '9x16', x: '10x16', s: 'square', t: '4x3' };

const DSF = 2.4;

const doc = (p: Poster, shape: Shape) => {
  const [w, h] = CANVAS[shape];
  return `<!doctype html>
<html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Archivo:wght@400;600&display=swap" rel="stylesheet">
<style>${CSS}
html,body{width:${w}px;height:${h}px}
</style></head>
<body class="${shape}${p.hot ? ' hot' : ''}"><div class="poster">
  ${p.art ? `<img class="bg" src="${p.art}" style="object-position:${p.pos}" alt="">` : '<div class="wash"></div>'}
  <div class="glow" style="background:${p.glow}"></div>
  <div class="grade"></div>
  ${p.hot ? '<div class="flare"></div>' : ''}
  <div class="vignette"></div>
  <div class="grain"></div>
  ${p.center
    ? `<div class="frame"></div><div class="lockup">${p.center}</div>`
    : `<div class="veil"></div>${p.frame ? '<div class="frame"></div>' : ''}${p.overlay || ''}<div class="top">${p.top}</div><div class="bottom">${p.bottom}</div>`}
</div></body></html>`;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default async function (req: Request) {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

  // A browser session is expensive, so the caller can ask for one group of
  // shapes at a time: { shapes: ['s','t'] } or { shapes: ['l','p'] }.
  const body = await req.json().catch(() => ({} as any));
  const requested: Shape[] = Array.isArray(body?.shapes) && body.shapes.length
    ? body.shapes.filter((s: string) => s in CANVAS)
    : ['l', 'p', 's', 't'];
  const shapes = requested.length ? requested : (['l', 'p', 's', 't'] as Shape[]);
  // Or just the named designs: { ids: ['8-dial-and-phone'] }.
  const ids: string[] | null = Array.isArray(body?.ids) && body.ids.length ? body.ids : null;
  // The caller can raise the pixel density for a hero asset: { dsf: 3.2 }.
  const dsf = Math.min(4, Math.max(1, Number(body?.dsf) || DSF));

  const session = await base44.asServiceRole.browser.getSession();
  let stagehand: Stagehand | undefined;
  try {
    const { baseURL, token, headers } = base44.asServiceRole.aiGateway.connection();
    stagehand = new Stagehand({
      env: 'LOCAL',
      localBrowserLaunchOptions: { cdpUrl: session.connectionUrl },
      model: { modelName: 'openai/gpt_6_luna', apiKey: token, baseURL, headers, openaiEndpointFormat: 'chat' },
      disablePino: true,
    });
    await stagehand.init();

    const page: any = stagehand.context.pages()[0];

    const out: { id: string; shape: string; width: number; height: number; url: string }[] = [];
    for (const shape of shapes) {
      const [w, h] = CANVAS[shape];
      await page.mainSession.send('Emulation.setDeviceMetricsOverride', {
        width: w, height: h, deviceScaleFactor: dsf, mobile: false,
      });
      for (const p of POSTERS) {
        if (ids && !ids.includes(p.id)) continue;
        if (p.shapes && !p.shapes.includes(shape)) continue;
        await page.goto('data:text/html;charset=utf-8,' + encodeURIComponent(doc(p, shape)), { waitUntil: 'load', timeout: 45000 });
        // Fonts and the key art both have to be in before the frame is taken.
        await page.evaluate(async () => {
          const fonts = (document as any).fonts;
          if (fonts?.ready) await fonts.ready;
          await Promise.all(
            Array.from(document.images).map((img) =>
              img.complete && img.naturalWidth > 0
                ? Promise.resolve(true)
                : new Promise((res) => { img.onload = () => res(true); img.onerror = () => res(true); })
            )
          );
          return true;
        });
        await sleep(900);
        const buffer = await page.screenshot({ type: 'png' });
        const name = `lies-buster-${p.id}-${LABEL[shape]}-${Math.round(w * dsf)}x${Math.round(h * dsf)}.png`;
        const pub = await base44.asServiceRole.integrations.Core.UploadPublicFile({
          file: new File([buffer], name, { type: 'image/png' }),
        });
        out.push({ id: p.id, shape: LABEL[shape], width: Math.round(w * dsf), height: Math.round(h * dsf), url: pub.file_url });
      }
    }

    return Response.json({ screens: out });
  } catch (error) {
    console.error('poster-art failed', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  } finally {
    await stagehand?.close().catch(() => {});
    await session.end();
  }
}