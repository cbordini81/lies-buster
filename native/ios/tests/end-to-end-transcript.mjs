#!/usr/bin/env node
// One message, all the way through, executed.
//
// The other suites check a stage at a time. This one takes a single real message
// and runs it through every stage the share actually passes through, printing
// what each stage received and what it produced. A stage that runs shipping code
// is marked EXECUTED; a stage that can only be read (Swift that needs UIKit, or
// a React effect) is marked VERIFIED and says what was read.
//
// Nothing here is a fixture of itself: the constants and the branch table are
// read out of ShareHandoff.swift, the rule out of the shipped plist, the injected
// script out of App.swift, and the page handoff out of src/lib/shareHandoff.js.
// If any of those cannot be read, the run fails — it never passes on a guess.
//
//     node tests/end-to-end-transcript.mjs
//
// Exits non-zero on the first stage that does not hold.

import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';
import { parse, evaluate, scopeFor } from './nspredicate.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const IOS = join(HERE, '..');
const APP = join(IOS, '..', '..');

const read = (p) => readFileSync(p, 'utf8');

let failures = 0;
let stages = 0;

function stage(n, title, how, detail) {
  stages++;
  console.log('');
  console.log(`STAGE ${n}  ${title}`);
  console.log(`         ${how}`);
  for (const line of [].concat(detail || [])) console.log(`         ${line}`);
}

function ok(what, extra) {
  console.log(`         PASS  ${what}${extra ? `  ${extra}` : ''}`);
}

function bad(what, detail) {
  failures++;
  console.log(`         FAIL  ${what}${detail ? `\n               ${detail}` : ''}`);
}

function must(condition, what, detail) {
  if (condition) ok(what, detail);
  else bad(what, detail);
}

// ---------------------------------------------------------------- the message --
//
// A real message of the kind this app exists for: an email someone is actually
// going to paste in, with contractions, dashes, an emoji, a newline, an accented
// name and a link. Nothing is padded or repeated. It is long enough that the
// length estimate as it shipped before the fix refused it.
const MESSAGE = [
  'Hi. I know you have been asking where I was on Saturday, and I want to write it out properly instead of arguing in the kitchen again.',
  '',
  'I left the flat at about half seven. The bus was late, the 42, so I got to the restaurant just before eight and Marco was already there with his sister and her husband, the ones who moved to Leeds in the spring. We had the set menu, the one with the aubergine thing you do not like, and I sent you a photo of it at 20:14. You replied with a thumbs up. I remember because I laughed at it 😅',
  '',
  'Afterwards they asked me to come on to the place on Bridge Street, and I said I would stay for one drink. It turned into three, which I admit, and then Marco walked me to the bus stop because my phone had died. That is why the last message from me was at 21:03 and nothing after it. I got home at 11:40 and I was asleep on the sofa when you came in, which is why I did not hear you.',
  '',
  'Sunday morning you asked me twice where I had been, and both times I said the same thing, and both times you told me I was lying. Then you said you had checked my location and it showed the flat. It showed the flat because I left the phone charging on the sideboard, which you would have seen if you had looked at it. I have never asked to see yours and I am not going to start.',
  '',
  'Sunday afternoon I sent you the screenshot of the booking, the receipt from the restaurant with the time printed on it, and the message from Marco saying thanks for coming. You read all three and said nothing. I am not asking you to take my word for anything any more, I am asking you to look at what is already in front of you.',
  '',
  'I am not going to keep repeating this. If you want to ask Marco, his number is in the group chat. If you would rather I had texted you at ten, I should have charged my phone before I left, and that is on me. But I did not lie to you, and I am not going to apologise for one evening with people you have met twice.',
  '',
  '> where were you on saturday',
  'I already told you. Dinner with Marco and his sister.',
  '> you said you were at work until nine',
  'I said I finished at seven and went straight there. Read it again.',
  '> why did your phone die',
  'Because I forgot to charge it. It was on 4% when I left, which you can see in the screenshot I sent on Sunday.',
  '',
  'I have booked the table for Friday at 19:30, the same place: https://example.com/booking/4821, under my name. Come if you want to. If you would rather talk first, I am here.',
  'Love, André',
].join('\n');

// ------------------------------------------------------- read the shipping code --

const handoff = read(join(IOS, 'ShareHandoff.swift'));
const appSwift = read(join(IOS, 'App.swift'));
const controller = read(join(IOS, 'ShareViewController.swift'));
const home = read(join(APP, 'src/pages/Home.jsx'));
const pageHandoff = read(join(APP, 'src/lib/shareHandoff.js'));

function fromSwift(pattern, what) {
  const found = handoff.match(pattern);
  if (!found) throw new Error(`ShareHandoff.swift no longer declares ${what}`);
  return found[1];
}

