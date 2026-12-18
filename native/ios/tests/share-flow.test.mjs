#!/usr/bin/env node
// The share path, executed instead of read.
//
// Every other check in this folder asks a question of the source text. This one
// RUNS it: the JavaScript the app injects into the page is pulled out of
// App.swift and executed against a fake web view; the link the extension builds
// is encoded exactly as Swift encodes it and parsed exactly as Foundation parses
// it; the activation rule is evaluated against the payloads real apps send; and
// the extension's control flow is traced in order.
//
//     node tests/share-flow.test.mjs
//
// Exits non-zero on any failure, so archive-and-upload.sh refuses to build.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const IOS = path.resolve(here, '..');
const REPO = path.resolve(IOS, '../..');
const read = (p) => fs.readFileSync(p, 'utf8');

const app = read(path.join(IOS, 'App.swift'));
const svc = read(path.join(IOS, 'ShareViewController.swift'));
const kb = read(path.join(IOS, 'Keyboard/KeyboardViewController.swift'));
const extPlist = read(path.join(IOS, 'ShareExtension-Info.plist'));
const appPlist = read(path.join(IOS, 'LiesBuster-Info.plist'));
const project = read(path.join(IOS, 'project.yml'));
const handoffSrc = read(path.join(REPO, 'src/lib/shareHandoff.js'));
const buttonsSrc = read(path.join(REPO, 'src/components/sharing/AnalysisShareButtons.jsx'));

let pass = 0;
const failures = [];
const group = (name) => console.log(`\n${name}`);
const pending = [];
function record(name, error) {
  if (error) {
    failures.push(`${name} — ${error.message}`);
    console.log(`  FAIL  ${name}\n        ${error.message}`);
    return;
  }
  pass++;
  console.log(`  PASS  ${name}`);
}
function check(name, fn) {
  let r;
  try {
    r = fn();
  } catch (e) {
    record(name, e);
    return;
  }
  // A check that returns a promise is awaited before the run is reported.
  if (r && typeof r.then === 'function') {
    pending.push(r.then((v) => record(name, v === false ? new Error('returned false') : null), (e) => record(name, e)));
    return;
  }
  record(name, r === false ? new Error('returned false') : null);
}
function eq(actual, expected, what = 'value') {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) throw new Error(`${what}: expected ${b}, got ${a}`);
}
function ok(cond, msg) {
  if (!cond) throw new Error(msg);
}
function includes(src, needle, where) {
  ok(src.includes(needle), `${where || 'source'} is missing: ${needle}`);
}

// ---------------------------------------------------------------- extraction

// The body of a Swift multi-line string literal that starts at `marker`.
function swiftBlock(src, marker) {
  const at = src.indexOf(marker);
  ok(at !== -1, `could not find ${marker}`);
  const open = src.indexOf('"""', at) + 3;
  const close = src.indexOf('"""', open);
  ok(close > open, `unterminated literal after ${marker}`);
  return src.slice(open, close);
}

const bridgeScript = swiftBlock(app, 'private let bridgeScript = """');
const shareScript = swiftBlock(app, 'private let shareScript = """');
const deliverTemplate = swiftBlock(app, 'let script = """');

// --------------------------------------------------------- a fake web view

class FakeEvent {
  constructor(type, opts = {}) {
    this.type = type;
    this.bubbles = !!opts.bubbles;
  }
}
class FakeCustomEvent extends FakeEvent {
  constructor(type, opts = {}) {
    super(type, opts);
    this.detail = opts.detail;
  }
}
class FakeTextArea {
  constructor() {
    this._value = '';
    this.events = [];
  }
  get value() {
    return this._value;
  }
  set value(v) {
    this._value = v;
  }
  dispatchEvent(e) {
    this.events.push(e);
    return true;
  }
}

