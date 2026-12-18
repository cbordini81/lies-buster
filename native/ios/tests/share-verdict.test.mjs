#!/usr/bin/env node
// The reading in the share sheet, executed.
//
// The sheet no longer just hands a message over: it asks the teaser endpoint and
// draws the answer on the message itself, with the phrases that gave it away lit
// in gold. Three things can be wrong there without anybody seeing it — an answer
// that is not read at all, the wrong words lit, and a mark past the end of a
// truncated message taking the renderer down with it — and none of them can be
// seen from a file listing.
//
// So this suite does two things, both against the shipped source:
//
//   1. It executes the decision: the same decode and the same segmentation, over
//      the answer the teaser actually returned for a real message, and over the
//      cases that break a naive implementation — a mark outside the message, two
//      that overlap, one that runs past the end, an emoji before the highlight,
//      a message longer than the ceiling, a refusal instead of an answer.
//
//   2. It pins every rule the sheet rests on to the line that implements it, in
//      the Swift and in the endpoint, so the two cannot drift apart in silence.
//
//     node native/ios/tests/share-verdict.test.mjs

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const APP = join(HERE, '..', '..', '..');
const read = (p) => readFileSync(join(APP, p), 'utf8');

const handoff = read('native/ios/ShareHandoff.swift');
const controller = read('native/ios/ShareViewController.swift');
const teaser = read('base44/functions/share-teaser/entry.ts');

const failures = [];
const notes = [];

function ok(cond, label, detail = '') {
  if (cond) notes.push({ label, detail });
  else failures.push({ label, detail });
  return !!cond;
}

// ---------------------------------------------------------------- constants --

function swiftConst(name) {
  const m = handoff.match(new RegExp(`static let ${name} = (\\d+)`));
  return m ? Number(m[1]) : NaN;
}
const MAX_CHARS = swiftConst('maxChars');
const ENDPOINT = (handoff.match(/static let endpoint = "([^"]+)"/) || [])[1] || '';
const TEASER_MAX = Number((teaser.match(/const MAX_CHARS = (\d+);/) || [])[1]);

ok(MAX_CHARS === 3000, 'the sheet sends at most this many characters', `${MAX_CHARS}`);
ok(TEASER_MAX === MAX_CHARS, 'the endpoint reads exactly what the sheet sends', `${TEASER_MAX}`);
ok(ENDPOINT === 'https://realistic-verify-truth-pulse.base44.app/functions/share-teaser',
  'the sheet asks the published teaser, never a preview host', ENDPOINT);
ok(!/preview-sandbox|localhost|127\.0\.0\.1/.test(ENDPOINT), 'and never a preview address');

const constCount = notes.length;

// ------------------------------------------------------------ the decision --
// A line-for-line mirror of ShareVerdict.from(json:) and segments(in:) in
// ShareHandoff.swift. Offsets are UTF-16 units on both sides: JavaScript strings
// ARE UTF-16, so the mirror needs no conversion — which is the point of choosing
// that unit in the Swift.

function from(json) {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return null;
  const t = json.teaser;
  if (!t || typeof t !== 'object' || Array.isArray(t)) return null;
  const num = (v) => (typeof v === 'number' && isFinite(v) ? Math.trunc(v) : 0);
  const checks = Array.isArray(t.checks) ? t.checks.filter((c) => typeof c === 'string') : [];
  const marks = (Array.isArray(t.marks) ? t.marks : [])
    .filter((m) => m && typeof m === 'object')
    .map((m) => ({ at: num(m.at), len: num(m.len), label: typeof m.label === 'string' ? m.label : '' }));
  return {
    deceit: num(t.deceit),
    band: typeof t.band === 'string' ? t.band : 'low',
    triggered: num(t.triggered),
    total: num(t.total),
    checks,
    summary: typeof t.summary === 'string' ? t.summary : '',
    marks,
  };
}

function bandLabel(band) {
  if (band === 'high') return 'Reads as deceptive';
  if (band === 'moderate') return 'Some strain';
  return 'Reads as straightforward';
}

function payloadText(text) {
  return text.slice(0, MAX_CHARS);
}