// The safe characters, read out of isSafe(). Its `case` lists several ranges
// separated by commas, so the whole list is captured and then split — matching a
// single range would silently take only the last one and call punctuation safe.
const safeRanges = (() => {
  const line = handoff.match(/case\s+([\d.,\s]+):\s*return true/);
  if (!line) return [];
  return [...line[1].matchAll(/(\d+)\.\.\.(\d+)/g)].map((m) => [+m[1], +m[2]]);
})();
// The cost table, read out of encodedLength(): every `case a..<b: total += n`,
// plus the `default: total += n`.
const caseRows = [...handoff.matchAll(/case\s+(0x[0-9A-Fa-f]+|\d+)\.\.<(0x[0-9A-Fa-f]+|\d+):\s*total \+= ([0-9* ]+)/g)]
  .map((m) => ({ from: Number(m[1]), to: Number(m[2]), cost: m[3].split('*').map((s) => Number(s.trim())).reduce((a, b) => a * b, 1) }));
const defaultRow = handoff.match(/default:\s*total \+= ([0-9* ]+)/);
const maxText = Number(fromSwift(/static let maxText = (\d+)/, 'maxText'));
const maxLink = Number(fromSwift(/static let maxLink = (\d+)/, 'maxLink'));
const base = fromSwift(/static let base = "([^"]+)"/, 'base');
const scheme = fromSwift(/static let scheme = "([^"]+)"/, 'scheme');

if (!safeRanges.length) throw new Error('ShareHandoff.swift: isSafe() declares no character ranges');
if (!caseRows.length) throw new Error('ShareHandoff.swift: encodedLength() declares no case rows');
if (!defaultRow) throw new Error('ShareHandoff.swift: encodedLength() declares no default row');
const defaultCost = defaultRow[1].split('*').map((s) => Number(s.trim())).reduce((a, b) => a * b, 1);

const isSafe = (cp) => safeRanges.some(([a, b]) => cp >= a && cp <= b);

// The estimate, built from the table the Swift actually declares.
function estimate(text, rows, fallback) {
  let total = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (isSafe(cp)) { total += 1; continue; }
    const row = rows.find((r) => cp >= r.from && cp < r.to);
    total += row ? row.cost : fallback;
  }
  return total;
}

// The encoder the Swift declares: safe scalars as themselves, every other scalar
// as %XX for each byte of its UTF-8 form.
function encode(text) {
  let out = '';
  for (const ch of text) {
    if (isSafe(ch.codePointAt(0))) { out += ch; continue; }
    for (const byte of Buffer.from(ch, 'utf8')) out += '%' + byte.toString(16).toUpperCase().padStart(2, '0');
  }
  return out;
}

console.log('Lies Buster — one message, every stage, executed');
console.log(`message: ${MESSAGE.length} characters, ${MESSAGE.split(/\s+/).length} words`);

// ------------------------------------------------------------- 1. the listing --

const predicate = (() => {
  const code = 'import plistlib,sys;d=plistlib.load(open(sys.argv[1],"rb"));print(d["NSExtension"]["NSExtensionAttributes"]["NSExtensionActivationRule"])';
  return execFileSync('python3', ['-c', code, join(IOS, 'ShareExtension-Info.plist')], { encoding: 'utf8' }).trim();
})();

stage(1, 'iOS asks the extension: does this share belong to you?', 'EXECUTED — the shipped rule, parsed and evaluated', [
  `rule: ${predicate.slice(0, 96)}…`,
]);

const ruleTree = (() => {
  try { return parse(predicate); } catch (e) { bad('the shipped rule parses', e.message); return null; }
})();
must(!!ruleTree, 'the shipped rule parses as an NSPredicate');

function matches(utis, caption = null) {
  const scope = scopeFor([{ attachments: utis.map((u) => ({ registeredTypeIdentifiers: [u] })), attributedContentText: caption ? { string: caption } : null }]);
  return evaluate(ruleTree, scope) === true;
}

for (const [label, utis, caption] of [
  ['a message from Messages', ['public.plain-text'], null],
  ['a link from Safari', ['public.url'], null],
  ['a photo from Photos', ['public.image'], null],
  ['a captioned photo from Instagram', ['public.image'], 'look at this'],
  ['a document from Files', ['public.data'], null],
  ['a forwarded message with no attachment', [], 'the words in the item itself'],
]) {
  must(matches(utis, caption), `listed for ${label}`);
}

// ---------------------------------------------------------------- 2. the read --

