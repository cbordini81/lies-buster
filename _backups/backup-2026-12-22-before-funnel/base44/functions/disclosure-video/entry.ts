// Records the Accessibility disclosure, so Play has the video it asks for.
//
// Play reviews a non-accessibility-tool app from a recording of the disclosure
// and the consent the person gives before the switch. That recording is of a
// screen, so it can only be made by driving a real browser over the real page —
// which is what this does: it opens the live disclosure at
// liesbuster.com/accessibility-disclosure, holds on it long enough to read,
// taps Agree, and holds on what follows.
//
// It captures frames, not a film: a browser session can only hand back stills,
// so the frames come back as public URLs and are stitched into an MP4 outside
// this function. Nothing here is drawn, invented or staged — every frame is the
// shipped component rendering its own words.
//
// Admin only: each run opens a paid browser session.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.56';
import { Stagehand } from 'npm:@browserbasehq/stagehand@3.7.3';

const PAGE_URL = 'https://liesbuster.com/accessibility-disclosure';
const FPS = 4;
const FRAME_MS = Math.round(1000 / FPS);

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

    // A phone, because this screen is only ever seen on one. 720x1280 is the
    // shape the reviewer will recognise from the app.
    await page.mainSession.send('Emulation.setDeviceMetricsOverride', {
      width: 720, height: 1280, deviceScaleFactor: 1, mobile: true,
    });

    await page.goto(PAGE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });

    // The component is lazy-loaded with the rest of the app, so the words are
    // waited for by name rather than by a timer.
    let ready = false;
    for (let i = 0; i < 20; i++) {
      ready = await page.evaluate(() =>
        /Accessibility/.test(document.body.innerText || '') &&
        /agree/i.test(document.body.innerText || ''));
      if (ready) break;
      await sleep(700);
    }
    if (!ready) throw new Error('The disclosure page never rendered');

    await sleep(1200);

    const frames: string[] = [];
    const grab = async () => {
      const png = await page.screenshot({ type: 'png' });
      frames.push(Buffer.from(png).toString('base64'));
    };

    // 1. The disclosure itself, held so it can be read.
    for (let i = 0; i < 10; i++) {
      await grab();
      await sleep(FRAME_MS);
    }

    // 2. A pointer on the button, so the consent is visibly a person's action
    // rather than a cut. This is the only thing added to the page, and it is a
    // cursor: the words and the button are the component's own.
    const point = await page.evaluate(() => {
      const button = Array.from(document.querySelectorAll('button'))
        .find((el) => /agree/i.test(el.textContent || '')) as HTMLElement | undefined;
      if (!button) return null;
      const r = button.getBoundingClientRect();
      const dot = document.createElement('div');
      dot.id = '__cur';
      Object.assign(dot.style, {
        position: 'fixed', width: '28px', height: '28px', borderRadius: '50%',
        border: '2px solid #ffffff', background: 'rgba(255,255,255,0.28)',
        left: `${r.left + r.width / 2 - 14}px`, top: `${r.top + r.height / 2 - 14}px`,
        zIndex: '2147483647', pointerEvents: 'none',
      });
      document.body.appendChild(dot);
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    if (!point) throw new Error('The agree button was not on the page');

    for (let i = 0; i < 6; i++) {
      await grab();
      await sleep(FRAME_MS);
    }

    // 3. The tap.
    await page.evaluate(() => {
      const button = Array.from(document.querySelectorAll('button'))
        .find((el) => /agree/i.test(el.textContent || '')) as HTMLElement | undefined;
      button?.click();
      // The pointer belongs to the tap, not to what follows it: it is taken off
      // the screen a moment later, so the closing frames show only the app.
      setTimeout(() => document.getElementById('__cur')?.remove(), 450);
    });

    // 4. What follows the consent, held long enough to read.
    for (let i = 0; i < 26; i++) {
      await grab();
      await sleep(FRAME_MS);
    }

    // Uploaded in batches of six: a worker holds six connections, and one await
    // per frame would take longer than the recording did.
    const urls: string[] = new Array(frames.length);
    for (let i = 0; i < frames.length; i += 6) {
      const batch = frames.slice(i, i + 6);
      const done = await Promise.allSettled(batch.map((b64, k) =>
        base44.asServiceRole.integrations.Core.UploadPublicFile({
          file: new File([Buffer.from(b64, 'base64')], `frame-${String(i + k + 1).padStart(3, '0')}.png`, { type: 'image/png' }),
        })));
      done.forEach((result, k) => {
        if (result.status === 'fulfilled') urls[i + k] = result.value.file_url;
      });
    }

    const missing = urls.filter((u) => !u).length;
    if (missing) throw new Error(`${missing} frames failed to upload`);

    return Response.json({
      frames: urls,
      count: urls.length,
      fps: FPS,
      seconds: urls.length / FPS,
      page: PAGE_URL,
    });
  } catch (error) {
    console.error('disclosure-video failed', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  } finally {
    await stagehand?.close().catch(() => {});
    await session.end();
  }
}