function segments(verdict, text) {
  const cuts = [];
  for (const mark of verdict.marks) {
    const start = Math.max(0, Math.min(mark.at, text.length));
    const end = Math.max(start, Math.min(mark.at + mark.len, text.length));
    if (end <= start) continue;
    if (cuts.some(([s, e]) => start < e && s < end)) continue;
    cuts.push([start, end]);
  }
  cuts.sort((a, b) => a[0] - b[0]);
  const out = [];
  let cursor = 0;
  for (const [start, end] of cuts) {
    if (start > cursor) out.push({ text: text.slice(cursor, start), lit: false });
    out.push({ text: text.slice(start, end), lit: true });
    cursor = end;
  }
  if (cursor < text.length) out.push({ text: text.slice(cursor), lit: false });
  return out;
}

const litWords = (verdict, text) => segments(verdict, text).filter((p) => p.lit).map((p) => p.text);
const rejoin = (verdict, text) => segments(verdict, text).map((p) => p.text).join('');

// The answer the teaser actually returned, captured from the live function:
// {"deceit":43.1,"band":"moderate",...,"marks":[{"at":0,"len":8,...},...]}
const MESSAGE = "Honestly, I would never lie to you, but I was asleep. I promise I will call you tomorrow. I didn't do anything, I swear.";
const LIVE = {
  teaser: {
    deceit: 43.1,
    band: 'moderate',
    triggered: 6,
    total: 90,
    checks: ['Blanket denial', 'Over-asserting honesty'],
    summary: 'A couple of linguistic and behavioral markers surfaced in this message.',
    marks: [
      { at: 0, len: 8, label: 'Overuse of sincerity qualifiers' },
      { at: 10, len: 24, label: 'Absolute denial' },
      { at: 42, len: 3, label: 'Past-tense verb in first 12 words' },
      { at: 54, len: 9, label: 'Excessive reassurance' },
      { at: 112, len: 7, label: 'Excessive reassurance' },
    ],
  },
};

const scenarios = [
  {
    name: 'the answer the live teaser returned for a real message',
    run: () => {
      const v = from(LIVE);
      return {
        band: bandLabel(v.band),
        lit: litWords(v, MESSAGE),
        whole: rejoin(v, MESSAGE) === MESSAGE,
      };
    },
    expect: (got) =>
      got.band === 'Some strain' &&
      got.whole &&
      got.lit.length === 5 &&
      got.lit[0] === 'Honestly' &&
      got.lit[1] === 'I would never lie to you' &&
      got.lit[4] === 'I swear',
  },
  {
    name: 'an answer with no marks at all still shows the score',
    run: () => {
      const v = from({ teaser: { deceit: 12, band: 'low', checks: ['Steady'] } });
      return { pieces: segments(v, MESSAGE).length, lit: litWords(v, MESSAGE).length, band: bandLabel(v.band) };
    },
    expect: (got) => got.pieces === 1 && got.lit === 0 && got.band === 'Reads as straightforward',
  },
  {
    name: 'a mark outside the message is dropped, not drawn',
    run: () => {
      const v = from({ teaser: { deceit: 50, band: 'moderate', marks: [{ at: 500, len: 40 }, { at: -3, len: 2 }] } });
      return { pieces: segments(v, MESSAGE).length, lit: litWords(v, MESSAGE).length };
    },
    expect: (got) => got.pieces === 1 && got.lit === 0,
  },
  {
    name: 'two marks that overlap light the words once',
    run: () => {
      const v = from({ teaser: { marks: [{ at: 0, len: 8 }, { at: 4, len: 8 }] } });
      return { lit: litWords(v, MESSAGE), whole: rejoin(v, MESSAGE) === MESSAGE };
    },
    expect: (got) => got.whole && got.lit.length === 1 && got.lit[0] === 'Honestly',
  },
  {
    name: 'a mark that runs past the end is clipped',
    run: () => {
      const v = from({ teaser: { marks: [{ at: MESSAGE.length - 6, len: 400 }] } });
      return { lit: litWords(v, MESSAGE), whole: rejoin(v, MESSAGE) === MESSAGE };
    },
    expect: (got) => got.whole && got.lit.length === 1 && got.lit[0] === 'swear.',
  },
  {
    // The offsets are UTF-16. Counted in characters instead, every highlight
    // after the first emoji lands on the wrong words.
    name: 'an emoji before the highlight does not shift it',
    run: () => {
      const text = '🙂 okay I promise';
      const v = from({ teaser: { marks: [{ at: 8, len: 9 }] } });
      return { lit: litWords(v, text), whole: rejoin(v, text) === text };
    },
    expect: (got) => got.whole && got.lit.length === 1 && got.lit[0] === 'I promise',
  },
  {
    name: 'a message longer than the ceiling is cut, and a mark past the cut is clipped',
    run: () => {
      const long = 'a'.repeat(5000);
      const sent = payloadText(long);
      const v = from({ teaser: { marks: [{ at: 2990, len: 40 }] } });
      const pieces = segments(v, sent);
      return { sentLength: sent.length, tail: pieces[pieces.length - 1], whole: rejoin(v, sent) === sent };
    },
    expect: (got) => got.sentLength === 3000 && got.whole && got.tail.lit === true && got.tail.text.length === 10,
  },
  {
    name: 'a refusal is not a reading, so the share falls back',
    run: () => ({ rate: from({ error: 'rate_limited' }), text: from('not json'), empty: from({}) }),
    expect: (got) => got.rate === null && got.text === null && got.empty === null,
  },
  {
    name: 'an empty teaser is still a reading: it says nothing rather than crashing',
    run: () => {
      const v = from({ teaser: {} });
      return { ok: v !== null, deceit: v?.deceit, band: bandLabel(v?.band) };
    },
    expect: (got) => got.ok === true && got.deceit === 0 && got.band === 'Reads as straightforward',
  },
  {
    name: 'a decimal score is rounded down to a whole number for the ring',
    run: () => from(LIVE).deceit,
    expect: (got) => got === 43,
  },
];

