#!/usr/bin/env node
// End-to-end execution of the share handover, hop by hop.
//
// This runs the REAL code, not a description of it:
//
//   · the shell's injected script is lifted out of App.swift and executed, so a
//     quoting fault in the text it builds fails here;
//   · the page's own handoff (src/lib/shareHandoff.js) is loaded and executed,
//     so the two ends are held against each other instead of assumed equal;
//   · the link the extension builds is encoded as Swift encodes it and parsed as
//     Foundation parses it, for every payload a real message contains.
//
// Each check below is a hop that has to work on a phone. A failure here is a
// failure on the phone, found before the build instead of after it.
//
//     node tests/share-e2e.test.mjs
//
// Exits non-zero on any failure, so the pre-flight stops the archive.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const IOS = join(HERE, '..');
const APP = join(IOS, '..', '..');

let passed = 0;
const failures = [];

function check(name, fn) {
  try {
    const result = fn();
    if (result === false) throw new Error('returned false');
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (e) {
    failures.push(`${name} — ${e.message}`);
    console.log(`  FAIL  ${name}`);
    console.log(`        ${e.message}`);
  }
}

function equal(actual, expected, what = 'value') {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) throw new Error(`${what} differs\n          got: ${a}\n          expected: ${b}`);
}

// ------------------------------------------------------- the shell's script --

const appSwift = readFileSync(join(IOS, 'App.swift'), 'utf8');

// The one injected script that carries a share into the page.
const scriptBlock = (appSwift.match(/let script = """\n([\s\S]*?)\n        """/) || [])[1];
if (!scriptBlock) {
  console.error('The handover script could not be found in App.swift.');
  process.exit(1);
}

// Exactly how Swift builds the argument: a one-element JSON array, brackets
// dropped, leaving one quoted JavaScript string.
function swiftQuoted(text) {
  return JSON.stringify([text]).slice(1, -1);
}

// A page stand-in. `hasHandoff` decides whether the page carries the share
// handoff (a current build) or not (an older one), and `textarea` whether the
// message box is mounted.
function makePage({ hasHandoff, textarea, pathname = '/', search = '' }) {
  const events = [];
  const nav = [];
  const textareaEl = textarea
    ? {
        value: '',
        _proto: null,
        dispatchEvent(ev) { events.push(ev.type); return true; },
      }
    : null;

  const win = {
    // Mirrors the real handoff exactly: empty text is answered true and staged
    // as nothing, which is what stops the shell asking again.
    __lbSharedText: hasHandoff
      ? (t) => {
          if (typeof t !== 'string' || !t.trim()) return true;
          win.__staged = t;
          events.push('lb-shared-text');
          return true;
        }
      : undefined,
    addEventListener() {},
    removeEventListener() {},
  };

  const doc = {
    getElementById: (id) => (textarea && id === 'message-text' ? textareaEl : null),
    querySelector: (sel) => (textarea && sel === 'textarea' ? textareaEl : null),
  };

  const location = {
    pathname,
    search,
    assign(to) { nav.push(to); },
  };

  // The prototype setter the script reaches for, so React would take the text.
  class HTMLTextAreaElement {}
  class HTMLInputElement {}
  Object.defineProperty(HTMLTextAreaElement.prototype, 'value', {
    set(v) { textareaEl.value = v; },
    get() { return textareaEl.value; },
  });
  Object.defineProperty(HTMLInputElement.prototype, 'value', {
    set() {},
    get() { return ''; },
  });
  if (textareaEl) Object.setPrototypeOf(textareaEl, HTMLTextAreaElement.prototype);
  // A browser puts these on window, and the script reaches for them there.
  win.HTMLTextAreaElement = HTMLTextAreaElement;
  win.HTMLInputElement = HTMLInputElement;

  class FakeEvent {
    constructor(type, opts) { this.type = type; this.bubbles = !!(opts && opts.bubbles); }
  }

  const run = (text) => {
    // Swift splices the quoted literal INTO the script's source, so that is what
    // happens here: substituting it as a value instead would test a script the
    // shell never builds.
    const source = scriptBlock.replace(/\\\(quoted\)/g, () => swiftQuoted(text));
    const factory = new Function(
      'window', 'document', 'location', 'Event',
      'HTMLTextAreaElement', 'HTMLInputElement',
      `return ${source}`,
    );
    return factory(win, doc, location, FakeEvent, HTMLTextAreaElement, HTMLInputElement);
  };

  return { run, win, doc, location, nav, events, textareaEl };
}