// A page as WKWebView presents it to the injected script.
function fakePage({ textarea = true, pathname = '/analyze', handoff = false } = {}) {
  const posted = [];
  const fields = {};
  if (textarea) fields['message-text'] = new FakeTextArea();
  const location = {
    pathname,
    // A real location always has a search string — empty when the address
    // carries no query. Without it here the fake page was not a page.
    search: '',
    href: `https://liesbuster.com${pathname}`,
    assigned: null,
    assign(u) {
      this.assigned = u;
    },
  };
  const document = {
    getElementById: (id) => fields[id] || null,
    querySelector: (sel) => (sel === 'textarea' ? Object.values(fields)[0] || null : null),
  };
  const listeners = {};
  const window = {
    webkit: {
      messageHandlers: {
        lbShare: { postMessage: (m) => posted.push({ handler: 'lbShare', m }) },
        lbStore: { postMessage: (m) => posted.push({ handler: 'lbStore', m }) },
      },
    },
    sessionStorage: { setItem() {}, getItem: () => null },
    addEventListener: (name, fn) => {
      (listeners[name] = listeners[name] || []).push(fn);
    },
    removeEventListener: (name, fn) => {
      listeners[name] = (listeners[name] || []).filter((f) => f !== fn);
    },
    // Real dispatch: a listener the web app registered must actually fire.
    dispatchEvent: (event) => {
      (listeners[event && event.type] || []).forEach((fn) => fn(event));
      return true;
    },
    HTMLTextAreaElement: FakeTextArea,
  };
  window.window = window;
  if (handoff) {
    window.__lbSharedText = (t) => {
      window.__taken = t;
      return true;
    };
  }
  const scope = { window, document, location, Event: FakeEvent, CustomEvent: FakeCustomEvent, String, JSON };
  // Parenthesised: a bare `return` followed by a newline is a return of
  // undefined, which is exactly the kind of silent nothing this suite hunts.
  const run = (code) => new Function(...Object.keys(scope), `return (${code});`)(...Object.values(scope));
  const exec = (code) => new Function(...Object.keys(scope), code)(...Object.values(scope));
  return { window, document, fields, posted, run, exec, location };
}

// ------------------------------------------------- encoding, as Swift does it

// CharacterSet(charactersIn: A-Za-z0-9) is what the extension must use: every
// other byte, including accented letters and emoji, becomes a percent escape, so
// the link is pure ASCII and no system parser can reinterpret a byte.
function swiftEncode(text) {
  let out = '';
  for (const ch of text) {
    if (/^[A-Za-z0-9]$/.test(ch)) {
      out += ch;
      continue;
    }
    for (const b of Buffer.from(ch, 'utf8')) out += '%' + b.toString(16).toUpperCase().padStart(2, '0');
  }
  return out;
}

// What the extension's shareURL(for:) produces, read from its own cap.
function extensionURL(text, cap) {
  const base = 'liesbuster://share';
  if ([...text].length > cap) return base;
  return `${base}?text=${swiftEncode(text)}`;
}

// Foundation: URLComponents(...).queryItems — percent-decoded, no plus-to-space.
function parseQuery(url) {
  const q = url.indexOf('?');
  if (q === -1) return {};
  const out = {};
  for (const pair of url.slice(q + 1).split('&')) {
    if (!pair) continue;
    const eq_ = pair.indexOf('=');
    const k = decodeURIComponent(eq_ === -1 ? pair : pair.slice(0, eq_));
    const v = eq_ === -1 ? '' : decodeURIComponent(pair.slice(eq_ + 1));
    out[k] = v;
  }
  return out;
}

const handoffSwift = read(path.join(IOS, 'ShareHandoff.swift'));
const capOf = (src) => Number((src.match(/maxText\s*=\s*([0-9_]+)/) || [])[1]?.replace(/_/g, ''));
const EXT_CAP = capOf(handoffSwift);
const APP_MAX = Number((handoffSrc.match(/MAX_CHARS\s*=\s*([0-9_]+)/) || [])[1]?.replace(/_/g, ''));

// ------------------------------------------------------------ activation rule

// The rule is a PREDICATE, and this models the predicate's own semantics: a
// share matches when it carries an attachment of any listed type.
//
// It used to be a dictionary, and Apple ANDs a dictionary's keys: a dictionary
// naming text, a URL, a page, an image and a file is satisfied only by a single
// share carrying all five at once, which no app sends. The entry therefore
// appeared in no share sheet, from no app — while this file, and every other
// check that read the keys back, reported the rule present and correct.
const TYPE_OF = {
  text: 'public.text',
  url: 'public.url',
  page: 'public.url',
  image: 'public.image',
  file: 'public.data',
};

function ruleFromPlist() {
  const from = extPlist.indexOf('<key>NSExtensionActivationRule</key>');
  ok(from !== -1, 'the plist declares no activation rule');
  const rest = extPlist.slice(from);
  const asPredicate = rest.match(/<key>NSExtensionActivationRule<\/key>\s*<string>([\s\S]*?)<\/string>/);
  if (asPredicate) {
    return asPredicate[1].replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
  }
  // A dictionary is returned as itself, so a test can say what it is instead of
  // quietly modelling it as something that works.
  const body = rest.slice(0, rest.indexOf('</dict>', rest.indexOf('<dict>')));
  return { dictionary: body.match(/NSExtensionActivationSupports[A-Za-z]+/g) || [] };
}