for (const scenario of scenarios) {
  let got;
  let threw = null;
  try {
    got = scenario.run();
  } catch (e) {
    threw = e;
  }
  const pass = !threw && scenario.expect(got);
  ok(pass, scenario.name, threw ? `threw: ${threw.message}` : JSON.stringify(got));
}

// ------------------------------------------------------- the rules, pinned --

const pins = [
  // The reading itself.
  [/static func from\(json: Any\) -> ShareVerdict\?/, 'an answer becomes a reading, in the Swift'],
  [/guard let root = json as\? \[String: Any\],\s*\n\s*let teaser = root\["teaser"\] as\? \[String: Any\] else \{ return nil \}/,
    'anything that is not a teaser is refused, which is what makes the sheet fall back'],
  [/if let value = value as\? NSNumber \{ return value\.intValue \}/,
    'a JSON number is read as the number it is, decimals included'],
  [/case "high": return ShareText\.t\("Reads as deceptive"\)/,
    'the band is said in words, in the person\'s language'],
  [/let units = Array\(text\.utf16\)/, 'the offsets are counted in UTF-16, the unit the endpoint returns'],
  [/if cuts\.contains\(where: \{ start < \$0\.1 && \$0\.0 < end \}\) \{ continue \}/,
    'two marks that overlap light the words once'],
  [/if start < 0 \{ start = 0 \}\n\s*if start > units\.count \{ start = units\.count \}/,
    'a mark outside the message is clamped, never fatal'],
  [/out\.append\(\(String\(decoding: units\[start\.\.<end\], as: UTF16\.self\), true\)\)/,
    'the lit run is the words themselves'],

  // The request.
  [/request\.httpMethod = "POST"/, 'the reading is asked for as a POST'],
  [/request\.timeoutInterval = 8/, 'the sheet waits eight seconds, then falls back'],
  [/static func payloadText\(_ text: String\) -> String/, 'what is sent is cut to the ceiling first'],
  [/prefix\(maxChars\)/, 'and cut in the same unit the endpoint slices in'],

  // The sheet.
  [/private func startReading\(_ text: String\)/, 'the reading starts the moment the message is in hand'],
  [/guard !reading, verdict == nil, let request = ShareReading\.request\(text\) else \{\s*\n\s*autoOpenIfReady\(\)/,
    'no request means the share is handed over the way it always was'],
  [/URLSession\.shared\.dataTask\(with: request\)/, 'the sheet asks the teaser itself'],
  [/self\.show\(answer, in: text\)/, 'an answer is drawn'],
  [/self\.autoOpenIfReady\(\)\n\s*\}\n\s*\}\n\s*\}\.resume\(\)/,
    'no answer hands the message to the app instead of leaving a spinner'],
  [/preview\.attributedText = lit\(text, verdict: verdict\)/, 'the message itself carries the marks'],
  [/private func lit\(_ text: String, verdict: ShareVerdict\) -> NSAttributedString/,
    'the gold runs are built from the verdict\'s own segments'],
  [/receiptButton\.isHidden = false/, 'the receipt is offered once there is a reading'],
  [/UIActivityViewController\(/, 'the receipt leaves through the one door an extension has'],
  [/renderer\.image \{ context in/, 'the receipt is drawn as a picture, not screenshotted'],
  [/preferredContentSize = CGSize\(width: 380, height: 560\)/, 'the sheet grows to fit the reading'],
  [/if verdict == nil && !reading \{\s*\n\s*autoOpenIfReady\(\)/,
    'the handoff never races the reading'],
  [/ShareReading\.maxChars|ShareReading\.request/, 'the sheet uses the shared reading rules, not a copy'],

  // What it must never do.
  [/^(?![\s\S]*deceptionAnalyze)(?![\s\S]*Analysis\.create)(?![\s\S]*InvokeLLM)/,
    'the sheet never runs the analyser: the allowance, the record and the opinion live in the app'],
  [/^(?![\s\S]*UIPasteboard\.general\.string\s*(?!\s*=))/, 'the clipboard is still never read'],
];
for (const [pattern, label] of pins) ok(pattern.test(handoff + '\n' + controller), label);

// The endpoint has to keep sending the marks, and keep them honest.
const teaserPins = [
  [/marks: marksOf\(parameters, text\)/, 'the endpoint sends the phrases to light up'],
  [/const at = lower\.indexOf\(phrase\.toLowerCase\(\)\)/, 'each phrase is found where it actually appears'],
  [/if \(phrase\.length < 2\) continue/, 'a phrase of one letter is not worth pointing at'],
  [/if \(kept\.length >= 6\) break/, 'at most six marks, so the message stays a message'],
  [/if \(kept\.some\(\(k\) => mark\.at < k\.at \+ k\.len && k\.at < mark\.at \+ mark\.len\)\) continue/,
    'two marks never overlap, so the sheet never lights a word twice'],
  [/if \(!parameter \|\| !parameter\.triggered \|\| !Array\.isArray\(parameter\.matches\)\) continue/,
    'only a marker the engine flagged can point at words'],
];
for (const [pattern, label] of teaserPins) ok(pattern.test(teaser), label);

// ---------------------------------------------------------------- report ----

console.log('');
console.log('The reading in the share sheet — executed, and pinned to the source');
console.log('');
console.log(`ceiling  ${MAX_CHARS} characters, sent and highlighted in the same slice`);
console.log(`endpoint ${ENDPOINT}`);
console.log('');
for (const note of notes.slice(0, scenarios.length)) {
  console.log(`  ok   ${note.label}${note.detail ? `\n         ${note.detail}` : ''}`);
}
console.log('');
console.log('the rules those cases rest on:');
for (const note of notes.slice(constCount + scenarios.length)) {
  console.log(`  ok   ${note.label}`);
}
console.log('');
console.log(`${scenarios.length} scenarios · ${notes.length + failures.length} checks · ${failures.length} failed`);
if (failures.length) {
  console.log('');
  for (const failure of failures) console.log(`  ✗ ${failure.label}${failure.detail ? ` — ${failure.detail}` : ''}`);
  process.exit(1);
}
console.log('The sheet reads the answer, lights the right words, and never dead-ends.');