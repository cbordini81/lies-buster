#!/usr/bin/env node
// Runs the share path instead of reading it.
//
// Every other suite in this folder parses the source and asserts its shape. This
// one executes the two pieces that actually carry a message on the page:
//
//   1. src/lib/shareHandoff.js — the real module, loaded into a fake window, fed
//      real payloads from real apps. It proves the text that leaves the share
//      sheet is the exact text the analyser receives, that the 20,000-character
//      cap is applied rather than thrown, that an empty share stages nothing,
//      and that the link route strips the message out of the address bar.
//
//   2. native/bridge.js — Android's copy of the bridge, executed against a
//      fake transport. It proves a purchase reaches the store with the right
//      shape, that a reply settles the right call, that a refusal rejects with
//      the store's own message, and that no transport fails loudly.
//
// It then runs every other suite in this repository, so one command answers the
// whole question.
//
//     node native/ios/tests/mechanical-check.mjs
//
// Exits non-zero if any assertion or any suite fails.

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const IOS = join(HERE, '..');
const APP = join(IOS, '..', '..');
const HANDOFF = join(APP, 'src/lib/shareHandoff.js');
const BRIDGE = join(APP, 'native/bridge.js');

let passed = 0;
let suiteResults = 0;
let suiteAssertions = 0;
const failures = [];

function check(ok, label, detail = '') {
  if (ok) {
    passed++;
    console.log(`  PASS  ${label}${detail ? `  —  ${detail}` : ''}`);
  } else {
    failures.push(label);
    console.log(`  FAIL  ${label}${detail ? `  —  ${detail}` : ''}`);
  }
  return ok;
}

// --------------------------------------------------------------- fake window --

function fakeWindow(href) {
  const listeners = new Map();
  const win = {
    location: { href },
    history: {
      // replaceState is what takes a shared message out of the address bar.
      replaceState(_state, _title, url) {
        win.location.href = 'https://liesbuster.com' + url;
      },
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    dispatchEvent(event) {
      for (const fn of listeners.get(event.type) || []) fn(event);
      return true;
    },
    sessionStorage: {
      store: new Map(),
      setItem(key, value) { this.store.set(key, value); },
      getItem(key) { return this.store.get(key) ?? null; },
    },
  };
  return win;
}

function installWindow(href = 'https://liesbuster.com/analyze') {
  const win = fakeWindow(href);
  globalThis.window = win;
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  };
  return win;
}

// A fresh module instance per case: the staged text is module state, and one
// payload must never leak into the next.
let generation = 0;
async function loadHandoff() {
  generation++;
  return import(pathToFileURL(HANDOFF).href + `?case=${generation}`);
}

// ------------------------------------------------- 1. the share handoff, run --

console.log('');
console.log('1. SHARE HANDOFF — src/lib/shareHandoff.js, executed');

const PAYLOADS = [
  {
    label: 'WhatsApp message',
    text: "Hey, I'll be there at 8. I promise.",
  },
  {
    label: 'Instagram caption with emoji',
    text: 'New drop 🔥🔥 link in bio',
  },
  {
    label: 'email with line breaks and quotes',
    text: 'Hi Sarah,\n\nI never said that. "Never," I said.\n\nThanks',
  },
  {
    label: 'accents and apostrophes',
    text: "Ciao, non è vero — l'ho detto io",
  },
  {
    label: 'message over the 20,000 cap',
    text: 'a'.repeat(20050),
    expected: 'a'.repeat(20000),
  },
  {
    label: 'whitespace only (nothing to share)',
    text: '   \n\t  ',
    expected: '',
  },
];

for (const payload of PAYLOADS) {
  installWindow();
  const mod = await loadHandoff();
  const answered = window.__lbSharedText(payload.text);
  const expected = payload.expected ?? payload.text;

  check(answered === true, `${payload.label}: the shell is answered true so it stops retrying`);

  if (!expected) {
    check(!mod.hasSharedText(), `${payload.label}: nothing is staged`);
    check(mod.takeSharedText() === '', `${payload.label}: the box stays empty`);
    continue;
  }

  check(mod.hasSharedText(), `${payload.label}: text is staged`);
  check(mod.takeSharedText() === expected, `${payload.label}: the analyser receives it exactly`);
  check(mod.takeSharedText() === '', `${payload.label}: it is handed over once, then forgotten`);
}

