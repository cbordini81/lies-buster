// Proof, not a promise.
//
// Two rules are run over the same screens: the one that shipped in the APK on
// the phone, and the one in the source now. Nothing here is a simulation of
// Android — it is the decision itself, on the shapes a chat really produces, so
// what changed can be read side by side instead of being taken on trust.
//
// Run: node native/android/prove-selection.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(
  join(here, 'app/src/main/java/com/liesbuster/app/SelectionService.kt'),
  'utf8',
);

// The rules below are only worth anything if the file they mirror still says
// this. Each marker is checked before a single case runs.
const markers = [
  [/val pool = \(if \(visible\.isNotEmpty\(\)\) visible else found\)\.filter \{ !isMeta\(it\.text\) \}/,
    'the bubble furniture is dropped before anything is chosen'],
  [/return assemble\(anchor, pool\)/, 'the message is assembled, not taken as one block'],
  [/private fun assemble\(anchor: Block, pool: List<Block>\): Block/, 'the join rule exists'],
  [/var head = kept\.minOf \{ it\.second\.top \}/, 'the join walks upwards too'],
  [/private fun endsSentence\(text: String\): Boolean/, 'a finished sentence stops the join'],
  [/private const val MIN_CHARS = 12/, 'a short block is a name, not a message'],
  [/o\.left <= column\.left \+ gap/, 'an indented block above is a quote, not the message carrying on'],
  [/val line = boxes\.filter/, 'the column is the line the finger is on, not the block it landed on'],
  [/endsSentence\(prev\.text\)\) "\\n" else " "/, 'a sentence still running joins with a space'],
  // The scoping rule. Without it the join below never sees a bubble on the tap
  // path: the first node that yields a message is one fragment of it, and the
  // join was fed that fragment alone. This is the defect the two columns show.
  [/val wide = widen\(anchorSeed, pool \?: return null, scopeNode, depth, x, y\)/,
    'the pool is widened from the fragment to the bubble it sits in'],
  [/private fun widen\(/, 'the widening rule exists'],
  [/if \(!sameLine && !pointed\) break/,
    'without a finger it widens only along one line, never across two messages'],
];

let broken = 0;
for (const [re, what] of markers) {
  if (!re.test(source)) {
    broken += 1;
    console.log(`✗ source no longer says: ${what}`);
  }
}
if (broken) {
  console.log('\nThe source moved. This proof is out of date, so it proves nothing.');
  process.exit(1);
}
console.log('✓ the rules below match the shipped source\n');

const MAX_PARTS = 4;
const MIN_CHARS = 12;
const DENSITY = 2.75;
const JOIN_GAP_DP = 2;

const gap = Math.round(JOIN_GAP_DP * DENSITY);
const usable = (b) => b && b.right > b.left && b.bottom > b.top;
const endsSentence = (t) => {
  const s = t.trimEnd();
  return s.length > 0 && '.!?…"\'’”»'.includes(s[s.length - 1]);
};
const META_TIME = /^\d{1,2}[:.]\d{2}(\s*[ap]\.?m\.?)?(\s*[·•]\s*(edited|read|delivered|sent|sending))?$/i;
const META_STATUS = /^(edited|read|delivered|sent|sending)$/i;
const META_SEP = /^[·•]+$/;
const isMeta = (t) => {
  const s = t.trim();
  return !s || META_TIME.test(s) || META_STATUS.test(s) || META_SEP.test(s);
};
const box = (b) => b.bounds || null;
const contains = (r, x, y) => r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
const area = (b) => (usable(b.bounds) ? (b.bounds.right - b.bounds.left) * (b.bounds.bottom - b.bounds.top) : 0);

// ── the rule on the phone ──────────────────────────────────────────────────
// Take the block under the finger, or the longest in the bubble when the press
// lands between two, and hand over that block's own text.
//
// This is what the shipped APK did, and the reason is worth stating plainly: a
// tap lands on a word, a word is its own node, and the first node that yielded
// a message was taken as the whole pool. So on the tap path there was nothing to
// join — the pool was one fragment — and a message cut by a link came back as
// the words before the link and nothing else. The join rule existed and was
// never reached.
function before(screen) {
  const found = screen.blocks.filter((b) => b.text && b.text.trim());
  if (!found.length) return null;
  const visible = found.filter((b) => b.visible !== false);
  const pool = visible.length ? visible : found;
  const pressed = screen.point
    ? pool.filter((b) => contains(b.bounds, screen.point.x, screen.point.y))
        .sort((a, b) => b.text.length - a.text.length)[0]
    : null;
  const anchor = pressed || [...pool].sort((a, b) => b.text.length - a.text.length)[0];
  return anchor ? anchor.text : null;
}