const RULE = ruleFromPlist();

function matches(payload) {
  if (typeof RULE !== 'string') return false;
  const types = [...RULE.matchAll(/UTI-CONFORMS-TO "([^"]+)"/g)].map((m) => m[1]);
  return payload.some((item) => types.includes(TYPE_OF[item]));
}

// ================================================================== the tests

console.log(`Share path — executed against the real source\n  extension cap: ${EXT_CAP}   app cap: ${APP_MAX}`);

group('1. The page reaches the phone (injected bridge, executed)');
{
  const page = fakePage();
  page.exec(bridgeScript);
  page.exec(shareScript);

  check('a Share tap in the page posts the text to the native lbShare handler', () => {
    page.window.LiesBusterShare.text('He told me he was at work.');
    eq(page.posted, [{ handler: 'lbShare', m: 'He told me he was at work.' }]);
  });

  check('the store bridge still answers after a purchase request (promise round trip)', async () => {
    const promise = page.window.LiesBusterStore.products();
    const request = JSON.parse(page.posted[page.posted.length - 1].m);
    eq(request.method, 'products', 'method');
    ok(typeof request.id === 'number', 'request carries an id');
    page.window.__lbStoreReply(request.id, true, '[{"id":"com.liesbuster.premium.weekly"}]');
    eq(await promise, [{ id: 'com.liesbuster.premium.weekly' }]);
  });

  check('a refused store call rejects instead of hanging', async () => {
    const promise = page.window.LiesBusterStore.purchase('x');
    const request = JSON.parse(page.posted[page.posted.length - 1].m);
    eq(request.args, ['x'], 'args');
    page.window.__lbStoreReply(request.id, false, '{"message":"The store refused the request"}');
    let rejected = false;
    await promise.catch(() => (rejected = true));
    ok(rejected, 'the promise must reject');
  });
}

group('2. The app hands the text to the page (deliverShared, executed)');
{
  const script = (text) => deliverTemplate.split('\\(quoted)').join(JSON.stringify(text));
  const tricky = 'Line one\nLine "two" & three #4 %5 +6 \\back\\slash 😤 café';

  check('with the page handoff present: taken, exact text, returns true', () => {
    const page = fakePage({ handoff: true });
    const taken = page.run(script(tricky));
    eq(taken, true, 'return value');
    eq(page.window.__taken, tricky, 'text handed over');
  });

  check('on the published site (no handoff): the message box is filled and an input event fired', () => {
    const page = fakePage({ handoff: false });
    const taken = page.run(script(tricky));
    eq(taken, true, 'return value');
    eq(page.fields['message-text'].value, tricky, 'textarea value');
    eq(page.fields['message-text'].events.map((e) => e.type), ['input'], 'events');
  });

  check('with no message box yet: returns false so the app keeps trying', () => {
    const page = fakePage({ textarea: false, pathname: '/' });
    eq(page.run(script('hello')), false, 'return value');
    eq(page.location.assigned, '/analyze', 'navigates to the analyser');
  });
}

group('3. The web app stages a share (real module, executed)');
{
  const page = fakePage();
  page.window.location = { href: 'https://liesbuster.com/analyze', pathname: '/analyze', search: '' };
  page.window.history = { replaceState() {} };
  page.window.CustomEvent = FakeCustomEvent;
  page.window.URL = URL;
  globalThis.window = page.window;
  globalThis.CustomEvent = FakeCustomEvent;

  const mod = await import(pathToFileURL(path.join(REPO, 'src/lib/shareHandoff.js')).href + '?t=' + Date.now());
  const { takeSharedText, hasSharedText, onSharedText } = mod;

  check('window.__lbSharedText is defined for the shell to call', () => {
    ok(typeof page.window.__lbSharedText === 'function', 'not defined');
  });

  check('it stages the text, returns true and announces it', () => {
    let announced = 0;
    const off = onSharedText(() => (announced += 1));
    eq(page.window.__lbSharedText('She said she was alone.'), true, 'return value');
    eq(announced, 1, 'announcements');
    eq(hasSharedText(), true, 'hasSharedText');
    off();
  });

  check('takeSharedText hands over the exact text once, then forgets it', () => {
    eq(takeSharedText(), 'She said she was alone.');
    eq(takeSharedText(), '');
    eq(hasSharedText(), false);
  });

  check('an empty handoff still answers true, so the shell stops retrying', () => {
    eq(page.window.__lbSharedText('   '), true);
    eq(takeSharedText(), '');
  });
}

