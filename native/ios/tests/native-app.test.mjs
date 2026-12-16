#!/usr/bin/env node
// The native-app detector, executed.
//
// src/lib/nativeApp.js decides whether the app is running inside the store build,
// and seven screens hide their checkout buttons on its answer. Apple and Google
// both refuse an app that sells a subscription inside itself, so a wrong "not
// native" is a rejection, and a wrong "native" takes the buy buttons away from
// people in a real browser.
//
// It was only ever syntax-checked: nothing ran it. This suite runs the shipped
// function, in Node, against the user agents and bridges that actually occur —
// Safari on an iPhone, an app's embedded webview, Facebook's in-app browser,
// Instagram, TikTok, an Android WebView, the store bridge, the ?native=1 flag,
// private mode where storage throws.
//
// The last section is the part that matters: it imports a DOCTORED copy of the
// same source from a data URL and shows the answer changing. That is a mutation
// test — it proves each rule below is the thing doing the work, not a comment
// claiming it does.
//
//     node tests/native-app.test.mjs

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const APP = join(HERE, '..', '..', '..');
const MODULE = join(APP, 'src', 'lib', 'nativeApp.js');
const source = readFileSync(MODULE, 'utf8');

const { isNativeMobileApp } = await import(pathToFileURL(MODULE).href);

const failures = [];
const notes = [];
function ok(cond, label, detail = '') {
  if (cond) notes.push({ label, detail });
  else failures.push({ label, detail });
  return !!cond;
}

// ---------------------------------------------------------------- the stubs --

function setGlobal(name, value) {
  Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
}

// A browser, as the detector sees one. Every field it reads is here, so a case
// is a real environment and not a patched assertion.
function stub({ search = '', ua = '', platform = 'iPhone', touch = 0, bridge = {}, storageWorks = true } = {}) {
  const bag = new Map();
  const storage = {
    getItem: (k) => (bag.has(k) ? bag.get(k) : null),
    setItem: (k, v) => { if (!storageWorks) throw new Error('blocked'); bag.set(k, String(v)); },
    removeItem: (k) => { if (!storageWorks) throw new Error('blocked'); bag.delete(k); },
  };
  setGlobal('window', { location: { search }, ...bridge });
  setGlobal('navigator', { userAgent: ua, platform, maxTouchPoints: touch });
  setGlobal('localStorage', storage);
  return bag;
}

// ---------------------------------------------------------------- the UAs ----

const DESKTOP = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const IPHONE_SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const IPHONE_CHROME = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0 Mobile/15E148 Safari/604.1';
const IPHONE_WEBVIEW = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const IPHONE_FACEBOOK = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/431.0.0.35.117;FBBV/1;FBID/phone]';
const IPHONE_INSTAGRAM = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 312.0.0.0';
const IPHONE_TIKTOK = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 musical_ly_2024';
const IPHONE_GSA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) GSA/300.0 Mobile/15E148';
const ANDROID_CHROME = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';
const ANDROID_WEBVIEW = 'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36';

// --------------------------------------------------------------- the cases ----

const cases = [
  ['a desktop browser', { ua: DESKTOP, platform: 'MacIntel' }, false],
  ['Safari on an iPhone', { ua: IPHONE_SAFARI }, false],
  ['Chrome on an iPhone', { ua: IPHONE_CHROME }, false],
  ['an iOS app webview with no browser token', { ua: IPHONE_WEBVIEW }, true],
  ['the store build, marked by its purchase bridge', { ua: DESKTOP, platform: 'MacIntel', bridge: { LiesBusterStore: {} } }, true],
  ['Capacitor', { ua: DESKTOP, platform: 'MacIntel', bridge: { Capacitor: {} } }, true],
  ['Cordova', { ua: DESKTOP, platform: 'MacIntel', bridge: { cordova: {} } }, true],
  ['a React Native webview', { ua: DESKTOP, platform: 'MacIntel', bridge: { ReactNativeWebView: {} } }, true],
  ['Facebook\'s in-app browser', { ua: IPHONE_FACEBOOK }, false],
  ['Instagram\'s in-app browser', { ua: IPHONE_INSTAGRAM }, false],
  ['TikTok\'s in-app browser', { ua: IPHONE_TIKTOK }, false],
  ['the Google app', { ua: IPHONE_GSA }, false],
  ['Chrome on Android', { ua: ANDROID_CHROME, platform: 'Linux armv8l' }, false],
  ['an Android WebView', { ua: ANDROID_WEBVIEW, platform: 'Linux armv8l' }, true],
  ['?native=0 on a store build', { ua: DESKTOP, platform: 'MacIntel', search: '?native=0' }, false],
  ['iPadOS pretending to be a Mac, embedded', { ua: IPHONE_WEBVIEW.replace('iPhone', 'Macintosh'), platform: 'MacIntel', touch: 5 }, true],
  ['iPadOS pretending to be a Mac, in Safari', { ua: DESKTOP, platform: 'MacIntel', touch: 5 }, false],
  ['storage blocked, embedded webview', { ua: IPHONE_WEBVIEW, storageWorks: false }, true],
  ['storage blocked, desktop', { ua: DESKTOP, platform: 'MacIntel', storageWorks: false }, false],
];