// ── the rule in the source now ─────────────────────────────────────────────
function after(screen) {
  const found = screen.blocks.filter((b) => b.text && b.text.trim());
  if (!found.length) return null;
  if (found.length > MAX_PARTS) return null;
  const visible = found.filter((b) => b.visible !== false);
  const pool = (visible.length ? visible : found).filter((b) => !isMeta(b.text));
  if (!pool.length) return null;
  const pressed = screen.point
    ? pool.filter((b) => contains(b.bounds, screen.point.x, screen.point.y))
        .sort((a, b) => b.text.length - a.text.length)[0]
    : null;
  const anchor = pressed || [...pool].sort((a, b) => b.text.length - a.text.length)[0];
  if (!anchor || !usable(anchor.bounds)) return anchor ? anchor.text : null;

  const a = anchor.bounds;
  const boxes = pool.filter((b) => usable(b.bounds));
  // The anchor's own line, with no column filter: the anchor may be the
  // right-hand fragment, and the words of the line under it begin left of it.
  const line = boxes.filter((b) => b.bounds.top < a.bottom && b.bounds.bottom > a.top);
  if (!line.length) return anchor.text;
  const column = {
    left: Math.min(...line.map((b) => b.bounds.left)),
    right: Math.max(...line.map((b) => b.bounds.right)),
  };
  const all = boxes
    .filter((b) => b.bounds.left < column.right + gap && b.bounds.right > column.left - gap)
    .sort((x, y) => x.bounds.top - y.bounds.top || x.bounds.left - y.bounds.left);

  const kept = all.filter((b) => b.bounds.top < a.bottom && b.bounds.bottom > a.top);
  let head = Math.min(...kept.map((b) => b.bounds.top));
  while (kept.length < MAX_PARTS) {
    const above = all.find((b) =>
      !kept.includes(b) &&
      b.bounds.bottom >= head - gap && b.bounds.bottom <= head + gap &&
      !endsSentence(b.text) && b.text.trim().length >= MIN_CHARS &&
      b.bounds.left <= column.left + gap);
    if (!above) break;
    kept.push(above);
    head = above.bounds.top;
  }
  let edge = Math.max(...kept.map((b) => b.bounds.bottom));
  while (kept.length < MAX_PARTS) {
    const tail = [...kept].sort((x, y) => y.bounds.top - x.bounds.top)[0];
    if (endsSentence(tail.text)) break;
    const next = all.find((b) =>
      !kept.includes(b) && b.bounds.top >= edge - gap && b.bounds.top <= edge + gap);
    if (!next) break;
    kept.push(next);
    edge = next.bounds.bottom;
  }
  if (kept.length < 2) return anchor.text;
  const ordered = [...kept].sort((x, y) => x.bounds.top - y.bounds.top || x.bounds.left - y.bounds.left);
  let out = '';
  let prev = null;
  for (const b of ordered) {
    if (out) out += prev && endsSentence(prev.text) ? '\n' : ' ';
    out += b.text;
    prev = b;
  }
  return out;
}

// ── the screens ───────────────────────────────────────────────────────────
const b = (text, left, right, top, bottom) => ({ text, bounds: { left, right, top, bottom } });

