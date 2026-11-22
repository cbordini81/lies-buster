// Renders the marketing screens: generated key art, the real logo and the
// wordmark, set in real display type inside a browser so the lettering is crisp.
// Each screen is designed on a small canvas and captured at 2.4x, which gives
// 3840x2160 landscape and 2160x3840 portrait. Admin only: a paid browser session.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.56';
import { Stagehand } from 'npm:@browserbasehq/stagehand@3.7.3';

const LOGO = 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/efa7fb120_logo.png';

const ART = {
  burst: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/b1ac8b15e_generated_image.png',
  shatter: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/36f079674_generated_image.png',
  dial: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/8f575d8ce_generated_image.png',
  hiding: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/2a8a558ad_generated_image.png',
  free: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/092767402_generated_image.png',
};

const CSS = `
*{margin:0;padding:0;box-sizing:border-box}
html,body{overflow:hidden;background:#050506}
.poster{position:relative;width:100%;height:100%}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(3,3,4,.96) 0%,rgba(3,3,4,.55) 16%,rgba(3,3,4,0) 34%,rgba(3,3,4,0) 58%,rgba(3,3,4,.6) 79%,rgba(3,3,4,.97) 100%)}
.vignette{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(0,0,0,0) 38%,rgba(0,0,0,.8) 100%)}
.top,.bottom{position:absolute;left:0;right:0;display:flex;flex-direction:column;align-items:center;text-align:center}
.top{justify-content:flex-start}
.bottom{justify-content:flex-end}
.logo{height:auto;filter:drop-shadow(0 8px 26px rgba(220,38,38,.55))}
.wordmark{font-family:'Bebas Neue',sans-serif;line-height:.9;letter-spacing:.14em;margin-right:-.14em;color:#fff;text-shadow:0 6px 40px rgba(0,0,0,.95)}
.rule{background:linear-gradient(90deg,rgba(212,175,55,0),#d4af37,rgba(212,175,55,0))}
.kicker{font-family:'Archivo',sans-serif;font-weight:600;letter-spacing:.5em;margin-right:-.5em;color:#d4af37;text-transform:uppercase}
.phrase{font-family:'Bebas Neue',sans-serif;line-height:.95;letter-spacing:.09em;margin-right:-.09em;color:#fff;text-shadow:0 8px 44px rgba(0,0,0,.95)}
.phrase em{font-style:normal;color:#e11d1d;text-shadow:0 0 42px rgba(225,29,29,.55),0 8px 44px rgba(0,0,0,.9)}
.phrase em.gold{color:#d4af37;text-shadow:0 0 42px rgba(212,175,55,.6),0 8px 44px rgba(0,0,0,.9)}
.url{font-family:'Archivo',sans-serif;font-weight:600;letter-spacing:.55em;margin-right:-.55em;color:rgba(255,255,255,.45);text-transform:uppercase}

/* landscape design canvas: 1600 x 900 */
.l .top{top:46px;gap:10px}
.l .bottom{bottom:44px;gap:10px}
.l .logo{width:62px}
.l .wordmark{font-size:78px}
.l .rule{width:200px;height:2px}
.l .kicker{font-size:12px}
.l .phrase{font-size:78px}
.l .url{font-size:12px}

/* portrait design canvas: 900 x 1600 */
.p .top{top:62px;gap:12px}
.p .bottom{bottom:60px;gap:12px}
.p .logo{width:84px}
.p .wordmark{font-size:98px}
.p .rule{width:210px;height:2px}
.p .kicker{font-size:13px}
.p .phrase{font-size:88px}
.p .url{font-size:12px}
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

type Poster = { id: string; ratio: 'l' | 'p'; art: string; pos: string; top: string; bottom: string };

const POSTERS: Poster[] = [
  {
    id: '1-expose-who-is-lying',
    ratio: 'l',
    art: ART.burst,
    pos: 'center 45%',
    top: BRAND,
    bottom: `<div class="phrase">EXPOSE WHO IS <em>LYING</em> TO YOU</div>${URL_LINE}`,
  },
  {
    id: '2-read-between-the-lines',
    ratio: 'p',
    art: ART.shatter,
    pos: 'center',
    top: BRAND,
    bottom: `<div class="phrase">READ BETWEEN<br><em>THE LINES</em></div>${URL_LINE}`,
  },
  {
    id: '3-every-lie-leaves-a-trace',
    ratio: 'l',
    art: ART.dial,
    pos: 'center 50%',
    top: `<div class="phrase">EVERY LIE LEAVES A <em>TRACE</em></div>`,
    bottom: BRAND,
  },
  {
    id: '4-someone-is-hiding-something',
    ratio: 'p',
    art: ART.hiding,
    pos: 'center 42%',
    top: WORD_ONLY,
    bottom: `<div class="phrase">SOMEONE IS<br><em>HIDING</em> SOMETHING</div>${URL_LINE}`,
  },
  {
    id: '5-break-free-from-the-lies',
    ratio: 'p',
    art: ART.free,
    pos: 'center',
    top: WORD_ONLY,
    bottom: `<div class="phrase"><em class="gold">BREAK FREE</em><br>FROM THE LIES</div>${URL_LINE}`,
  },
];

const CANVAS = { l: [1600, 900], p: [900, 1600] };
const DSF = 2.4; // 1600 -> 3840 wide, 900 -> 2160 wide

const doc = (p: Poster) => {
  const [w, h] = CANVAS[p.ratio];
  return `<!doctype html>
<html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Archivo:wght@400;600&display=swap" rel="stylesheet">
<style>${CSS}
html,body{width:${w}px;height:${h}px}
</style></head>
<body class="${p.ratio}"><div class="poster">
  <img class="bg" src="${p.art}" style="object-position:${p.pos}" alt="">
  <div class="veil"></div>
  <div class="vignette"></div>
  <div class="top">${p.top}</div>
  <div class="bottom">${p.bottom}</div>
</div></body></html>`;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default async function (req: Request) {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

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

    const out: { id: string; url: string }[] = [];
    for (const p of POSTERS) {
      const [w, h] = CANVAS[p.ratio];
      await page.mainSession.send('Emulation.setDeviceMetricsOverride', {
        width: w, height: h, deviceScaleFactor: DSF, mobile: false,
      });
      await page.goto('data:text/html;charset=utf-8,' + encodeURIComponent(doc(p)), { waitUntil: 'load', timeout: 45000 });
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
      await sleep(1200);
      const buffer = await page.screenshot({ type: 'png' });
      const pub = await base44.asServiceRole.integrations.Core.UploadPublicFile({
        file: new File([buffer], `lies-buster-screen-${p.id}.png`, { type: 'image/png' }),
      });
      out.push({ id: p.id, url: pub.file_url });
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