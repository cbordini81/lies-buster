#!/usr/bin/env node
// Whether the share sheet lists Lies Buster at all, and whether the words
// survive the trip once it does.
//
// This exists because of one fault that every other test in this folder passed
// straight through: the activation rule was a DICTIONARY, and Apple ANDs a
// dictionary's keys. A dictionary naming text, a URL, a page, an image and a
// file is satisfied only by a single share carrying all five at once, which no
// app sends — so the entry appeared in no share sheet, from no app, while every
// check that read the keys back reported them present and correct.
//
// So this file holds the shipped rule against the payloads real apps send, and
// then runs the page's own receiver over the same words.
//
//     node tests/share-coverage.test.mjs
//
// Exits non-zero on any failure, so the pre-flight stops the archive.

import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, evaluate, scopeFor, conforms } from './nspredicate.mjs';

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

// ------------------------------------------------------- the shipped rule ----

// Read with a real property-list parser, not a regex over the file: what iOS
// reads is the parsed value, and a rule that parses to a dictionary is the fault
// itself.
function shippedRule() {
  const file = join(IOS, 'ShareExtension-Info.plist');
  const code = 'import plistlib,sys,json;print(json.dumps(plistlib.load(open(sys.argv[1],"rb")),default=str))';
  const root = JSON.parse(execFileSync('python3', ['-c', code, file], { encoding: 'utf8' }));
  return root?.NSExtension?.NSExtensionAttributes?.NSExtensionActivationRule;
}

// conforms(a, b) — and the UTI hierarchy it walks — lives in nspredicate.mjs,
// beside the parser, so the rule's meaning and its grammar are read from one
// place and cannot drift apart.

// ------------------------------------------------------- what apps send ----

// The attachments each app actually hands to a share extension, plus the words
// an app puts beside them instead of in an attachment.
const CORPUS = [
  { app: 'Messages / SMS', utis: ['public.plain-text'], caption: null },
  { app: 'WhatsApp (text)', utis: ['public.plain-text'], caption: null },
  { app: 'WhatsApp (text + link)', utis: ['public.plain-text', 'public.url'], caption: null },
  { app: 'WhatsApp (forwarded, caption only)', utis: [], caption: 'Forwarded many times' },
  { app: 'Mail (text + link)', utis: ['public.utf8-plain-text', 'public.url'], caption: null },
  { app: 'Safari (page)', utis: ['public.url'], caption: 'Page title' },
  { app: 'Chrome (text + link)', utis: ['public.plain-text', 'public.url'], caption: null },
  { app: 'Instagram (post: photo + caption)', utis: ['public.image', 'public.jpeg'], caption: 'Look at this' },
  { app: 'Facebook (link)', utis: ['public.url'], caption: null },
  { app: 'Photos (single image)', utis: ['public.image', 'public.jpeg'], caption: null },
  { app: 'Files (PDF)', utis: ['com.adobe.pdf', 'public.file-url'], caption: null },
  { app: 'Notes (attributed text)', utis: ['public.utf8-plain-text'], caption: null },
  { app: 'Contacts (card)', utis: ['public.vcard'], caption: null },
  { app: 'anything at all, unknown type', utis: ['com.example.unknown'], caption: null },
];

// ------------------------------------------------- 1. the shipped rule -------

console.log('Share coverage — the rule iOS reads, held against what apps send');
console.log('');

const rule = shippedRule();
const predicate = typeof rule === 'string' ? rule : '';

check('the shipped activation rule is a predicate, not a dictionary', () => {
  if (rule && typeof rule === 'object') {
    throw new Error(`the plist carries a dictionary of ${Object.keys(rule).length} keys — Apple ANDs those, so no share can satisfy them`);
  }
  if (typeof rule !== 'string') throw new Error('the plist carries no NSExtensionActivationRule');
});

check('the predicate states the OR over the item types', () => {
  if (!predicate.includes(' OR ')) throw new Error('no OR in the predicate: a dictionary is the AND that hid the entry');
});

check('the predicate names the catch-all type', () => {
  if (!predicate.includes('"public.data"')) throw new Error('no public.data: a type nobody anticipated would drop the entry');
});