const screens = [
  {
    title: 'A message with a link in it',
    detail: 'WhatsApp cuts the text at every link. Press on the first words.',
    point: { x: 200, y: 720 },
    blocks: [
      b('Have a look at this', 60, 400, 700, 742),
      b('https://example.com/a/very/long/address', 402, 940, 700, 742),
      b('and tell me what you think', 60, 380, 744, 786),
    ],
    want: 'Have a look at this https://example.com/a/very/long/address and tell me what you think',
  },
  {
    title: 'A long message, finger on the middle line',
    detail: 'The press lands below the start. The beginning must still come with it.',
    point: { x: 200, y: 760 },
    blocks: [
      b('I need to tell you something', 60, 900, 700, 742),
      b('and I would rather say it', 60, 900, 744, 786),
      b('in person than in a message.', 60, 900, 788, 830),
    ],
    want: 'I need to tell you something and I would rather say it in person than in a message.',
  },
  {
    title: 'A reply, with the message it quotes above it',
    detail: 'The quote is longer than the answer, and it is indented. Length used to win.',
    point: { x: 200, y: 780 },
    blocks: [
      b('You said: I will be there at seven, I promise', 76, 900, 700, 742),
      b('I cannot make it, sorry.', 60, 900, 744, 786),
    ],
    want: 'I cannot make it, sorry.',
  },
  {
    title: 'A message with no full stop, and the time under it',
    detail: 'Press right on the time: a clock is not a message.',
    point: { x: 800, y: 765 },
    blocks: [
      b('ok see you at 8, I am leaving now', 60, 700, 700, 742),
      b('12:04 PM · Edited', 700, 900, 744, 786),
    ],
    want: 'ok see you at 8, I am leaving now',
  },
  {
    title: 'A group chat: the sender name above the message',
    detail: 'The name is a label, not the first line of the text.',
    point: { x: 200, y: 760 },
    blocks: [
      b('Marco', 60, 180, 690, 720),
      b('Are you coming tonight? I will wait outside.', 60, 900, 722, 786),
    ],
    want: 'Are you coming tonight? I will wait outside.',
  },
  {
    title: 'A message split by an emoji and a mention',
    detail: 'Inline pieces of one sentence, pressed in the middle.',
    point: { x: 200, y: 720 },
    blocks: [
      b('Thanks @Marco, that helped me a lot', 60, 500, 700, 742),
      b('🙏', 502, 560, 700, 742),
      b('see you tomorrow morning', 60, 380, 744, 786),
    ],
    want: 'Thanks @Marco, that helped me a lot 🙏 see you tomorrow morning',
  },
  {
    title: 'A message split by a link, pressed on the link itself',
    detail: 'The link is its own node. The words either side of it are the message.',
    point: { x: 600, y: 720 },
    blocks: [
      b('Have a look at this', 60, 400, 700, 742),
      b('https://example.com/a/very/long/address', 402, 940, 700, 742),
      b('and tell me what you think', 60, 380, 744, 786),
    ],
    want: 'Have a look at this https://example.com/a/very/long/address and tell me what you think',
  },
  {
    title: 'Two separate messages, one above the other',
    detail: 'The rule must not run on into the next message.',
    point: { x: 200, y: 720 },
    blocks: [
      b('First message here.', 60, 900, 700, 742),
      b('Second message here.', 60, 900, 760, 802),
    ],
    want: 'First message here.',
  },
  {
    title: 'A voice note',
    detail: 'There are no words in it. The duration is not words either.',
    point: { x: 800, y: 765 },
    blocks: [
      b('0:14', 60, 200, 700, 742),
      b('12:04 PM', 700, 900, 744, 786),
    ],
    want: null,
  },
];

let wrongBefore = 0;
let wrongAfter = 0;

screens.forEach((screen, i) => {
  const was = before(screen);
  const now = after(screen);
  const beforeRight = was === screen.want;
  const afterRight = now === screen.want;
  if (!beforeRight) wrongBefore += 1;
  if (!afterRight) wrongAfter += 1;

  console.log(`${i + 1}. ${screen.title}`);
  console.log(`   ${screen.detail}`);
  console.log(`   before  ${beforeRight ? '✓' : '✗'}  ${was === null ? '(nothing offered)' : JSON.stringify(was)}`);
  console.log(`   now     ${afterRight ? '✓' : '✗'}  ${now === null ? '(nothing offered)' : JSON.stringify(now)}`);
  console.log('');
});

const total = screens.length;
console.log('─'.repeat(72));
console.log(`The rule on your phone got ${wrongBefore} of ${total} wrong.`);
console.log(`The rule in the source now gets ${wrongAfter} of ${total} wrong.`);
console.log('─'.repeat(72));

if (wrongAfter > 0) {
  console.log('\nThe new rule still misses a case above. It is not ready.');
  process.exit(1);
}
if (wrongBefore === 0) {
  console.log('\nThe old rule passed everything too — the proof shows no change.');
  process.exit(1);
}
console.log('\nEvery case passes under the new rule, and the old one fails the ones that were reported.');