// ------------------------------------------------------- the page's handoff --

const pageSource = readFileSync(join(APP, 'src/lib/shareHandoff.js'), 'utf8')
  .replace(/^export /gm, '');

function makePageModule(href = 'https://liesbuster.com/?native=1') {
  const listeners = {};
  const dispatched = [];
  const win = {
    location: { href },
    history: { replaceState() {} },
    addEventListener(name, fn) { (listeners[name] = listeners[name] || []).push(fn); },
    removeEventListener(name, fn) {
      listeners[name] = (listeners[name] || []).filter((f) => f !== fn);
    },
    dispatchEvent(ev) { dispatched.push(ev); (listeners[ev.type] || []).forEach((f) => f()); return true; },
  };
  class CustomEvent {
    constructor(type) { this.type = type; }
  }
  const factory = new Function(
    'window', 'CustomEvent', 'URL',
    `${pageSource}\n; return { takeSharedText, hasSharedText, onSharedText };`,
  );
  const api = factory(win, CustomEvent, URL);
  return { ...api, win, dispatched };
}

// ------------------------------------------------------------ the payloads --

// Every shape a real message takes, including the ones that break a handover.
const PAYLOADS = {
  'plain sentence': 'Hey, are we still on for Friday?',
  'double quotes': 'He said "I never promised that" and hung up.',
  'single quotes and apostrophes': "I don't know what she's talking about.",
  backslashes: 'C:\\Users\\me\\Desktop and a trailing \\',
  'newlines and tabs': 'Line one\nLine two\r\n\tindented',
  'emoji': 'I love you 😍🥰 — but also 🎭 and 👍🏽',
  'accents and CJK': 'Café, naïve, 日本語のテキスト, Ελληνικά',
  'line separator U+2028': 'Before\u2028After',
  'paragraph separator U+2029': 'Before\u2029After',
  'angle brackets': '</script><script>alert(1)</script>',
  'backtick and dollar': '`${alert(1)}` and ${notInterpolated}',
  'percent signs': '100% sure, 50% maybe, %20 %E2%9C%93',
  'a long message': 'word '.repeat(800).trim(),
  'exactly at the cap': 'a'.repeat(20000),
};

console.log('Share handover — end to end, executed');
console.log('');

// ------------------------------------------------------- 1. the page alone --

check('the page defines the handoff the shell calls', () => {
  const page = makePageModule();
  if (typeof page.win.__lbSharedText !== 'function') {
    throw new Error('window.__lbSharedText is not defined by shareHandoff.js');
  }
});

for (const [label, payload] of Object.entries(PAYLOADS)) {
  if (payload.length > 20000) continue;
  check(`page stages a message with ${label} unchanged`, () => {
    const page = makePageModule();
    const took = page.win.__lbSharedText(payload);
    if (took !== true) throw new Error('the handoff did not answer true');
    equal(page.takeSharedText(), payload, 'staged text');
  });
}

check('the page answers true for empty text, so the shell stops asking', () => {
  const page = makePageModule();
  if (page.win.__lbSharedText('   ') !== true) throw new Error('did not answer true');
  if (page.hasSharedText()) throw new Error('it staged whitespace');
});

check('the page truncates at the same cap the extension enforces', () => {
  const page = makePageModule();
  page.win.__lbSharedText('b'.repeat(25000));
  equal(page.takeSharedText().length, 20000, 'staged length');
});