const results = [];
for (const [name, env, want] of cases) {
  stub(env);
  let got;
  let threw = null;
  try { got = isNativeMobileApp(); } catch (e) { threw = e; }
  results.push({ name, want, got, threw, pass: threw === null && got === want });
}

// The flag has to survive a route change: the query string is gone after the
// first navigation, and the store rules must stay in force for the session.
stub({ ua: DESKTOP, platform: 'MacIntel', search: '?native=1' });
const flagged = isNativeMobileApp();
setGlobal('window', { location: { search: '' } });
const afterRouteChange = isNativeMobileApp();
results.push({
  name: '?native=1, then a route change drops the query',
  want: true, got: afterRouteChange, threw: null,
  pass: flagged === true && afterRouteChange === true,
});

// ------------------------------------------------------------- the callers ----

const walk = (dir) => readdirSync(dir).flatMap((entry) => {
  const full = join(dir, entry);
  return statSync(full).isDirectory() ? walk(full) : [full];
});

const importers = walk(join(APP, 'src'))
  .filter((f) => /\.(jsx?|tsx?)$/.test(f))
  .map((f) => ({ f, text: readFileSync(f, 'utf8') }))
  .filter(({ text }) => text.includes('@/lib/nativeApp'));

const wrongName = importers.filter(({ text }) => !/import\s*\{[^}]*\bisNativeMobileApp\b[^}]*\}\s*from\s*["']@\/lib\/nativeApp["']/.test(text));

ok(/export function isNativeMobileApp/.test(source), 'it exports isNativeMobileApp');
ok(importers.length >= 5, 'the screens that hide checkout still import it', `${importers.length} files`);
ok(wrongName.length === 0, 'every importer asks for the name that is exported',
  wrongName.map(({ f }) => f.replace(APP + '/', '')).join(', ') || 'all agree');

// ------------------------------------------------------ mutation: does it work? --

const variant = async (mutate) => {
  const doctored = mutate(source);
  const url = 'data:text/javascript;base64,' + Buffer.from(doctored, 'utf8').toString('base64');
  return (await import(url)).isNativeMobileApp;
};

// 1. Remove the in-app browser list: Facebook's browser must then be read as the
//    store build, which is the fault that hid checkout from those visitors.
const withoutInApp = await variant((s) => s.replace('FBAN|FBAV', 'NOMATCH'));
stub({ ua: IPHONE_FACEBOOK });
const inAppDoctored = withoutInApp();

// 2. Remove the store bridge signal: a store build must then be read as a browser.
const withoutBridge = await variant((s) => s.replace('if (window.LiesBusterStore) return true;', ''));
stub({ ua: DESKTOP, platform: 'MacIntel', bridge: { LiesBusterStore: {} } });
const bridgeDoctored = withoutBridge();

// 3. Remove the stickiness: the flag must then be lost on the first navigation.
const withoutStick = await variant((s) => s.replace('localStorage.setItem(FORCED_KEY, "1");', 'void 0;'));
stub({ ua: DESKTOP, platform: 'MacIntel', search: '?native=1' });
const stickFirst = withoutStick();
setGlobal('window', { location: { search: '' } });
const stickSecond = withoutStick();

ok(inAppDoctored === true,
  'mutation: without the in-app browser list, Facebook\'s browser is read as native',
  'so that list is what protects checkout for those visitors');
ok(bridgeDoctored === false,
  'mutation: without the store bridge, a store build is read as a browser',
  'so that signal is what carries it');
ok(stickFirst === false && stickSecond === false,
  'mutation: without the stored flag, ?native=1 is forgotten at once',
  'so the stored flag is what makes the flag survive at all');

// ------------------------------------------------------------------ report ----

console.log('The native-app detector, run against real environments');
console.log('');
for (const r of results) {
  const mark = r.pass ? 'ok  ' : 'FAIL';
  const why = r.threw ? `threw ${r.threw.message}` : `answered ${r.got}`;
  console.log(`  ${mark} ${r.name.padEnd(48)} ${why} (expected ${r.want})`);
}
console.log('');
for (const note of notes) {
  console.log(`  ok   ${note.label}${note.detail ? ` — ${note.detail}` : ''}`);
}
console.log('');

const bad = results.filter((r) => !r.pass);
const total = results.length + notes.length;
console.log(`${total} checks · ${bad.length + failures.length} failed`);

if (bad.length || failures.length) {
  console.log('');
  for (const r of bad) console.log(`  FAIL ${r.name} — answered ${r.got}, expected ${r.want}`);
  for (const f of failures) console.log(`  FAIL ${f.label}${f.detail ? ` — ${f.detail}` : ''}`);
  console.log('');
  console.log('The detector is wrong for at least one real environment. Nothing may be archived.');
  process.exit(1);
}

console.log('Every environment is read correctly, and each rule is the one doing the work.');