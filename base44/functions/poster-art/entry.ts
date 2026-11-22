// Renders the three marketing posters: the generated key art, the real logo and
// the wordmark, set in real display type inside a browser so the lettering is
// crisp and correct. Admin only: every run opens a paid browser session.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.56';
import { Stagehand } from 'npm:@browserbasehq/stagehand@3.7.3';

const LOGO = 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/efa7fb120_logo.png';

const ART = {
  shatter: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/36f079674_generated_image.png',
  dial: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/8f575d8ce_generated_image.png',
  burst: 'https://media.base44.com/images/public/6aafd5c24c489833c29eef62/b1ac8b15e_generated_image.png',
};

const CSS = `
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1600px;height:1600px;overflow:hidden;background:#050506}
.poster{position:relative;width:1600px;height:1600px}
.bg{position:absolute;inset:0;width:1600px;height:1600px;object-fit:cover}
.veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(3,3,4,.96) 0%,rgba(3,3,4,.55) 17%,rgba(3,3,4,0) 36%,rgba(3,3,4,0) 56%,rgba(3,3,4,.58) 78%,rgba(3,3,4,.97) 100%)}
.vignette{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(0,0,0,0) 40%,rgba(0,0,0,.78) 100%)}
.top{position:absolute;top:72px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:15px;text-align:center}
.bottom{position:absolute;bottom:72px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:13px;text-align:center}
.logo{width:104px;height:auto;filter:drop-shadow(0 8px 26px rgba(220,38,38,.55))}
.wordmark{font-family:'Bebas Neue',sans-serif;font-size:118px;line-height:.9;letter-spacing:.14em;margin-right:-.14em;color:#fff;text-shadow:0 6px 40px rgba(0,0,0,.95)}
.rule{width:260px;height:2px;background:linear-gradient(90deg,rgba(212,175,55,0),#d4af37,rgba(212,175,55,0))}
.kicker{font-family:'Archivo',sans-serif;font-weight:600;font-size:17px;letter-spacing:.5em;margin-right:-.5em;color:#d4af37;text-transform:uppercase}
.phrase{font-family:'Bebas Neue',sans-serif;font-size:102px;line-height:.94;letter-spacing:.09em;margin-right:-.09em;color:#fff;text-shadow:0 8px 44px rgba(0,0,0,.95)}
.phrase em{font-style:normal;color:#e11d1d;text-shadow:0 0 42px rgba(225,29,29,.55),0 8px 44px rgba(0,0,0,.9)}
.url{font-family:'Archivo',sans-serif;font-weight:600;font-size:15px;letter-spacing:.55em;margin-right:-.55em;color:rgba(255,255,255,.45);text-transform:uppercase}
`;

const BRAND = `
  <img class="logo" src="${LOGO}" alt="">
  <div class="wordmark">LIES BUSTER</div>
  <div class="rule"></div>
  <div class="kicker">Neurolinguistic deceit analysis</div>`;

const WORD_ONLY = `
  <img class="logo" src="${LOGO}" alt="">
  <div class="wordmark">LIES BUSTER</div>`;

const POSTERS = [
  {
    id: 'read-between-the-lines',
    art: ART.shatter,
    top: BRAND,
    bottom: `<div class="phrase">READ BETWEEN<br><em>THE LINES</em></div>
             <div class="url">liesbuster.com</div>`,
  },
  {
    id: 'every-lie-leaves-a-trace',
    art: ART.dial,
    top: `<div class="phrase">EVERY LIE<br>LEAVES <em>A TRACE</em></div>`,
    bottom: BRAND,
  },
  {
    id: 'expose-who-is-lying',
    art: ART.burst,
    top: WORD_ONLY,
    bottom: `<div class="phrase">EXPOSE WHO IS<br><em>LYING</em> TO YOU</div>
             <div class="url">liesbuster.com</div>`,
  },
];

const doc = (p: { art: string; top: string; bottom: string }) => `<!doctype html>
<html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Archivo:wght@400;600&display=swap" rel="stylesheet">
<style>${CSS}</style></head>
<body><div class="poster">
  <img class="bg" src="${p.art}" alt="">
  <div class="veil"></div>
  <div class="vignette"></div>
  <div class="top">${p.top}</div>
  <div class="bottom">${p.bottom}</div>
</div></body></html>`;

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
    await page.mainSession.send('Emulation.setDeviceMetricsOverride', {
      width: 1600, height: 1600, deviceScaleFactor: 1, mobile: false,
    });

    const out: { id: string; url: string }[] = [];
    for (const p of POSTERS) {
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
        file: new File([buffer], `lies-buster-poster-${p.id}.png`, { type: 'image/png' }),
      });
      out.push({ id: p.id, url: pub.file_url });
    }

    return Response.json({ posters: out });
  } catch (error) {
    console.error('poster-art failed', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  } finally {
    await stagehand?.close().catch(() => {});
    await session.end();
  }
}