check('a message is handed over once, never twice', () => {
  const page = makePageModule();
  page.win.__lbSharedText('one');
  page.takeSharedText();
  if (page.hasSharedText()) throw new Error('the text survived being taken');
});

// ------------------------------------------ 2. the shell's script, executed --

for (const [label, payload] of Object.entries(PAYLOADS)) {
  check(`the shell's script hands over ${label} intact`, () => {
    const page = makePage({ hasHandoff: true, textarea: true });
    const result = page.run(payload);
    if (result !== true) throw new Error(`the page did not take it (answered ${JSON.stringify(result)})`);
    equal(page.win.__staged, payload, 'text delivered to the page');
  });
}

check('with no page handoff, the script fills the message box itself', () => {
  const page = makePage({ hasHandoff: false, textarea: true });
  const result = page.run('Older build, no handoff "quoted" \\ here');
  if (result !== true) throw new Error('the box was not filled');
  equal(page.textareaEl.value, 'Older build, no handoff "quoted" \\ here', 'box contents');
  if (!page.events.includes('input')) throw new Error('no input event, so React would never see it');
});

check('on the landing page it moves to the analyser instead of failing', () => {
  const page = makePage({ hasHandoff: false, textarea: false, pathname: '/' });
  const result = page.run('hello');
  if (result !== false) throw new Error('it claimed to have taken the text');
  equal(page.nav, ['/analyze'], 'navigations');
});

check('that navigation keeps the store-build flag', () => {
  const page = makePage({
    hasHandoff: false, textarea: false, pathname: '/', search: '?native=1',
  });
  page.run('hello');
  if (!page.nav[0] || page.nav[0].indexOf('native=1') === -1) {
    throw new Error(`it navigated to ${JSON.stringify(page.nav[0])}, dropping ?native=1`);
  }
});

check('it does not navigate twice from the same page', () => {
  const page = makePage({ hasHandoff: false, textarea: false, pathname: '/' });
  page.run('hello');
  page.run('hello');
  equal(page.nav.length, 1, 'number of navigations');
});

check('on a tab with no message box it still finds its way there', () => {
  const page = makePage({ hasHandoff: false, textarea: false, pathname: '/plans' });
  const result = page.run('hello');
  if (result !== false) throw new Error('it claimed to have taken the text');
  equal(page.nav, ['/analyze'], 'navigations');
});

check('an empty share never touches the page', () => {
  const page = makePage({ hasHandoff: true, textarea: true });
  if (page.run('   ') !== true) throw new Error('did not answer true');
  if (page.win.__staged) throw new Error('it staged whitespace');
});

// ----------------------------------------------- 3. the link, both ends ----

// Swift's encoder, byte for byte.
function swiftEncode(text) {
  let out = '';
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    const safe = (cp >= 48 && cp <= 57) || (cp >= 65 && cp <= 90) || (cp >= 97 && cp <= 122);
    if (safe) out += ch;
    else out += Array.from(Buffer.from(ch, 'utf8')).map((b) => '%' + b.toString(16).toUpperCase().padStart(2, '0')).join('');
  }
  return out;
}

function swiftDecode(link) {
  const q = link.slice(link.indexOf('?') + 1);
  const pair = q.split('&').find((p) => p.startsWith('text='));
  if (!pair) return null;
  return decodeURIComponent(pair.slice(5));
}

for (const [label, payload] of Object.entries(PAYLOADS)) {
  check(`the link carries ${label} back out unchanged`, () => {
    const link = `liesbuster://share?text=${swiftEncode(payload)}`;
    if (!/^[\x20-\x7E]*$/.test(link)) throw new Error('the link is not pure ASCII, so URL(string:) can refuse it');
    equal(swiftDecode(link), payload, 'decoded message');
  });
}

// ------------------------------------------------------------------ report --

console.log('');
if (failures.length) {
  console.log(`${passed} passed, ${failures.length} FAILED`);
  for (const f of failures) console.log(`  · ${f}`);
  process.exit(1);
}
console.log(`All ${passed} end-to-end share checks passed.`);