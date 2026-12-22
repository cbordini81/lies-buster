// Captures the desktop app at 1920x1080 for the Mac App Preview. Admin only:
// every run opens a paid browser session. Returns public frame URLs for the
// video build plus two private checkpoints so a failed run can be seen.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.56';
import { Stagehand } from 'npm:@browserbasehq/stagehand@3.7.3';

const APP_URL = 'https://realistic-verify-truth-pulse.base44.app/';
const SAMPLE =
  'Hey, sorry I missed your call last night. I was at my sister\u2019s place the whole evening, you can ask her. I honestly don\u2019t remember saying I\u2019d come, but sure, maybe I did. Anyway it\u2019s not a big deal, why are you always like this?';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default async function (req: Request) {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me().catch(() => null);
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

    // The frame size is chosen by the caller: 2880x1800 for Mac screenshots,
    // 1920x1080 for a Mac preview video. It is set before the first paint via CDP.
    const body = await req.json().catch(() => ({}));
    const width = Number(body?.width) > 0 ? Number(body.width) : 1920;
    const height = Number(body?.height) > 0 ? Number(body.height) : 1080;
    const deviceScaleFactor = Number(body?.dsf) > 0 ? Number(body.dsf) : 1;
    await page.mainSession.send('Emulation.setDeviceMetricsOverride', {
      width, height, deviceScaleFactor, mobile: false,
    });

    await page.goto(APP_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(5000);

    // The first-visit card is plain markup that hides itself once this flag is
    // stored, so set it and reload rather than hunting for a non-existent dialog.
    await page.evaluate(() => {
      try { localStorage.setItem('lb_intro_dismissed', '1'); } catch { /* ignore */ }
    });
    await page.reload({ waitUntil: 'domcontentloaded' }).catch(async () => {
      await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    });
    await sleep(4500);

    // Belt and braces: if it is still up, press its own button.
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button')) as HTMLElement[];
      const yep = buttons.find((el) => /^(yep|got it|ok)$/i.test((el.textContent || '').trim()));
      yep?.click();
      return true;
    });
    await sleep(1500);

    const hasBox = await page.evaluate(() => !!document.querySelector('textarea'));
    if (!hasBox) throw new Error('App did not reach the analyse screen');

    const shot = async (name: string) => {
      const buffer = await page.screenshot({ type: 'png' });
      const pub = await base44.asServiceRole.integrations.Core.UploadPublicFile({
        file: new File([buffer], `${name}.png`, { type: 'image/png' }),
      });
      return { name, url: pub.file_url, buffer: Buffer.from(buffer) };
    };

    const frames: { name: string; url: string; buffer: Buffer }[] = [];
    frames.push(await shot('01-analyze'));

    // Type into the message box the way a person would: the value setter plus
    // an input event, so React's own state updates.
    const typed = await page.evaluate((text: string) => {
      const ta = document.querySelector('textarea') as HTMLTextAreaElement | null;
      if (!ta) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set;
      setter?.call(ta, text);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.focus();
      return true;
    }, SAMPLE);
    if (!typed) throw new Error('No message box on the page');
    await sleep(1500);
    frames.push(await shot('02-typed'));

    const clicked = await page.evaluate(() => {
      const all = Array.from(document.querySelectorAll('button'));
      // The nav has an "Analyze" tab too, so only the card's own button counts.
      const candidates = all.filter((el) => {
        const label = (el.textContent || '').trim();
        if (!/^analy[sz]e$/i.test(label)) return false;
        if (el.closest('nav, header, [role="tablist"]')) return false;
        if (el.hasAttribute('aria-selected')) return false;
        return el.offsetParent !== null;
      });
      const target = candidates[candidates.length - 1];
      if (!target) return null;
      target.click();
      return `${target.tagName.toLowerCase()}.${target.className.slice(0, 60)}`;
    });
    if (!clicked) throw new Error('No analyse button found');

    // The verdict is an AI call. It is only on screen once the results block's
    // own text is there, so wait for that rather than any generic word.
    let reached = false;
    for (let i = 0; i < 15; i++) {
      reached = await page.evaluate(() =>
        /linguistic reading|Download report|lettura linguistica|lectura lingüística/i.test(document.body.innerText || ''));
      if (reached) break;
      await sleep(4000);
    }
    const diagnosis = reached ? null : await page.evaluate(() => {
      const alerts = Array.from(document.querySelectorAll('[role="alert"], [role="status"], .text-red-400, .text-red-500'))
        .map((el) => (el.textContent || '').trim())
        .filter(Boolean)
        .slice(0, 4);
      return {
        tail: (document.body.innerText || '').slice(-600),
        alerts,
        buttonLabel: (Array.from(document.querySelectorAll('button')).map((b) => (b.textContent || '').trim()).filter((t) => /analy/i.test(t)))[0] || null,
      };
    });
    if (!reached) {
      const framesOut = frames.map((f) => ({ name: f.name, url: f.url }));
      const priv = await base44.asServiceRole.integrations.Core.UploadPrivateFile({
        file: new File([(await page.screenshot({ type: 'png' }) as Buffer)], 'stuck.png', { type: 'image/png' }),
      });
      return Response.json({ stopped: 'verdict never appeared', diagnosis, frames: framesOut, debug_screenshots: [{ label: 'stuck', file_uri: priv.file_uri }] });
    }
    await sleep(2500);

    // Results sit below the form: put the assessment card at the top of the frame.
    await page.evaluate(() => {
      const nodes = Array.from(document.querySelectorAll('p'));
      const heading = nodes.find((el) => /^(assessment|valutazione|evaluación)$/i.test((el.textContent || '').trim()));
      const anchor = heading || nodes.find((el) => /linguistic reading|Download report/i.test((el.textContent || '').trim()));
      anchor?.scrollIntoView({ block: 'start' });
      window.scrollBy(0, -150);
      return true;
    });
    await sleep(2200);
    frames.push(await shot('03-verdict'));

    // Scroll to the parameter breakdown so the second result frame differs.
    await page.evaluate(() => window.scrollBy(0, 900));
    await sleep(2000);
    frames.push(await shot('04-detail'));

    const debug = [];
    for (const f of [frames[0], frames[2]]) {
      const priv = await base44.asServiceRole.integrations.Core.UploadPrivateFile({
        file: new File([f.buffer], `${f.name}.png`, { type: 'image/png' }),
      });
      debug.push({ label: f.name, file_uri: priv.file_uri });
    }

    return Response.json({
      clicked,
      frames: frames.map((f) => ({ name: f.name, url: f.url })),
      debug_screenshots: debug,
    });
  } catch (error) {
    console.error('mac-preview-capture failed', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  } finally {
    await stagehand?.close().catch(() => {});
    await session.end();
  }
}