// The listener the analyser mounts.
{
  installWindow();
  const mod = await loadHandoff();
  let fired = 0;
  const off = mod.onSharedText(() => { fired++; });
  window.__lbSharedText('ping');
  off();
  window.__lbSharedText('ping again');
  check(fired === 1, 'the analyser is told once while listening, and not after it unmounts');
}

// The link route: /analyze?shared=… — the only road an iPhone has without a build.
{
  const win = installWindow(
    'https://liesbuster.com/analyze?shared=Hello%20there&shared_title=A%20post&shared_url=https%3A%2F%2Fexample.com',
  );
  const mod = await loadHandoff();
  const staged = mod.takeSharedText();
  check(
    staged === 'Hello there\nA post\nhttps://example.com',
    'a shared link carries its text, title and address, in that order',
    JSON.stringify(staged),
  );
  check(
    !win.location.href.includes('shared'),
    'the message is taken out of the address bar, so it is never left in history',
    win.location.href,
  );
}

// A non-string (a native call that passes nothing) must not throw.
{
  installWindow();
  const mod = await loadHandoff();
  let threw = false;
  try { window.__lbSharedText(undefined); } catch { threw = true; }
  check(!threw && !mod.hasSharedText(), 'a call with no text does not throw and stages nothing');
}

// ---------------------------------------------- 2. the store bridge, executed --

console.log('');
console.log('2. STORE BRIDGE — native/bridge.js (Android\'s copy), executed against a fake transport');

function loadBridge(userAgent) {
  installWindow();
  // navigator is passed in rather than set on globalThis: Node's own is a
  // getter-only property, and the shell's user agent is what the bridge reads.
  const navigator = { userAgent };
  const source = readFileSync(BRIDGE, 'utf8');
  // The file is an IIFE, not a module: it is run the way a shell runs it.
  new Function('window', 'navigator', 'CustomEvent', source)(globalThis.window, navigator, globalThis.CustomEvent);
  return globalThis.window;
}

{
  const win = loadBridge('Mozilla/5.0 (Linux; Android 14)');
  const posted = [];
  win.LiesBusterNative = {
    post: (message) => posted.push(JSON.parse(message)),
    chip: () => true,
    chipSettings: () => { win.chipSettingsOpened = true; },
  };

  check(win.LiesBusterStore.platform === 'android', 'an Android shell is labelled android');

  const purchase = win.LiesBusterStore.purchase('com.liesbuster.premium.monthly');
  check(
    posted.length === 1 &&
      posted[0].method === 'purchase' &&
      posted[0].args[0] === 'com.liesbuster.premium.monthly' &&
      typeof posted[0].id === 'number',
    'a purchase reaches the store with its product id and a call id',
    JSON.stringify(posted[0]),
  );

  win.__lbStoreReply(posted[0].id, true, { state: 'purchased' });
  check((await purchase).state === 'purchased', 'the store reply settles that same call');

  const products = win.LiesBusterStore.products();
  win.__lbStoreReply(posted[1].id, false, { message: 'The store is busy' });
  let refusal = '';
  try { await products; } catch (e) { refusal = e.message; }
  check(refusal === 'The store is busy', "a refusal rejects with the store's own words", refusal);

  check(win.LiesBusterOneTap.chipEnabled() === true, 'the one-tap chip state is read from the phone');

  const oneTap = win.LiesBusterOneTap;
  oneTap.openChipSettings();
  check(win.chipSettingsOpened === true, 'the chip settings open through the bridge');
}

{
  const win = loadBridge('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)');
  check(win.LiesBusterStore.platform === 'ios', 'an iPhone shell is labelled ios');
  check(win.LiesBusterOneTap.chipEnabled() === false, 'iOS answers no chip, so the iPhone routes are shown');
}

{
  const win = loadBridge('Mozilla/5.0 (Linux; Android 14)');
  // No transport at all: the failure must be loud, not a hanging promise.
  let message = '';
  try { await win.LiesBusterStore.restore(); } catch (e) { message = e.message; }
  check(message === 'The store is unavailable', 'with no transport, the call fails instead of hanging', message);
}