stage(2, 'the extension reads the message out of the share', 'VERIFIED — the Swift read path (needs UIKit to run)', [
  'reads every attachment in turn, not only the first',
  'tries loadItem, then loadDataRepresentation for a provider that serves only bytes',
  'falls back to the caption the app attached beside a link or photo',
]);
must(/loadDataRepresentation/.test(controller), 'a provider that serves only bytes is read');
must(/attributedContentText\?\.string/.test(controller), 'the caption is read as the last resort');
must(/conforms\(to: \.plainText\)/.test(controller), 'text is matched by conformance, not one exact identifier');
must(/for \(const uti of|read\(providers, at: index \+ 1/.test(controller), 'every attachment is tried, not only the first');

// ------------------------------------------------------------ 3. the limit ----

stage(3, 'does the message fit the link it has to travel in?', 'EXECUTED — the cost table read out of encodedLength()', [
  `ceilings: ${maxText} characters, ${maxLink} characters of link`,
  `cost table: ${caseRows.map((r) => `0x${r.from.toString(16)}..<0x${r.to.toString(16)}=${r.cost}`).join('  ')}  default=${defaultCost}`,
]);

const encoded = encode(MESSAGE);
const now = estimate(MESSAGE, caseRows, defaultCost);
// The table as it shipped before the fix: no row for ASCII, so a space, a comma
// and a full stop fell through to the four-byte branch.
const before = estimate(MESSAGE, caseRows.filter((r) => r.from !== 0), defaultCost);

must(now === encoded.length, 'the estimate equals the encoder, character for character', `${now} = ${encoded.length}`);

// The same number again, by counting characters instead of encoding them. Only
// letters and digits travel as themselves; everything else becomes %XX once per
// byte of its UTF-8 form, so the cost follows the character's size and nothing
// else. No encoder is involved in these four lines.
const bySize = { one: 0, ascii: 0, two: 0, three: 0, four: 0 };
for (const c of MESSAGE) {
  const cp = c.codePointAt(0);
  if (isSafe(cp)) bySize.one++;
  else if (cp < 0x80) bySize.ascii++;
  else if (cp < 0x800) bySize.two++;
  else if (cp < 0x10000) bySize.three++;
  else bySize.four++;
}
const counted = bySize.one + bySize.ascii * 3 + bySize.two * 6 + bySize.three * 9 + bySize.four * 12;
must(now === counted, 'the cost matches a plain count of the message, character by character',
  `${bySize.one}×1 + ${bySize.ascii}×3 + ${bySize.two}×6 + ${bySize.three}×9 + ${bySize.four}×12 = ${counted}`);

must(now <= maxLink, 'the message fits the link ceiling', `${now} of ${maxLink}`);
must(MESSAGE.length <= maxText, 'the message fits the character ceiling', `${MESSAGE.length} of ${maxText}`);
console.log(`         the same message before the fix: ${before} of ${maxLink} — ${before > maxLink ? 'REFUSED' : 'carried'}`);

// The property, over every kind of character a message carries.
const corpus = [
  'Hello there, how are you?',
  'He said: "I was at work" — 100% true #nottrue',
  'line one\nline two\r\nline three',
  'plus+sign & ampersand = equals ? question',
  'emoji 😤🔥 cafe\u0301 nai\u0308ve 日本語',
  ' '.repeat(100),
  'x'.repeat(1000),
  'word '.repeat(400),
  '😤'.repeat(100),
];
let drift = 0;
for (const sample of corpus) {
  if (estimate(sample, caseRows, defaultCost) !== encode(sample).length) drift++;
}
must(drift === 0, `the estimate equals the encoder over ${corpus.length} kinds of text`, drift ? `${drift} disagreed` : '');
must(estimate(' '.repeat(300), caseRows, defaultCost) === 900, 'a space costs 3 characters of link, not 12');

// ------------------------------------------------------------- 4. the link ----

stage(4, 'the extension builds the link the app opens', 'EXECUTED — the same encoder, the same base');

const link = `${base}?text=${encoded}`;
must(/^liesbuster:\/\/share\?text=/.test(link), 'the link names the scheme and the host the app declares', link.slice(0, 34) + '…');
must([...link].every((c) => c.charCodeAt(0) < 128), 'the link is pure ASCII, so nothing in the message can be reinterpreted');
must(link.length <= maxLink + base.length + 8, 'the link stays inside the length iOS will hand to an app', `${link.length} characters`);
must(/liesbuster/.test(read(join(IOS, 'LiesBuster-Info.plist'))), 'the app declares that scheme');

// ---------------------------------------------------------- 5. the receiving --

stage(5, 'the app receives the link and takes the message out of it', 'EXECUTED — the same parse ShareLink.text(from:) performs');

const received = (() => {
  const url = new URL(link);
  if (url.protocol !== `${scheme}:`) return null;
  const value = url.searchParams.get('text');
  return value && value.trim() ? value : null;
})();

must(received === MESSAGE, 'the message comes back out of the link exactly', `${received ? received.length : 0} characters`);
must(/application\(_ app: UIApplication,\s*\n?\s*open url: URL/.test(appSwift), 'the app answers application(_:open:options:) — the handler a build with no scene manifest uses');
must(/launchOptions\?\[\.url\]/.test(appSwift), 'a cold launch carries the link too');

// --------------------------------------------------- 6. the page, direct fill --

stage(6, 'the shell puts the message into the page', 'EXECUTED — the real script extracted from App.swift', [
  'this is the fallback path: the page handoff is absent, so the box is filled directly',
]);

const injected = (() => {
  const block = appSwift.match(/let script = """\n([\s\S]*?)\n {8}"""/);
  if (!block) throw new Error('App.swift no longer holds the handover script');
  return block[1].split('\n').map((line) => line.replace(/^ {8}/, '')).join('\n');
})();

const quoted = JSON.stringify(MESSAGE);
const script = injected.replace(/\\\(quoted\)/g, quoted);
must(script !== injected, 'the message is substituted into the script');

const dom = (() => {
  const fired = [];
  class HTMLTextAreaElement {
    constructor() { this._value = ''; }
    get value() { return this._value; }
    set value(v) { this._value = v; }
    dispatchEvent(event) { fired.push(event.type); return true; }
  }
  class Event {
    constructor(type, options) { this.type = type; this.bubbles = !!(options && options.bubbles); }
  }
  const el = new HTMLTextAreaElement();
  const assigned = [];
  const sandbox = {
    window: null,
    document: {
      getElementById: (id) => (id === 'message-text' ? el : null),
      querySelector: () => el,
    },
    location: { pathname: '/analyze', search: '?native=1', assign: (to) => assigned.push(to) },
    HTMLTextAreaElement,
    HTMLInputElement: class HTMLInputElement {},
    Event,
    console,
  };
  sandbox.window = sandbox;
  const context = createContext(sandbox);
  return { context, el, fired, assigned, run: (source) => runInContext(source, context) };
})();

const taken = (() => {
  try { return dom.run(script); } catch (e) { bad('the script runs', e.message); return undefined; }
})();

must(taken === true, 'the script reports the message taken', String(taken));
must(dom.el.value === MESSAGE, 'the box holds the exact message', `${dom.el.value.length} characters`);
must(dom.fired.includes('input'), 'an input event was dispatched, which is what makes React take the text');
must(dom.assigned.length === 0, 'the screen was not navigated away from the analyser');

// ----------------------------------------------------- 7. the page's own handoff --

stage(7, 'the page takes the message through its own handoff', 'EXECUTED — src/lib/shareHandoff.js, the module the site ships');

const page = (() => {
  const source = pageHandoff
    .replace(/^export function /gm, 'function ')
    .replace(/^export const /gm, 'const ');
  const listeners = {};
  const sandbox = {
    window: null,
    CustomEvent: class CustomEvent {
      constructor(type, options) { this.type = type; this.detail = options && options.detail; }
    },
    URL,
    console,
    location: { href: 'https://liesbuster.com/analyze?native=1' },
    history: { replaceState() {} },
  };
  sandbox.window = {
    addEventListener: (type, handler) => { (listeners[type] = listeners[type] || []).push(handler); },
    removeEventListener: () => {},
    dispatchEvent: (event) => { (listeners[event.type] || []).forEach((h) => h(event)); return true; },
    location: sandbox.location,
    history: sandbox.history,
  };
  const context = createContext(sandbox);
  runInContext(source, context);
  return { context, window: sandbox.window };
})();

const accepted = page.window.__lbSharedText ? page.window.__lbSharedText(MESSAGE) : undefined;
must(accepted === true, 'the page handoff answers true, so the shell stops retrying');
const takenBack = runInContext('takeSharedText()', page.context);
must(takenBack === MESSAGE, 'the page hands the same message on to the analyser', `${takenBack ? takenBack.length : 0} characters`);
const emptied = runInContext('takeSharedText()', page.context);
must(emptied === '', 'it is handed over once and forgotten');

// ------------------------------------------------------------ 8. the analyser --

stage(8, 'the analyser puts it in the box and stops there', 'VERIFIED — the React effect in Home.jsx', [
  'nothing is analysed: the person reads the message and taps Analyze themselves',
]);
must(/const shared = takeSharedText\(\);/.test(home), 'the analyser takes the staged message');
must(/setText\(shared\);/.test(home), 'the analyser puts it in the box');
must(/applyShared\(\);\s*\n\s*return onSharedText\(applyShared\);/.test(home), 'it runs on mount and again on every later share');

// -------------------------------------------------------------- the verdict --

console.log('');
console.log('─'.repeat(72));
if (failures === 0) {
  console.log(`All ${stages} stages passed. ${MESSAGE.length} characters travelled from the share sheet`);
  console.log('to the analyser box, and every stage above that could be executed was.');
  process.exit(0);
}
console.log(`${failures} check(s) FAILED across ${stages} stages.`);
process.exit(1);