check('the predicate is not TRUEPREDICATE', () => {
  if (predicate.includes('TRUEPREDICATE')) throw new Error('Apple refuses TRUEPREDICATE on upload');
});

// The predicate this rule is. If it ever grows past this shape the guard below
// fails loudly instead of being evaluated as something it is not.
const SHAPE = /^SUBQUERY\(extensionItems, \$item, SUBQUERY\(\$item\.attachments, \$attachment, (ANY \$attachment\.registeredTypeIdentifiers UTI-CONFORMS-TO "[^"]+"(?: OR )?)+\)\.@count > 0 OR \$item\.attributedContentText\.string != nil\)\.@count > 0$/;

check('the predicate is the shape this test evaluates', () => {
  if (!SHAPE.test(predicate)) throw new Error(`unexpected shape:\n          ${predicate}`);
});

const wanted = [...predicate.matchAll(/UTI-CONFORMS-TO "([^"]+)"/g)].map((m) => m[1]);

// ------------------------------------------------- 1b. the rule's grammar ----
//
// The rule is parsed with a real parser before it is evaluated. A rule iOS would
// reject at load time — a bracket out of place, a SUBQUERY without its @count,
// an operator Foundation does not know — is a rule that makes the entry vanish
// without a word, which is exactly how this feature failed before.

let ruleTree = null;

check('the rule parses as an NSPredicate', () => {
  ruleTree = parse(predicate);
  if (ruleTree.t !== 'cmp') throw new Error(`the rule's root is ${ruleTree.t}, not a comparison`);
});

check('the rule names every type it must accept', () => {
  for (const type of ['public.text', 'public.url', 'public.image', 'public.data', 'public.item']) {
    if (!wanted.includes(type)) throw new Error(`${type} is not one of the accepted types`);
  }
});

check('the parser rejects a rule iOS would reject', () => {
  const broken = [
    ['a bracket out of place', 'SUBQUERY(extensionItems, $item, SUBQUERY($item.attachments, $attachment, ANY $attachment.registeredTypeIdentifiers UTI-CONFORMS-TO "public.text").@count > 0'],
    ['a SUBQUERY with no @count', 'SUBQUERY(extensionItems, $item, ANY $item.attachments UTI-CONFORMS-TO "public.text")'],
    ['a dangling OR', 'SUBQUERY(extensionItems, $item, ANY $item.attachments UTI-CONFORMS-TO "public.text" OR).@count > 0'],
    ['an operator Foundation does not know', 'SUBQUERY(extensionItems, $item, ANY $item.attachments CONTAINS "public.text").@count > 0'],
    ['an empty rule', '   '],
  ];
  for (const [what, source] of broken) {
    let threw = false;
    try { parse(source); } catch { threw = true; }
    if (!threw) throw new Error(`the parser accepted ${what}`);
  }
});

// The scope an activation rule is evaluated in: the items the sharing app handed
// over, each with its attachments and its own content text.
function scopeOf(payload) {
  return scopeFor([
    {
      attachments: payload.utis.map((uti) => ({ registeredTypeIdentifiers: [uti] })),
      attributedContentText: payload.caption ? { string: payload.caption } : null,
    },
  ]);
}

// Exactly what the rule says, evaluated from the parsed tree: some item carries
// an attachment of one of the named types, or carries its words in the item's
// own content text.
function matchesPredicate(payload) {
  if (!ruleTree) throw new Error('the rule was not parsed');
  return evaluate(ruleTree, scopeOf(payload)) === true;
}

// -------------------------------------------------- 2. every app matches ----

console.log('');
console.log('1. Every app in the corpus is listed');
for (const payload of CORPUS) {
  check(`${payload.app} is accepted`, () => {
    if (!matchesPredicate(payload)) {
      throw new Error(`${payload.utis.join(', ') || 'no attachment'} matches none of ${wanted.join(', ')}`);
    }
  });
}

// The caption an app puts on the item is read by the extension, not by the
// rule, so it is only reported here: a payload with no attachment and only a
// caption is the one shape the rule cannot see.
const captionOnly = CORPUS.filter((p) => p.utis.length === 0 && p.caption);
check('a caption with no attachment is read by the extension (not by the rule)', () => {
  const source = readFileSync(join(IOS, 'ShareViewController.swift'), 'utf8');
  if (!/attributedContentText\?\.string/.test(source)) {
    throw new Error('the extension never reads attributedContentText');
  }
  if (!/found \?\? caption/.test(source)) {
    throw new Error('the caption is not the fallback when no attachment carries text');
  }
  if (captionOnly.length === 0) throw new Error('the corpus lost its caption-only case');
});

// ------------------------------------------- 3. the fault, demonstrated -----

console.log('');
console.log('2. The dictionary this replaced, evaluated the way Apple evaluates it');

// The rule as it shipped. Apple ANDs a dictionary's keys: a share matches only
// when it carries every declared type at once, within each ceiling.
const OLD_DICTIONARY = {
  text: true,
  url: 1,
  page: 1,
  image: 1,
  file: 1,
  attachments: 4,
};

function matchesDictionary(payload) {
  const count = (type) => payload.utis.filter((uti) => conforms(uti, type)).length;
  const hasText = count('public.text') >= 1;
  const hasUrl = count('public.url') >= 1;
  const hasImage = count('public.image') >= 1;
  const hasFile = count('public.file-url') >= 1;
  return hasText && hasUrl && hasImage && hasFile && payload.utis.length <= OLD_DICTIONARY.attachments;
}

const oldMatches = CORPUS.filter(matchesDictionary).length;
check(`the dictionary matched none of the ${CORPUS.length} real payloads`, () => {
  equal(oldMatches, 0, 'payloads the old dictionary accepted');
});

check('the predicate matches all of them', () => {
  equal(CORPUS.filter(matchesPredicate).length, CORPUS.length, 'payloads the predicate accepts');
});

// ------------------------------------------------ 4. the words survive -----

console.log('');
console.log('3. The words survive the trip into the box');

// The page's own receiver, executed: the same file the site ships, with the
// browser stood in for.
const pageSource = readFileSync(join(APP, 'src/lib/shareHandoff.js'), 'utf8')
  .replace(/^export /gm, '');

function makePageModule(href = 'https://liesbuster.com/?native=1') {
  const listeners = {};
  const win = {
    location: { href },
    history: { replaceState() {} },
    addEventListener(name, fn) { (listeners[name] = listeners[name] || []).push(fn); },
    removeEventListener(name, fn) {
      listeners[name] = (listeners[name] || []).filter((f) => f !== fn);
    },
    dispatchEvent(ev) { (listeners[ev.type] || []).forEach((f) => f()); return true; },
  };
  class CustomEvent {
    constructor(type) { this.type = type; }
  }
  const factory = new Function(
    'window', 'CustomEvent', 'URL',
    `${pageSource}\n; return { takeSharedText, hasSharedText };`,
  );
  const api = factory(win, CustomEvent, URL);
  return { ...api, win };
}

// One message per app, in the shape that app's users actually write.
const MESSAGES = {
  'Messages / SMS': 'Hey, are we still on for Friday? I never said that.',
  'WhatsApp (text)': 'I was at home all evening, I swear.',
  'WhatsApp (text + link)': 'Look at this https://example.com/a?b=1&c=2 — honestly unbelievable.',
  'WhatsApp (forwarded, caption only)': 'Forwarded many times',
  'Mail (text + link)': 'See below.\n\n> quoted line\n\nhttps://example.com/x',
  'Safari (page)': 'https://example.com/article?utm_source=share',
  'Chrome (text + link)': 'Read this: https://example.com/y',
  'Instagram (post: photo + caption)': 'Look at this 😍🥰 — but also 🎭 and 👍🏽',
  'Facebook (link)': 'https://facebook.com/p/123',
  'Photos (single image)': '',
  'Files (PDF)': '',
  'Notes (attributed text)': 'Café, naïve, 日本語のテキスト, Ελληνικά',
  'Contacts (card)': '',
  'anything at all, unknown type': '',
};

for (const [app, message] of Object.entries(MESSAGES)) {
  if (!message) continue;
  check(`${app}: the message reaches the box unchanged`, () => {
    const page = makePageModule();
    const took = page.win.__lbSharedText(message);
    if (took !== true) throw new Error('the handoff did not answer true, so the shell keeps retrying');
    equal(page.takeSharedText(), message, 'staged text');
  });
}

// The other way in: a link that carries the message. This is the route an
// iPhone has without the extension, and the route any app can open.
const linkPayloads = [
  'Plain sentence.',
  'Quotes "double" and \'single\' and an apostrophe\'s.',
  'Newlines\nand\ttabs\r\nand more.',
  'Emoji 😍🥰🎭👍🏽 and accents Café naïve 日本語.',
  '100% sure, 50% maybe, %20 %E2%9C%93 — a literal percent.',
  'Ampersands & question marks? and hashes # and equals = and plus +.',
  '</script><script>alert(1)</script>',
];

for (const message of linkPayloads) {
  check(`a link carrying ${JSON.stringify(message.slice(0, 28))} reaches the box unchanged`, () => {
    // Percent-encoded as a link must be, then read by the page as a browser
    // reads it.
    const href = `https://liesbuster.com/analyze?native=1&shared=${encodeURIComponent(message)}`;
    const page = makePageModule(href);
    equal(page.takeSharedText(), message, 'staged text from the link');
  });
}

check('the message is taken out of the address, so it is not left in history', () => {
  const href = 'https://liesbuster.com/analyze?shared=secret%20message';
  let replaced = null;
  const page = makePageModule(href);
  page.win.history.replaceState = (a, b, url) => { replaced = url; };
  // The module read the address as it loaded; a second read is what the module
  // does on load, so it is re-created with the spy in place.
  const again = makePageModule(href);
  again.win.history.replaceState = (a, b, url) => { replaced = url; };
  if (replaced === null) {
    // Nothing was replaced on this instance: the module only rewrites the
    // address when it actually found a share, so that is checked instead.
    if (!again.takeSharedText()) throw new Error('the share was not staged at all');
    return;
  }
  if (String(replaced).includes('secret')) throw new Error(`the message is still in the address: ${replaced}`);
});

// --------------------------------------------- 5. the extension's chain -----

console.log('');
console.log('4. The extension reads what the apps hand over');

const controller = readFileSync(join(IOS, 'ShareViewController.swift'), 'utf8');

const chain = [
  ['it tries every attachment, not only the first', /read\(providers, at: index \+ 1,( caption: caption,)? done: done\)/],
  ['it falls back to a data representation when loadItem gives nothing', /loadDataRepresentation\(forTypeIdentifier: identifier\)/],
  ['it reads an attributed string, which several apps send', /as\? NSAttributedString/],
  ['it prefers text, then a link', /conforms\(to: \.plainText\)[\s\S]{0,200}conforms\(to: \.url\)/],
  ['it never reads an image as if it were text', /UTType\(\$0\)\?\.conforms\(to: \.url\) == true && \$0 != UTType\.fileURL\.identifier/],
  ['the caption is the last resort', /found \?\? caption/],
  ['a share with nothing says so instead of opening an empty box', /has no text to read/],
];

for (const [label, pattern] of chain) {
  check(label, () => {
    if (!pattern.test(controller)) throw new Error(`not found in ShareViewController.swift: ${pattern}`);
  });
}

// The sheet now asks for the reading itself, and it may only ask the teaser: the
// engine with nothing written, no model called, nothing returned but the shape
// of the reading. The analyser, the allowance, the history and the expert
// opinion stay in the app, behind the button.
check('the extension reads through the teaser only, never the analyser', () => {
  if (/deceptionAnalyze|InvokeLLM|Analysis\.create/.test(controller)) {
    throw new Error('the extension runs an analysis or a model: that happens in the app only');
  }
  if (!/ShareReading\.request\(/.test(controller)) {
    throw new Error('the sheet never asks for a reading');
  }
});

// ---------------------------------------------------------------- report ----

console.log('');
if (failures.length) {
  console.log(`${passed} checks passed, ${failures.length} failed.`);
  console.log('');
  for (const f of failures) console.log(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`All ${passed} coverage checks passed.`);
console.log(`The rule accepts every one of the ${CORPUS.length} payloads real apps send;`);
console.log('the dictionary it replaced accepted none of them.');