{
  const win = loadBridge('Mozilla/5.0 (Linux; Android 14)');
  let heard = '';
  win.addEventListener('lb-promo-intent', (event) => { heard = event.detail; });
  win.__lbPromoIntent('com.liesbuster.premium.yearly');
  check(
    heard === 'com.liesbuster.premium.yearly' &&
      win.sessionStorage.getItem('lb_promo_plan') === 'com.liesbuster.premium.yearly',
    'a promoted purchase is remembered and announced',
  );
}

// --------------------------------------------------------- 3. every suite ----

console.log('');
console.log('3. EVERY OTHER SUITE');

const SUITES = [
  'native/ios/tests/audit-all.mjs',
  'native/ios/tests/share-flow.test.mjs',
  'native/ios/tests/share-coverage.test.mjs',
  'native/ios/tests/share-e2e.test.mjs',
  'native/ios/tests/ios-deep-check.mjs',
  'native/ios/tests/selection-chip.test.mjs',
  'native/ios/tests/entry-routes.test.mjs',
  'native/ios/tests/project-graph.test.mjs',
  // The frame itself: launch, links, a killed page, the offline screen, the
  // launch image and the keyboard bundle's identity. Added after six real
  // faults were found in parts of the shell no suite had ever looked at.
  'native/ios/tests/frame-fixes.test.mjs',
  // The share harness and the test that drives it: the id, the button name and
  // the words, pinned across the three files, so a simulator run cannot fail and
  // read like the app missing from the sheet.
  'native/ios/tests/share-harness.test.mjs',
  'native/ios/tests/share-verdict.test.mjs',
  // The native-app detector, executed rather than read: seven screens hide
  // checkout on its answer, and nothing ran it before this.
  'native/ios/tests/native-app.test.mjs',
  'scripts/audit-copy-and-links.mjs',
  // The whole-app audit parses every frontend file with @babel/parser and checks
  // each package import against node_modules. On a fresh download of this
  // repository neither exists, so it cannot run — and a suite that cannot run
  // must not be counted as a failure here, or this file reports the share path
  // broken when nothing is wrong with it. check-bridge.sh applies the same rule.
  ...(existsSync(join(APP, 'node_modules')) ? ['scripts/audit-app.mjs'] : []),
];

for (const suite of SUITES) {
  let output = '';
  let ok = true;
  try {
    output = execFileSync('node', [join(APP, suite)], { cwd: APP, encoding: 'utf8', timeout: 180000 });
  } catch (e) {
    ok = false;
    output = `${e.stdout || ''}${e.stderr || ''}`;
  }
  const last = output.split('\n').filter((line) => line.trim()).pop() || '';
  // Every suite states its own count. It is read back rather than trusted, so
  // the total below is the suites' own arithmetic, not a number invented here.
  const counts = [...output.matchAll(/(\d+)\s+(?:assertions|checks)/g)].map((m) => Number(m[1]));
  if (counts.length) suiteAssertions += counts[counts.length - 1];
  suiteResults++;
  check(ok, suite.replace(/^(native\/ios\/tests|scripts)\//, ''), last.trim().slice(0, 90));
}

// ------------------------------------------------------------------ verdict --

console.log('');
console.log('─'.repeat(78));
const stamp = new Date();
console.log(`  UTC      ${stamp.toISOString().replace('T', ' ').slice(0, 19)}`);
console.log(`  BRISBANE ${stamp.toLocaleString('en-AU', { timeZone: 'Australia/Brisbane', hour12: false })}`);
// Two different numbers, named so neither can be mistaken for the other: the
// checks written in this file, and the assertions the suites report themselves.
const ownChecks = passed - suiteResults;
console.log(`  checks in this file       ${ownChecks}`);
console.log(`  assertions in the suites  ${suiteAssertions}`);
console.log(`  TOTAL                     ${ownChecks + suiteAssertions}`);
console.log(`  failed                    ${failures.length}`);

if (failures.length) {
  console.log('');
  for (const failure of failures) console.log(`  ✗ ${failure}`);
  console.log('');
  console.log('  The share path is NOT verified. Do not ship a build.');
  process.exit(1);
}

console.log('  The share path runs, the store bridge runs, and every suite is green.');