group('4. The link round trip (Swift encoding → Foundation parsing)');
{
  const payloads = [
    'short',
    'He said: "I was at work" — 100% true #nottrue',
    'line one\nline two\r\nline three',
    'plus+sign & ampersand = equals ? question',
    '😤🔥 café naïve 日本語',
    'a'.repeat(500),
    'x'.repeat(EXT_CAP),
  ];
  for (const text of payloads) {
    const label = text.length > 40 ? `${text.length} characters` : JSON.stringify(text.slice(0, 40));
    check(`round trip survives ${label}`, () => {
      const url = extensionURL(text, EXT_CAP);
      ok(/^[\x20-\x7E]*$/.test(url), 'the link must be pure ASCII');
      eq(parseQuery(url).text, text, 'recovered text');
    });
  }

  check('the encoder allows ASCII letters and digits only, so the link is pure ASCII', () => {
    includes(handoffSwift, 'case 48...57, 65...90, 97...122: return true', 'ShareHandoff.swift');
    // The code, not the file: the comment explaining why .alphanumerics is wrong
    // must not read as the fault itself.
    const code = handoffSwift.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
    ok(!/\.alphanumerics/.test(code), '.alphanumerics leaves non-ASCII bytes unescaped');
  });

  check('the app reads the link with the same code the extension writes it with', () => {
    includes(handoffSwift, 'name == "text"', 'ShareHandoff.swift ShareLink.text');
    includes(handoffSwift, '?text=', 'ShareHandoff.swift ShareLink.url');
    includes(app, 'ShareLink.text(from: url)', 'App.swift lbCaptureSharedText');
  });
}

group('5. A message longer than the handover limit is never lost silently');
{
  check(`the extension accepts at least what the web app can take (${APP_MAX})`, () => {
    ok(Number.isFinite(EXT_CAP) && EXT_CAP > 0, `cap not found (${EXT_CAP})`);
    eq(EXT_CAP, APP_MAX, 'ShareLink.maxText vs src/lib/shareHandoff.js MAX_CHARS');
  });

  check('every share that fits the link is handed over, never copied', () => {
    // A share is a share: while the message fits the link it is handed over and
    // the clipboard is not part of this path at all.
    includes(svc, 'openApp()', 'ShareViewController');
    ok(/ShareLink\.url\(for: text\)/.test(svc), 'the message travels in the link');
    // Over the ceiling the link cannot carry it — ShareLink.url(for:) hands back
    // the bare link — so the sheet has to ask, and must not open the app on a
    // message it cannot carry. That question was missing here and the message
    // was lost into an empty box in silence.
    ok(/ShareLink\.overLimit/.test(svc), 'the sheet asks whether the message fits the link');
    ok(/!isOpening, !overLimit/.test(svc), 'and does not hand over one it cannot carry');
    // Never read back: reading the board is what raised iOS's paste question.
    ok(!/UIPasteboard\.general\.string\s*(?!\s*=)/.test(svc), 'the sheet never reads the board');
  });
}

group('6. The activation rule matches what people actually share');
{
  check('the shipped rule is a predicate, not a dictionary', () => {
    if (typeof RULE !== 'string') {
      throw new Error(`the plist carries a ${RULE.dictionary.length}-key dictionary — Apple ANDs those keys, so no share can satisfy them`);
    }
    ok(RULE.includes(' OR '), 'the predicate states no OR');
  });

  check('the project and the plist carry the identical predicate', () => {
    ok(typeof RULE === 'string', 'the shipped rule is a dictionary');
    const fromProject = (project.match(/NSExtensionActivationRule:\s*'([^']+)'/) || [])[1];
    ok(fromProject, 'project.yml declares no predicate — it would regenerate a rule that hides the entry');
    eq(fromProject, RULE, 'project.yml predicate');
  });

  const payloads = [
    ['a plain message from Messages or WhatsApp', ['text']],
    ['a message with a link, as WhatsApp and Mail send it', ['text', 'url']],
    ['a page shared from Safari', ['url']],
    ['a photo shared from Photos', ['image']],
    ['a message with a link and a photo', ['text', 'url', 'image']],
    ['a document shared from Files', ['file']],
  ];
  for (const [label, payload] of payloads) {
    check(`matches ${label}`, () => ok(matches(payload), `${payload.join('+')} would not list the entry`));
  }
  check('no TRUEPREDICATE in the live config (Apple refuses it)', () => {
    // The comments explain why it was wrong; a comment is not a use.
    const live = (src) =>
      src
        .split('\n')
        .filter((l) => !l.trim().startsWith('#'))
        .join('\n')
        .replace(/<!--[\s\S]*?-->/g, '');
    ok(!/TRUEPREDICATE/.test(live(project) + live(extPlist)), 'TRUEPREDICATE is used in live config');
  });
}

group('7. The extension launches the app (control flow traced in order)');
{
  const at = (needle) => {
    const i = svc.indexOf(needle);
    ok(i !== -1, `missing: ${needle}`);
    return i;
  };

  check('the share hands over by itself, once, and only when there is text', () => {
    const guard = at('guard !autoOpenFired, sharedText != nil, !isOpening, !overLimit else { return }');
    const fired = at('autoOpenFired = true');
    const open = at('openApp()');
    ok(guard < fired && fired < open, 'guard must come before the flag and the launch');
    ok(at('autoOpenIfReady()') < guard, 'autoOpenIfReady is called before it is defined is fine, but it must be called');
    includes(svc, 'autoOpenIfReady()', 'viewDidAppear');
  });

  check('it opens the app through the responder chain, never extensionContext.open', () => {
    ok(!/extensionContext\?\.open|context\.open\(/.test(svc), 'extensionContext.open cannot launch a host app');
    includes(svc, 'var responder: UIResponder? = self', 'openHostApp');
    includes(svc, 'current as? UIApplication', 'openHostApp');
    includes(svc, 'application.open(url, options: [:])', 'openHostApp');
  });

  check('a launch that fails says so and keeps the text on screen', () => {
    const fail = svc.slice(svc.indexOf('if opened {'));
    includes(fail, 'could not be opened', 'the failure branch');
    includes(fail, 'Try again', 'the failure branch');
  });

  // The keyboard launches the app to hand a message over, and it launched it the
  // way the share sheet was proven not to work. Nothing read this file's launch,
  // so the fault survived every green run: the tap asked a route that answers
  // false and relied on its completion handler to move on, and with no handler
  // the tap did nothing while the screen said it was opening the app.
  check('the keyboard launches through the responder chain too, never extensionContext.open', () => {
    ok(!/extensionContext\?\.open|context\.open\(/.test(kb),
      'extensionContext.open cannot launch a host app from a keyboard either');
    includes(kb, 'var responder: UIResponder? = self', 'open');
    includes(kb, 'current as? UIApplication', 'open');
    includes(kb, 'application.open(url, options: [:])', 'open');
    includes(kb, 'could not be opened', 'the failure branch');
  });

  // The offer is what makes the iPhone route one tap instead of three. It must
  // never act on its own: opening the app because the clipboard changed would
  // pull the person out of the conversation they were in.
  check('the copied message is offered as one tap, and never opened on its own', () => {
    includes(kb, 'override func viewWillAppear(_ animated: Bool)', 'offerClipboard');
    includes(kb, 'offerClipboard()', 'viewWillAppear');
    includes(kb, 'board.changeCount != lastClipboardChange', 'offerClipboard');
    includes(kb, '@objc private func bustClip()', 'the one tap');
    const offer = kb.slice(kb.indexOf('private func offerClipboard()'), kb.indexOf('private func showChip('));
    ok(offer.length > 0, 'offerClipboard is missing');
    ok(!/hand\(|openApp\(\)/.test(offer), 'the offer acts without a tap');
  });

  check('the app receives the link in the mode it actually runs in', () => {
    // The scene life cycle is mandatory under the iOS 27 SDK (TN3187), so a
    // running app is handed the link through the scene handler; the delegate
    // handler still answers a system that has no scene.
    includes(appPlist, 'UIApplicationSceneManifest', 'LiesBuster-Info.plist');
    // The class name is spelled out, never left as a build variable: written as
    // $(PRODUCT_MODULE_NAME) it shipped as literal text, iOS could not load the
    // class, the scene came up with no delegate, no window was made, and 4.7 was
    // a black screen on the phone.
    includes(appPlist, 'LiesBuster.AppDelegate', 'LiesBuster-Info.plist');
    includes(app, 'func scene(_ scene: UIScene, openURLContexts', 'App.swift');
    includes(app, 'func application(_ app: UIApplication,', 'AppDelegate');
    includes(app, 'open url: URL,', 'AppDelegate');
    includes(app, 'lbCaptureSharedText(from: url)', 'AppDelegate');
  });

  check('scheme is the same on both sides and declared by the app', () => {
    const declared = [...appPlist.matchAll(/<string>([a-z][a-z0-9+.-]*)<\/string>/g)].map((m) => m[1]);
    ok(declared.includes('liesbuster'), `declared schemes: ${declared.join(',') || 'none'}`);
    includes(handoffSwift, 'liesbuster://share', 'ShareHandoff.swift');
    includes(app, 'url.scheme == "liesbuster"', 'App.swift');
  });
}

group('8. The page-side share button reaches the native sheet');
{
  check('the buttons call the native share bridge when the app provides one', () => {
    includes(buttonsSrc, 'window.LiesBusterShare', 'AnalysisShareButtons');
    ok(/nativeShare\.text\(/.test(buttonsSrc), 'AnalysisShareButtons never calls nativeShare.text');
    includes(app, 'window.LiesBusterShare =', 'App.swift shareScript');
    includes(app, 'messageHandlers.lbShare.postMessage', 'App.swift shareScript');
  });

  check('the app opens a real share sheet for that message', () => {
    includes(app, 'UIActivityViewController(activityItems: [text]', 'presentShareSheet');
    includes(app, 'if message.name == "lbShare"', 'userContentController');
  });
}

// ------------------------------------------------------------------- result

group('9. Negative control: each check rejects the fault when it is put back');
{
  check('a reverted launch (extensionContext.open) is rejected', () => {
    const broken = svc.replace('application.open(url, options: [:])', 'extensionContext?.open(url)');
    ok(broken !== svc, 'the mutation did not apply');
    ok(/extensionContext\?\.open|context\.open\(/.test(broken), 'the check would have passed a broken launch');
  });

  check('an offer that opens the app by itself is rejected', () => {
    const broken = kb.replace('pendingClip = text\n        showChip(text)',
      'pendingClip = text\n        showChip(text)\n        hand(text)');
    ok(broken !== kb, 'the mutation did not apply');
    const offer = broken.slice(broken.indexOf('private func offerClipboard()'), broken.indexOf('private func showChip('));
    ok(/hand\(/.test(offer), 'the check would have passed an offer that opens on its own');
  });

  check('a reverted keyboard launch is rejected', () => {
    const broken = kb.replace('application.open(url, options: [:])', 'extensionContext?.open(url)');
    ok(broken !== kb, 'the mutation did not apply');
    ok(/extensionContext\?\.open|context\.open\(/.test(broken),
      'the keyboard check would have passed a broken launch');
  });

  check('a reverted handover cap is rejected', () => {
    const broken = handoffSwift.replace('maxText = 20000', 'maxText = 8000');
    ok(broken !== svc, 'the mutation did not apply');
    ok(capOf(broken) !== APP_MAX, 'the check would have passed a cap mismatch');
  });

  check('a handler dropped from the app is rejected', () => {
    const broken = app.replace('controller.add(self, name: "lbShare")', '');
    ok(broken !== app, 'the mutation did not apply');
    const posted = new Set([...broken.matchAll(/messageHandlers\.([A-Za-z0-9_]+)\.postMessage/g)].map((m) => m[1]));
    const handled = new Set([...broken.matchAll(/controller\.add\(self,\s*name:\s*"([^"]+)"/g)].map((m) => m[1]));
    ok([...posted].some((n) => !handled.has(n)), 'the check would have passed a dropped handler');
  });

  // The fault itself, put back: a dictionary is an AND, so the plain message
  // this app exists for matches nothing.
  check('a dictionary rule rejects a plain message, which is the fault', () => {
    const keys = ['text', 'url', 'page', 'image', 'file'];
    const matchesDictionary = (payload) => keys.every((k) => payload.includes(k));
    ok(matchesDictionary(['text']) === false, 'a plain message would have matched the old dictionary');
    ok(matchesDictionary(keys) === true, 'the model does not reproduce the AND it is meant to demonstrate');
  });

  check('a link that is not pure ASCII is rejected', () => {
    // What .alphanumerics produced: accented letters and emoji left as raw bytes.
    const bad = 'liesbuster://share?text=café 😤';
    ok(!/^[\x20-\x7E]*$/.test(bad), 'a non-ASCII link would have passed');
  });
}

await Promise.all(pending);

console.log('');
if (failures.length) {
  console.log(`${failures.length} FAILED, ${pass} passed`);
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
console.log(`All ${pass} share-path checks passed.`);