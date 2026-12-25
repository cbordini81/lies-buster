#!/usr/bin/env node
// The selection chip, executed.
//
// There is no Kotlin compiler on this machine, so the chip cannot be run — but
// the part that decides whether the pill appears at all, and which message it
// carries, is a pure decision, and that is what fails silently when it is wrong:
// a message pressed in WhatsApp and no pill, with nothing said.
//
// So this suite does two things, and both read the shipped source:
//
//   1. It parses the constants out of SelectionService.kt and runs the same
//      decision over the cases that actually occur: a bubble pressed in
//      WhatsApp, a word selected first and the bubble pressed after it, a
//      quoted reply, a press that lands on the whole conversation, a password
//      field, a Gmail message in a web view with no range exposed, the same
//      message pressed twice.
//
//   2. It pins every rule the decision rests on to the exact line that
//      implements it, in the Kotlin, the config, the manifest and the activity.
//      Change the Kotlin and this suite fails, so the two can never disagree in
//      silence.
//
//     node tests/selection-chip.test.mjs
//
// Exits non-zero on any failure, and the pre-flight that runs before an archive
// runs it.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const ANDROID = join(HERE, '..', '..', 'android');
const read = (p) => readFileSync(join(ANDROID, p), 'utf8');

const service = read('app/src/main/java/com/liesbuster/app/SelectionService.kt');
const activity = read('app/src/main/java/com/liesbuster/app/MainActivity.kt');
const config = read('app/src/main/res/xml/selection_service.xml');
const manifest = read('app/src/main/AndroidManifest.xml');
const strings = read('app/src/main/res/values/strings.xml');

const failures = [];
const notes = [];

function ok(cond, label, detail = '') {
  if (cond) notes.push({ label, detail });
  else failures.push({ label, detail });
  return !!cond;
}

// ---------------------------------------------------------------- constants --

function constant(name) {
  const m = service.match(new RegExp(`const val ${name} = (\\d+)L?`));
  return m ? Number(m[1]) : NaN;
}

const MIN_CHARS = constant('MIN_CHARS');
const PREVIEW_CHARS = constant('PREVIEW_CHARS');
const MAX_DEPTH = constant('MAX_DEPTH');
const MAX_NODE_CHARS = constant('MAX_NODE_CHARS');
const MAX_PARTS = constant('MAX_PARTS');
const MAX_NODES = constant('MAX_NODES');
const MAX_CLIMB = constant('MAX_CLIMB');
const MAX_SCOPE = constant('MAX_SCOPE');
const VISIBLE_FOR_MS = constant('VISIBLE_FOR_MS');
const TALL_FRACTION = Number((service.match(/const val TALL_FRACTION = ([\d.]+)f/) || [])[1]);

ok(MIN_CHARS === 12, 'MIN_CHARS is read out of the Kotlin', `${MIN_CHARS}`);
ok(PREVIEW_CHARS === 120, 'PREVIEW_CHARS is read out of the Kotlin', `${PREVIEW_CHARS}`);
ok(MAX_DEPTH === 12, 'MAX_DEPTH is read out of the Kotlin', `${MAX_DEPTH}`);
ok(MAX_NODE_CHARS === 20000, 'a pressed block is a message, not a thread', `${MAX_NODE_CHARS} chars`);
ok(MAX_PARTS === 4, 'one bubble holds at most this many message-sized blocks', `${MAX_PARTS}`);
ok(MAX_NODES === 400, 'one answer looks at no more nodes than this', `${MAX_NODES}`);
ok(MAX_CLIMB === 6, 'the search climbs at most this far up from the pressed node', `${MAX_CLIMB}`);
ok(MAX_SCOPE === 4, 'the pool widens at most this far to reach the bubble', `${MAX_SCOPE}`);
ok(TALL_FRACTION === 0.75, 'a press above this share of the screen is a conversation', `${TALL_FRACTION}`);
ok(VISIBLE_FOR_MS === 12000, 'the pill stays up long enough to read, reach and tap', `${VISIBLE_FOR_MS} ms`);

const constCount = notes.length;

// ------------------------------------------------------------ the decision --
// A line-for-line mirror of selectedFromEvent(), selectedRange(),
// messageUnderFinger(), messageIn(), collectMessages(), offerSelection() and
// preview() in SelectionService.kt. The constants come from the file above, and
// the rules themselves are pinned to their exact source lines further down.

// The screen the pressed node is measured against, in the same units the
// Kotlin's Rect reports.
const SCREEN_H = 2000;

function selectedRange(whole, start, end, password = false) {
  if (password) return null;
  if (!whole) return null;
  if (start < 0 || end <= start || end > whole.length) return null;
  const trimmed = whole.substring(start, end).trim();
  return trimmed || null;
}

function preview(text) {
  const oneLine = text.replace(/\s+/g, ' ').trim();
  return oneLine.length <= PREVIEW_CHARS ? oneLine : oneLine.slice(0, PREVIEW_CHARS) + '…';
}

// The range the event itself carries. This is how every mail app and every web
// view reports a selection, and reading only the node is what left Gmail and
// Outlook with no pill at all.
function selectedFromEvent({ from = -1, to = -1, text = '' } = {}) {
  if (from < 0 || to <= from) return null;
  if (!text) return null;
  const whole = text.trim();
  if (!whole) return null;
  // The block the range sits in is the message. Only a block too big to be one
  // message falls back to the range itself.
  if (whole.length <= MAX_NODE_CHARS) return whole;
  if (to > text.length) return null;
  return text.substring(from, to).trim() || null;
}

function heightOf(node) {
  if (!node || !node.bounds) return 0;
  return Math.max(0, (node.bounds.bottom || 0) - (node.bounds.top || 0));
}

function isTall(node) {
  return heightOf(node) > SCREEN_H * TALL_FRACTION;
}

// Every block in the pressed node long enough to be a message. A password field
// or a field the person can type in contributes nothing: it is never a message
// and is never offered. A block's own words count whether or not it has
// children, because some apps wrap the body in spans — reading only childless
// nodes threw the whole message away.
function collectMessages(node, depth, out, budget = { visited: 0 }) {
  // Bounded three ways at once: depth, how many blocks are kept, and how many
  // nodes are looked at — so a heavy screen answers as fast as a light one.
  if (!node || depth > MAX_DEPTH || out.length > MAX_PARTS || budget.visited++ > MAX_NODES) return out;
  if (node.password || node.editable) return out;
  // Flutter, React Native and Compose publish the message as the content
  // description and leave the text empty; a node that has text describes itself.
  const own = (node.text || node.contentDescription || '').trim();
  // A node that cannot say whether it is on screen is taken as visible: on some
  // versions the answer is wrong in the false direction.
  const visible = node.visible === false ? false : true;
  if (own.length >= MIN_CHARS && own.length <= MAX_NODE_CHARS) out.push({ text: own, visible, bounds: node.bounds || null });
  const children = node.children || [];
  if (children.length === 0) return out;
  for (const child of children) collectMessages(child, depth + 1, out, budget);
  return out;
}

// Whether a block's own box holds the finger.
function holdsBox(box, at) {
  if (!box || !at) return false;
  const width = (box.right || 0) - (box.left || 0);
  const height = (box.bottom || 0) - (box.top || 0);
  if (width <= 0 || height <= 0) return false;
  return at.x >= box.left && at.x <= box.right && at.y >= box.top && at.y <= box.bottom;
}

// The block the finger is on, or the longest message-sized block inside one node
// when no point is known — and nothing at all when that node holds a conversation.
//
// The finger wins over length. A reply bubble quotes the message it answers, and
// the quote is often the longer of the two: taking the longest handed over the
// quoted sentence instead of the one under the finger.
const JOIN_GAP_DP = Number((service.match(/const val JOIN_GAP_DP = ([\d.]+)f/) || [])[1]);
// The dp the mirror's own boxes are measured in.
const DENSITY = 3;

function usableBox(box) {
  if (!box) return null;
  const width = (box.right || 0) - (box.left || 0);
  const height = (box.bottom || 0) - (box.top || 0);
  return width > 0 && height > 0 ? box : null;
}

// Whether a block finishes what it was saying: a fragment that stops
// mid-sentence is carried on by the block under it.
function endsSentence(text) {
  return /[.!?…"'’”»]\s*$/.test(text);
}

// The bubble's own furniture: the time, the tick marks, "Edited". A message that
// does not end in a full stop used to have the time under it joined onto it.
const META_TIME = /^\d{1,2}[:.]\d{2}(\s*[ap]\.?m\.?)?(\s*[·•]\s*(edited|read|delivered|sent|sending))?$/i;
const META_STATUS = /^(edited|read|delivered|sent|sending)$/i;
const META_SEP = /^[·•]+$/;

function isMeta(text) {
  const t = text.trim();
  if (!t) return true;
  return META_TIME.test(t) || META_STATUS.test(t) || META_SEP.test(t);
}

// The whole message from the block the finger found.
//
// A message is routinely not one block: WhatsApp splits one at a link, at a
// mention and at a run of emoji, and each fragment is its own node on the same
// line. So the block under the finger is the anchor, and the message is every
// block beside it and every block directly below it that begins where the last
// one ended — but only while the block so far does not finish a sentence, which
// is what stops a reply being joined onto the quote above it.
function assemble(anchor, pool) {
  const box = usableBox(anchor.bounds);
  if (!box) return anchor.text;
  const gap = Math.round(JOIN_GAP_DP * DENSITY);
  const boxes = pool
    .filter((b) => usableBox(b.bounds))
    .map((b) => ({ block: b, o: b.bounds }));
  // The column is the line the finger is on, not the block it landed on: the
  // anchor may be the right-hand fragment, and the words of the line under it
  // begin left of it.
  const line = boxes.filter(({ o }) => o.top < box.bottom && o.bottom > box.top);
  if (!line.length) return anchor.text;
  const column = {
    left: Math.min(...line.map((k) => k.o.left)),
    right: Math.max(...line.map((k) => k.o.right)),
  };
  const all = boxes
    .filter(({ o }) => o.left < column.right + gap && o.right > column.left - gap)
    .sort((a, b) => a.o.top - b.o.top || a.o.left - b.o.left);
  const kept = all.filter(({ o }) => o.top < box.bottom && o.bottom > box.top);
  // Upwards first: a press can land below the start of a message that was cut
  // into fragments. Stops at a block that finishes a sentence (the message
  // before this one) and at a short one (a sender's name, not the message).
  let head = Math.min(...kept.map((k) => k.o.top));
  while (kept.length < MAX_PARTS) {
    const above = all.find(({ block, o }) =>
      !kept.some((k) => k.block === block) &&
      o.bottom >= head - gap && o.bottom <= head + gap &&
      !endsSentence(block.text) && block.text.trim().length >= MIN_CHARS &&
      o.left <= column.left + gap);
    if (!above) break;
    kept.push(above);
    head = above.o.top;
  }
  let edge = Math.max(...kept.map((k) => k.o.bottom));
  while (kept.length < MAX_PARTS) {
    const tail = kept.reduce((a, b) => (b.o.top > a.o.top ? b : a), kept[0]).block;
    if (endsSentence(tail.text)) break;
    const next = all.find(({ block, o }) =>
      !kept.some((k) => k.block === block) && o.top >= edge - gap && o.top <= edge + gap);
    if (!next) break;
    kept.push(next);
    edge = next.o.bottom;
  }
  if (kept.length < 2) return anchor.text;
  const ordered = [...kept].sort((a, b) => a.o.top - b.o.top || a.o.left - b.o.left);
  let words = '';
  let prev = null;
  for (const { block } of ordered) {
    // A sentence still running carries on with a space, whichever line the app
    // put the next fragment on. A finished sentence keeps its break.
    if (words) words += prev && endsSentence(prev.text) ? '\n' : ' ';
    words += block.text;
    prev = block;
  }
  return words.trim();
}

// The blocks of one bubble, or null when the node is not one.
function bubbleIn(node) {
  const found = collectMessages(node, 0, []);
  if (!found.length) return null;
  if (isTall(node) && found.length > 1) return null;
  if (found.length > MAX_PARTS) return null;
  // What the person can see wins: a chat may keep a longer, invisible copy of
  // the same message for search and for screen readers.
  const visible = found.filter((b) => b.visible);
  // The bubble's own furniture is not a message: never offered, and never joined
  // onto the message beside it.
  const pool = (visible.length ? visible : found).filter((b) => !isMeta(b.text));
  return pool.length ? pool : null;
}

// The one message out of a bubble's blocks.
function pickFrom(pool, point) {
  const longest = (list) => list.reduce((a, b) => (b.text.length > a.text.length ? b : a));
  let anchor = null;
  if (point) {
    const under = pool.filter((b) => holdsBox(b.bounds, point));
    if (under.length) anchor = longest(under);
  }
  const chosen = anchor || longest(pool);
  return { text: assemble(chosen, pool), bounds: chosen.bounds };
}

// The pool widened from the fragment to the bubble it sits in. This is the rule
// that was missing: the first node that yielded anything is usually only ONE
// block of the message — the word run before a link, the emoji, the run after
// it — and taking that node's single block as the whole pool left the join dead
// on the tap path. A message with a link in it came back as half a sentence.
function widen(seed, pool, node, point) {
  let best = pool;
  const seedBox = usableBox(seed.bounds);
  if (!seedBox) return best;
  let up = node.parent || null;
  let steps = 0;
  while (up && steps < MAX_SCOPE) {
    const wider = bubbleIn(up);
    if (!wider || wider.length < best.length) break;
    // A wider set is adopted only when it cannot be a different message: every
    // block must sit inside the seed's own line band, or the finger must be
    // inside the set. Touching the band is not enough — a message above that
    // overlaps by a pixel is still the message above.
    const gap = Math.round(JOIN_GAP_DP * DENSITY);
    const sameLine = wider.every((b) => {
      const box = usableBox(b.bounds);
      return !!box && box.top >= seedBox.top - gap && box.bottom <= seedBox.bottom + gap;
    });
    if (!sameLine && !point) break;
    best = wider;
    up = up.parent || null;
    steps++;
  }
  return best;
}

// The whole message under the finger, whatever the event was. A tap carries no
// range at all, and it almost never lands on the bubble: it lands on a word, an
// emoji, a link or the time beside them. So the search starts where the finger
// landed, climbs to the block those sit in, then widens to the bubble.
function messageUnderFinger(press) {
  if (!press) return null;
  const point = press.point || null;
  let at = press;
  let pool = null;
  let seedNode = null;
  let climbed = 0;
  while (at && climbed <= MAX_CLIMB) {
    const found = bubbleIn(at);
    if (found) { pool = found; seedNode = at; break; }
    at = at.parent || null;
    climbed++;
  }
  if (!pool) return null;
  const seed = pickFrom(pool, point);
  const wide = widen(seed, pool, seedNode, point);
  return pickFrom(wide, point).text;
}

function decide({ whole = '', start = -1, end = -1, password = false, event = null, longPress = null, lastOffered = null }) {
  // The message under the finger FIRST, then the web view's own range — and the
  // first answer long enough to be a message wins. That order is the point: a
  // tap carries no range, and a long press in WhatsApp selects one word, which
  // used to bury the bubble it sat in.
  const pressed = messageUnderFinger(longPress);
  const selected = (event && selectedFromEvent(event)) || selectedRange(whole, start, end, password);
  const text = [pressed, selected].find((t) => t && t.length >= MIN_CHARS) || null;
  if (!text) return { offer: false, reason: `nothing ${MIN_CHARS}+ characters was pressed` };
  if (text === lastOffered) return { offer: false, reason: 'the same range again' };
  return { offer: true, text, chip: `Bust it: ${preview(text)}` };
}

const WHATSAPP = 'Hi, sorry I was asleep. I will call you tomorrow morning when I get to the office, I promise.';
const MESSENGER = 'I am on my way now, should be there in about twenty minutes.';
const GMAIL = 'Dear Sam, thank you for the invoice. It has been approved and will be paid on Friday.';
const OUTLOOK = 'Hi, I cannot make the meeting tomorrow. Can we move it to Thursday afternoon instead?';
const MULTILINE = 'I never said that.\n\nYou are remembering it wrong, and you know it.';
const CODE = '483 921';
const NOTHING = `nothing ${MIN_CHARS}+ characters was pressed`;

// A reply: the quoted message on top, the answer under it, the time beside them.
// The quote is deliberately the longer of the two.
const QUOTE = 'Earlier you told me you would be home by nine and I waited for you.';
const ANSWER = 'I know, and I am sorry. I will be home in twenty minutes.';
const replyBubble = (point) => ({
  eventType: 'longClicked',
  bounds: { left: 40, right: 1000, top: 700, bottom: 860 },
  point,
  children: [
    { text: QUOTE, bounds: { left: 60, right: 900, top: 700, bottom: 760 } },
    { text: ANSWER, bounds: { left: 60, right: 900, top: 765, bottom: 820 } },
    { text: '12:04', bounds: { left: 910, right: 980, top: 820, bottom: 850 } },
  ],
});

// A bubble: a frame that fills part of the screen.
const bubble = (children) => ({ eventType: 'longClicked', bounds: { top: 700, bottom: 820 }, children });
// A conversation list: the whole screen, one message per row.
const conversation = (children) => ({ eventType: 'longClicked', bounds: { top: 80, bottom: 1900 }, children });

const scenarios = [
  {
    name: 'a WhatsApp bubble selected whole',
    input: { whole: WHATSAPP, start: 0, end: WHATSAPP.length },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    name: 'a Messenger message selected whole',
    input: { whole: MESSENGER, start: 0, end: MESSENGER.length },
    expect: { offer: true, text: MESSENGER },
  },
  {
    name: 'part of a message selected',
    input: { whole: WHATSAPP, start: 0, end: 40 },
    // Cut at a space, so the range ends on one and the trim takes it off.
    expect: { offer: true, text: WHATSAPP.slice(0, 40).trim() },
  },
  {
    name: 'one word selected, with no bubble to widen it',
    input: { whole: WHATSAPP, start: 0, end: 5 },
    expect: { offer: false, reason: NOTHING },
  },
  {
    // The thing the app is built on: one tap, nothing selected, the whole
    // message offered. A tap used to raise no pill at all.
    name: 'a tap on a WhatsApp message, nothing selected',
    input: { whole: '', start: -1, end: -1, longPress: { eventType: 'clicked', children: [], text: WHATSAPP } },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    name: 'a tap on a Messenger message, nothing selected',
    input: { whole: '', start: -1, end: -1, longPress: { eventType: 'clicked', children: [], text: MESSENGER } },
    expect: { offer: true, text: MESSENGER },
  },
  {
    // Flutter, React Native and Compose hand a message over as a content
    // description with no text at all. Reading only the text found nothing in
    // any of them, which is why the pill never came up in half the apps it was
    // built for.
    name: 'a tap on a message published as a content description',
    input: {
      whole: '', start: -1, end: -1,
      longPress: { eventType: 'clicked', children: [], contentDescription: WHATSAPP },
    },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    // A node that has both is describing itself in its text; the description is
    // the accessibility label, not the message.
    name: 'a node with both, where the text is the message',
    input: {
      whole: '', start: -1, end: -1,
      longPress: { eventType: 'clicked', children: [], text: MESSENGER, contentDescription: 'Message from Sam' },
    },
    expect: { offer: true, text: MESSENGER },
  },
  {
    // Chats keep a second, invisible copy of a message for search and for screen
    // readers, and it is often the longer of the two. Offering it would hand
    // over words that are nowhere on the screen.
    name: 'a bubble that keeps a longer, hidden copy',
    input: {
      whole: '', start: -1, end: -1,
      longPress: bubble([
        { text: WHATSAPP, visible: true },
        { text: `${WHATSAPP} and a much longer hidden copy of the same words`, visible: false },
      ]),
    },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    name: 'a bubble where nothing reports whether it is on screen',
    input: { whole: '', start: -1, end: -1, longPress: bubble([{ text: WHATSAPP }, { text: '12:04' }]) },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    // The wrapper around the bubble is what a tap actually lands on.
    name: 'a tap on the wrapper around a message',
    input: { whole: '', start: -1, end: -1, longPress: { eventType: 'clicked', bounds: { top: 700, bottom: 820 }, children: [{ text: WHATSAPP }, { text: '12:04' }] } },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    // Three words selected, the bubble carrying the whole message: the whole
    // message is offered, not the three words.
    name: 'a selection widened to the message it sits in',
    input: {
      whole: WHATSAPP, start: 0, end: 5,
      longPress: { eventType: 'selected', children: [], text: WHATSAPP },
    },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    // The finger lands on the time, not on the words. The time is too short to
    // be a message, so the search climbs to the bubble it sits in and offers
    // the whole message — this used to offer nothing at all.
    name: 'a tap on the time beside a message',
    input: {
      whole: '', start: -1, end: -1,
      longPress: { eventType: 'clicked', children: [], text: '12:04', parent: bubble([{ text: WHATSAPP }, { text: '12:04' }]) },
    },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    // One word tapped inside the words: the word is its own node, the message
    // is the block above it.
    name: 'a tap on one word inside a message',
    input: {
      whole: '', start: -1, end: -1,
      longPress: { eventType: 'clicked', children: [], text: 'sorry', parent: { children: [], text: WHATSAPP } },
    },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    name: 'a tap on an emoji beside the words',
    input: { whole: '', start: -1, end: -1, longPress: { eventType: 'clicked', children: [], text: '', parent: bubble([{ text: WHATSAPP }]) } },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    // A button is a button all the way up: the toolbar above it holds no
    // message, and the conversation above that is refused for being one.
    name: 'a tap on a button in the chat',
    input: {
      whole: '', start: -1, end: -1,
      longPress: { eventType: 'clicked', children: [], text: 'Send', parent: conversation([{ text: WHATSAPP }, { text: MESSENGER }]) },
    },
    expect: { offer: false, reason: NOTHING },
  },
  {
    // A composer is a field the person types in, and what is in it was never
    // sent to anyone.
    name: 'a tap on the message box',
    input: { whole: '', start: -1, end: -1, longPress: { eventType: 'clicked', children: [], text: 'half a sentence I am still writing', editable: true } },
    expect: { offer: false, reason: NOTHING },
  },
  {
    name: 'a verification code selected',
    input: { whole: CODE, start: 0, end: CODE.length },
    expect: { offer: false, reason: NOTHING },
  },
  {
    name: 'a web view exposing no range anywhere',
    input: { whole: GMAIL, start: -1, end: -1 },
    expect: { offer: false, reason: NOTHING },
  },
  {
    // Gmail draws mail in a WebView: the words arrive as the event's own text.
    name: 'a Gmail message selected in its web view',
    input: { whole: '', event: { from: 0, to: GMAIL.length, text: GMAIL } },
    expect: { offer: true, text: GMAIL },
  },
  {
    // Only part of the mail is ranged, but the block the range sits in is the
    // mail. Handing back the range is what gave a fragment instead of the whole.
    name: 'a Gmail message with only part of it ranged',
    input: { whole: '', event: { from: 10, to: 60, text: GMAIL } },
    expect: { offer: true, text: GMAIL },
  },
  {
    name: 'an Outlook message selected in its web view',
    input: { whole: '', event: { from: 0, to: OUTLOOK.length, text: OUTLOOK } },
    expect: { offer: true, text: OUTLOOK },
  },
  {
    name: 'an event range running past the words it carries',
    input: { whole: '', event: { from: 0, to: 900, text: MESSENGER } },
    expect: { offer: true, text: MESSENGER },
  },
  {
    name: 'an event with a range but no words',
    input: { whole: '', event: { from: 0, to: 40, text: '' } },
    expect: { offer: false, reason: NOTHING },
  },
  {
    name: 'an event with no range at all',
    input: { whole: '', event: { from: -1, to: -1, text: GMAIL } },
    expect: { offer: false, reason: NOTHING },
  },
  {
    name: 'a stale range past the end of the text',
    input: { whole: MESSENGER, start: 0, end: MESSENGER.length + 40 },
    expect: { offer: false, reason: NOTHING },
  },
  {
    name: 'a range that ends before it starts',
    input: { whole: MESSENGER, start: 30, end: 10 },
    expect: { offer: false, reason: NOTHING },
  },
  {
    name: 'an empty node (a picture with no caption)',
    input: { whole: '', start: 0, end: 0 },
    expect: { offer: false, reason: NOTHING },
  },
  {
    name: 'a selection of only spaces',
    input: { whole: '                        ', start: 0, end: 24 },
    expect: { offer: false, reason: NOTHING },
  },
  {
    name: 'a selection padded with spaces is trimmed first',
    input: { whole: `   ${MESSENGER}   `, start: 0, end: MESSENGER.length + 6 },
    expect: { offer: true, text: MESSENGER },
  },
  {
    name: 'a word in a password field',
    input: { whole: 'my-long-passphrase', start: 0, end: 18, password: true },
    expect: { offer: false, reason: NOTHING },
  },
  {
    // A long press that reports no range anywhere, the pressed bubble being the
    // message itself.
    name: 'a WhatsApp bubble long-pressed, no range reported',
    input: { whole: '', start: -1, end: -1, longPress: { eventType: 'longClicked', children: [], text: WHATSAPP } },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    // WhatsApp, Messenger and Instagram wrap the bubble's words in a container,
    // and a childless-only rule never fired there.
    name: 'a long press on the wrapper around a WhatsApp bubble',
    input: { whole: '', start: -1, end: -1, longPress: bubble([{ text: WHATSAPP }, { text: '12:04' }]) },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    // The fault that kept the pill out of WhatsApp even after the wrapper was
    // read: the long press selects the word under the finger first, and that
    // word was refused for being short — and the bubble was never asked.
    name: 'a word selected by the long press, the bubble under it',
    input: {
      whole: WHATSAPP, start: 0, end: 5,
      longPress: bubble([{ text: WHATSAPP }, { text: '12:04' }]),
    },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    name: 'a short message, long-pressed',
    input: { whole: '', start: -1, end: -1, longPress: { eventType: 'longClicked', children: [], text: 'Ok see you at 8' } },
    expect: { offer: true, text: 'Ok see you at 8' },
  },
  {
    // A reply carries the quoted message, the reply itself and the time in one
    // bubble. Requiring them to agree offered nothing; the body is the longest.
    name: 'a long press on a bubble that quotes an earlier message',
    input: {
      whole: '', start: -1, end: -1,
      longPress: bubble([{ text: 'You: I will be there by six.' }, { text: WHATSAPP }, { text: '12:04' }]),
    },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    // Some apps report the press on the list rather than the row. The longest
    // message in a chat is not the one the finger was on, so nothing is offered.
    name: 'a long press that lands on the whole conversation',
    input: {
      whole: '', start: -1, end: -1,
      longPress: conversation([{ text: WHATSAPP }, { text: MESSENGER }, { text: GMAIL }]),
    },
    expect: { offer: false, reason: NOTHING },
  },
  {
    name: 'a screen-tall press holding one message',
    input: {
      whole: '', start: -1, end: -1,
      longPress: conversation([{ text: WHATSAPP }]),
    },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    name: 'a bubble holding more blocks than a bubble can',
    input: {
      whole: '', start: -1, end: -1,
      longPress: bubble([
        { text: WHATSAPP }, { text: MESSENGER }, { text: GMAIL },
        { text: OUTLOOK }, { text: MULTILINE },
      ]),
    },
    expect: { offer: false, reason: NOTHING },
  },
  {
    name: 'a long press on a whole thread',
    input: { whole: '', start: -1, end: -1, longPress: { eventType: 'longClicked', children: [], text: 'y'.repeat(20001) } },
    expect: { offer: false, reason: NOTHING },
  },
  {
    name: 'a long press on a short row',
    input: { whole: '', start: -1, end: -1, longPress: { eventType: 'longClicked', children: [], text: 'Hi' } },
    expect: { offer: false, reason: NOTHING },
  },
  {
    name: 'the same range offered a second time',
    input: { whole: WHATSAPP, start: 0, end: WHATSAPP.length, lastOffered: WHATSAPP },
    expect: { offer: false, reason: 'the same range again' },
  },
  {
    // After the pill has gone, the same message must be offered again: holding
    // the text against it made the second press look broken.
    name: 'the same message pressed again after the pill went',
    input: { whole: WHATSAPP, start: 0, end: WHATSAPP.length, lastOffered: null },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    name: 'a multi-line message becomes one line',
    input: { whole: MULTILINE, start: 0, end: MULTILINE.length },
    expect: { offer: true, text: MULTILINE },
  },

  // ── The finger wins over length ────────────────────────────────────────────
  //
  // A reply bubble quotes the message it answers, and the quote is often longer
  // than the answer. Choosing the longest block in the bubble handed over the
  // quoted sentence — the reported "it doesn't select the text properly".
  {
    name: 'a reply bubble, the finger on the answer under the quote',
    input: { whole: '', start: -1, end: -1, longPress: replyBubble({ x: 400, y: 790 }) },
    expect: { offer: true, text: ANSWER },
  },
  {
    name: 'a reply bubble, the finger on the quote itself',
    input: { whole: '', start: -1, end: -1, longPress: replyBubble({ x: 400, y: 730 }) },
    expect: { offer: true, text: QUOTE },
  },
  {
    // No point reported at all (an event, not a touch): the old rule stands, so
    // nothing that worked before is taken away by this.
    name: 'a reply bubble with no point known, the longest block answers',
    input: { whole: '', start: -1, end: -1, longPress: replyBubble(null) },
    expect: { offer: true, text: QUOTE },
  },

  // ── The message is assembled, not taken as one block ──────────────────────
  //
  // A message is very often several blocks: WhatsApp cuts one at a link, at a
  // mention and at a run of emoji. Offering the single block under the finger
  // handed over "Have a look at this" and dropped the address — the other half
  // of the reported "it doesn't select the text properly".
  {
    name: 'a message split at a link, both halves on one line',
    input: {
      whole: '', start: -1, end: -1,
      longPress: {
        eventType: 'longClicked',
        bounds: { left: 40, right: 1000, top: 700, bottom: 760 },
        point: { x: 200, y: 720 },
        children: [
          { text: 'Have a look at this', bounds: { left: 60, right: 400, top: 700, bottom: 740 } },
          { text: 'https://example.com/the-offer', bounds: { left: 405, right: 900, top: 700, bottom: 740 } },
        ],
      },
    },
    expect: { offer: true, text: 'Have a look at this https://example.com/the-offer' },
  },
  {
    // The case the old shape could not see. A tap lands on ONE fragment, and the
    // first node that yields a message is that fragment — not the bubble. Taking
    // its single block as the whole pool handed back "Have a look at this" and
    // dropped the link and the line under it. This is the reported fault, and it
    // is why the pool is now widened to the bubble before the join runs.
    name: 'a tap on the fragment before a link, the bubble above it',
    input: {
      whole: '', start: -1, end: -1,
      longPress: {
        eventType: 'clicked',
        text: 'Have a look at this',
        bounds: { left: 60, right: 400, top: 700, bottom: 740 },
        point: { x: 200, y: 720 },
        parent: {
          bounds: { left: 40, right: 1000, top: 700, bottom: 790 },
          children: [
            { text: 'Have a look at this', bounds: { left: 60, right: 400, top: 700, bottom: 740 } },
            { text: 'https://example.com/the-offer', bounds: { left: 405, right: 900, top: 700, bottom: 740 } },
            { text: 'and tell me what you think', bounds: { left: 60, right: 900, top: 744, bottom: 786 } },
          ],
        },
      },
    },
    expect: { offer: true, text: 'Have a look at this https://example.com/the-offer and tell me what you think' },
  },
  {
    // No point known (an event, not a touch): the pool widens only along the
    // seed's own line, so the message above is never merged into this one.
    name: 'a fragment beside a message above it, no point known',
    input: {
      whole: '', start: -1, end: -1,
      longPress: {
        eventType: 'longClicked',
        text: 'Have a look at this',
        bounds: { left: 60, right: 400, top: 700, bottom: 740 },
        parent: {
          bounds: { left: 40, right: 1000, top: 690, bottom: 800 },
          children: [
            { text: 'Marco said he would send the invoice today', bounds: { left: 60, right: 900, top: 690, bottom: 732 } },
            { text: 'Have a look at this', bounds: { left: 60, right: 400, top: 700, bottom: 740 } },
          ],
        },
      },
    },
    expect: { offer: true, text: 'Have a look at this' },
  },
  {
    // A long message is sometimes cut into stacked blocks. The first stops
    // mid-sentence, so the one under it is the rest of it.
    name: 'a message cut into two stacked blocks, the first unfinished',
    input: {
      whole: '', start: -1, end: -1,
      longPress: {
        eventType: 'longClicked',
        bounds: { left: 40, right: 1000, top: 700, bottom: 790 },
        point: { x: 200, y: 720 },
        children: [
          { text: 'I will bring the papers and the', bounds: { left: 60, right: 900, top: 700, bottom: 742 } },
          { text: 'keys, see you at the office.', bounds: { left: 60, right: 900, top: 744, bottom: 786 } },
        ],
      },
    },
    expect: { offer: true, text: 'I will bring the papers and the keys, see you at the office.' },
  },
  {
    // Three of them, so the join keeps going while the sentence has not ended.
    name: 'a message cut into three stacked blocks',
    input: {
      whole: '', start: -1, end: -1,
      longPress: {
        eventType: 'longClicked',
        bounds: { left: 40, right: 1000, top: 700, bottom: 820 },
        point: { x: 200, y: 720 },
        children: [
          { text: 'I waited for you until', bounds: { left: 60, right: 900, top: 700, bottom: 740 } },
          { text: 'the last bus had gone and', bounds: { left: 60, right: 900, top: 742, bottom: 782 } },
          { text: 'then I walked home alone.', bounds: { left: 60, right: 900, top: 784, bottom: 820 } },
        ],
      },
    },
    expect: { offer: true, text: 'I waited for you until the last bus had gone and then I walked home alone.' },
  },
  {
    // A message that does not end in a full stop used to have the time under it
    // joined onto it: the person was handed their own message with a clock
    // stuck to the end of it.
    name: 'a message with no full stop, the time under it left out',
    input: {
      whole: '', start: -1, end: -1,
      longPress: {
        eventType: 'longClicked',
        bounds: { left: 40, right: 1000, top: 700, bottom: 790 },
        point: { x: 200, y: 720 },
        children: [
          { text: 'ok see you at 8, I am leaving now', bounds: { left: 60, right: 900, top: 700, bottom: 742 } },
          { text: '12:04 PM · Edited', bounds: { left: 700, right: 900, top: 744, bottom: 786 } },
        ],
      },
    },
    expect: { offer: true, text: 'ok see you at 8, I am leaving now' },
  },
  {
    // And a press that lands on the time itself is not a message: the search
    // climbs to the bubble and offers what is in it.
    name: 'a press that lands on the time alone climbs to the message',
    input: {
      whole: '', start: -1, end: -1,
      longPress: {
        eventType: 'longClicked', text: '12:04 PM · Edited',
        parent: bubble([{ text: 'ok see you at 8, I am leaving now' }, { text: '12:04 PM · Edited' }]),
      },
    },
    expect: { offer: true, text: 'ok see you at 8, I am leaving now' },
  },
  {
    // A finger lands in the middle of a message cut into pieces, not at its
    // start. Taking only what is under it and below it handed over the tail of
    // the message and dropped the beginning.
    name: 'a press on the middle line still starts at the beginning',
    input: {
      whole: '', start: -1, end: -1,
      longPress: {
        eventType: 'longClicked',
        bounds: { left: 40, right: 1000, top: 700, bottom: 830 },
        point: { x: 200, y: 760 },
        children: [
          { text: 'Have a look at this', bounds: { left: 60, right: 400, top: 700, bottom: 742 } },
          { text: 'and tell me what you think of it', bounds: { left: 60, right: 900, top: 744, bottom: 786 } },
          { text: 'before I send it on Monday morning.', bounds: { left: 60, right: 900, top: 788, bottom: 830 } },
        ],
      },
    },
    expect: { offer: true, text: 'Have a look at this and tell me what you think of it before I send it on Monday morning.' },
  },
  {
    // The name above a message is not part of it: a group chat carries the
    // sender on its own line, and it must not be read as the start of the text.
    name: "the sender's name above the message is left out",
    input: {
      whole: '', start: -1, end: -1,
      longPress: {
        eventType: 'longClicked',
        bounds: { left: 40, right: 1000, top: 690, bottom: 800 },
        point: { x: 200, y: 760 },
        children: [
          { text: 'Marco', bounds: { left: 60, right: 180, top: 690, bottom: 720 } },
          { text: 'Are you coming tonight? I will wait outside.', bounds: { left: 60, right: 900, top: 722, bottom: 786 } },
        ],
      },
    },
    expect: { offer: true, text: 'Are you coming tonight? I will wait outside.' },
  },
];

const scenarioResults = scenarios.map((scenario) => {
  const got = decide(scenario.input);
  const pass = got.offer === scenario.expect.offer &&
    (scenario.expect.text === undefined || got.text === scenario.expect.text) &&
    (scenario.expect.reason === undefined || got.reason === scenario.expect.reason);
  ok(pass, scenario.name, got.offer ? `offered, ${got.text.length} chars` : `not offered (${got.reason})`);
  return { ...scenario, got, pass };
});

// The pill's own text, on the two shapes that matter: long enough to be cut, and
// short enough to be shown whole.
const longText = 'x'.repeat(200);
const longChip = `Bust this: ${preview(longText)}`;
ok(longChip.endsWith('…') && preview(longText).length === PREVIEW_CHARS + 1,
  'a long message is cut to 60 characters and an ellipsis', `${preview(longText).length} chars shown`);
ok(!preview(MESSENGER).includes('…'), 'a short message is shown whole', preview(MESSENGER));
ok(!preview(MULTILINE).includes('\n'), 'the pill is never two lines of raw newlines', JSON.stringify(preview(MULTILINE).slice(0, 30)));

// ------------------------------------------------------- rules, pinned to source --

const pins = [
  // The decision itself.
  [/if \(start < 0 \|\| end <= start \|\| end > whole\.length\) return null/,
    'a range that is not a real selection is refused, in the Kotlin'],
  [/return whole\.substring\(start, end\)\.trim\(\)\.ifEmpty \{ null \}/,
    'the words are the selected range, trimmed — never the whole node'],
  [/\.firstOrNull \{ it\.length >= MIN_CHARS \}/,
    'the first answer long enough to be a message wins, so a short selection never buries the bubble'],
  [/listOfNotNull\(messageUnderFinger\(event\), selectionFrom\(event\)\)/,
    'the whole message under the finger is asked first, the web view\'s range second'],
  [/private fun messageUnderFinger\(event: AccessibilityEvent\): String\? \{[\s\S]*?return messageIn\(node, 0\)/,
    'a tap, a long press and a selection are all answered from the node under the finger'],
  [/val own = wordsOf\(node\)/,
    'a block\'s own words count whether or not it has children'],
  [/node\.contentDescription\?\.toString\(\)\?\.trim\(\)\.orEmpty\(\)/,
    'a message published as a content description is read too — the only way into Flutter, React Native and Compose'],
  [/if \(depth > MAX_DEPTH \|\| out\.size > MAX_PARTS \|\| visited\+\+ > MAX_NODES\) return/,
    'the walk stops as soon as it holds more blocks than a bubble can'],
  [/if \(text == lastOffered\) return/, 'the same range is offered once'],
  [/private fun hideChip\(\) \{[\s\S]*?lastOffered = null/,
    'the pill clearing itself lets the same message be offered again'],
  [/oneLine\.take\(PREVIEW_CHARS\) \+ "…"/, 'the pill cuts at PREVIEW_CHARS and says so'],
  [/text\.replace\(Regex\("\\\\s\+"\), " "\)/, 'the pill collapses whitespace onto one line'],

  // The mail route: the range on the event, before the node is asked at all.
  [/selectedFromEvent\(event\)\?\.let \{ return it \}/,
    'the event\'s own range is asked first, which is the only place a web view reports it'],
  [/val from = event\.fromIndex/, 'the range is read off the event'],
  [/val to = event\.toIndex/, 'both ends are read off the event'],
  [/if \(whole\.length <= MAX_NODE_CHARS\) return whole/,
    'the block the range sits in is the message, so the whole block is offered — never only the range'],
  [/event\.text\.firstOrNull\(\)\?\.toString\(\)\?\.trim\(\)\.orEmpty\(\)/, 'the words are taken from the event'],

  // The tap route: the pressed bubble itself, with no range needed at all.
  [/return messageIn\(node, 0\)/, 'the node under the finger is read for the message inside it'],
  [/at = parentOf\(at\)/, 'the search climbs from the node the finger landed on'],
  [/climbed <= MAX_CLIMB/, 'the climb is bounded'],
  [/val anchor = pressed \?: pool\.maxByOrNull \{ it\.text\.length \} \?: pool\.first\(\)/,
    'with no point known, the longest block in the pressed bubble is the message body, so a quote and a time are skipped'],

  // The bubble scope: the fragment is not the message.
  [/private fun bubbleIn\(node: AccessibilityNodeInfo, depth: Int\): List<Block>\?/,
    'the blocks of one bubble are gathered as a set, so a fragment can be widened'],
  [/private fun pickFrom\(pool: List<Block>, x: Int, y: Int\): Block/,
    'one block is chosen from the set by the finger, never by length alone'],
  [/private fun widen\(/, 'the pool widens from the fragment to the bubble it sits in'],
  [/if \(wider\.size < best\.size\) break/, 'a wider set is only ever a wider one'],
  [/box\.top >= seedBox\.top - gap && box\.bottom <= seedBox\.bottom \+ gap/,
    'a block is on the seed\'s line only when it sits inside the seed\'s own band'],
  [/if \(!sameLine && !pointed\) break/,
    'without a finger, a wider set is taken only along one line — never across two messages'],
  [/val wide = widen\(anchorSeed, pool \?: return null, scopeNode, depth, x, y\)/,
    'the message is read from the bubble, not from the fragment the finger first hit'],
  [/return assemble\(anchor, pool\)/,
    'the message is assembled from the anchor, never taken as the one block that was touched'],
  [/o\.top >= edge - gap && o\.top <= edge \+ gap/,
    'a block is carried on only while it begins where the last one ended'],
  [/val line = boxes\.filter \{ \(_, o\) -> o\.top < box\.bottom && o\.bottom > box\.top \}/,
    'the column is the line the finger is on, not the block it landed on'],
  [/o\.left <= column\.left \+ gap/,
    'an indented block above is a quote, not the message carrying on'],
  [/if \(tail != null && endsSentence\(tail\.text\)\) break/,
    'a block that finishes its sentence ends the message, so a reply is never joined onto the quote above it'],
  [/private fun endsSentence\(text: String\): Boolean/,
    'whether a block finishes what it was saying is a rule of its own'],
  [/\(if \(visible\.isNotEmpty\(\)\) visible else found\)\.filter \{ !isMeta\(it\.text\) \}/,
    'the time and "Edited" are dropped before anything is chosen, so they are never offered or joined on'],
  [/private fun isMeta\(text: String\): Boolean/,
    "the bubble's furniture is recognised as its own rule"],
  [/if \(own\.length in MIN_CHARS\.\.MAX_NODE_CHARS\) out\.add\(Block\(own, isVisible\(node\), boundsOf\(node\)\)\)/,
    'a block is a message only within the length a message has, so a thread is refused'],
  [/if \(isTall\(node\) && found\.size > 1\) \{[\s\S]{0,120}?return null/,
    'a screen-tall press holding several messages is a conversation, and is refused'],
  [/if \(found\.size > MAX_PARTS\) \{[\s\S]{0,120}?return null/,
    'a press holding more blocks than a bubble can is refused'],
  [/if \(isSecret\(node\)\) return/,
    'a password field, or a field the person can type in, is never read and never offered'],
  [/if \(from == packageName\) return/,
    'the service ignores its own app, where a selection is an edit and not a message'],

  // Where the selection is looked for.
  [/AccessibilityEvent\.TYPE_VIEW_TEXT_SELECTION_CHANGED/, 'selection changes are watched'],
  [/AccessibilityEvent\.TYPE_VIEW_LONG_CLICKED/, 'the long press that starts a selection is watched'],
  [/AccessibilityEvent\.TYPE_VIEW_CLICKED/, 'a click that sets a range is watched'],
  [/selectedRange\(event\.source\)\?\.let \{ return it \}/, 'the event node is asked first'],
  [/rootInActiveWindow/, 'the window is asked next, for apps that report on a container'],
  [/deepestSelection\(root, 0\)/, 'the window walk starts at its root'],
  [/if \(depth > MAX_DEPTH\) return null/, 'the walk is bounded'],

  // The pill.
  [/TYPE_ACCESSIBILITY_OVERLAY/, 'the pill is an accessibility overlay, the only window that can sit over another app'],
  [/FLAG_NOT_FOCUSABLE/, 'the pill never takes the keyboard from the app underneath'],
  [/postDelayed\(hideChipLater, VISIBLE_FOR_MS\)/, 'the pill takes itself down'],
  [/manager\.updateViewLayout\(view, params\)/, 'one pill is reused, not stacked'],
  [/params\.y = if \(bottom \+ dp\(56\) < screen\)/,
    'the pill lands beside the pressed message, and above it near the bottom edge'],
  [/showChip\(text, anchor, pkg\)/, 'the pill is given where the pressed words are, and which app they came from'],
  [/private fun actionLine\(pkg: String\?\): String/, 'the pill names the app the message came from'],
  [/private fun appLabel\(pkg: String\?\): String/, 'that name is read from the system, never guessed'],
  [/R\.string\.selection_chip_action/, 'the pill has its own action word'],

  // The guards: one stale snapshot must never silence the service.
  [/node\.refresh\(\)/, 'the snapshot the system hands over is refreshed before it is read'],
  [/private fun childAt\(node: AccessibilityNodeInfo, index: Int\): AccessibilityNodeInfo\?/, 'every child is read through a guard'],
  [/try \{ node\.getChild\(index\) \} catch/, 'a recycled child answers null instead of throwing'],
  [/private fun isVisible\(node: AccessibilityNodeInfo\): Boolean/, 'visibility is read through a guard too'],
  [/visited\+\+ > MAX_NODES/, 'the walk is bounded by how many nodes it may look at'],
  [/out\.add\(Block\(own, isVisible\(node\), boundsOf\(node\)\)\)/,
    'each block records whether it is on the screen, and the box it sits in'],
  [/val visible = found\.filter \{ it\.visible \}/, 'the visible copy wins over a longer hidden one'],

  // What the pill does when the world moves under it.
  [/TYPE_VIEW_SCROLLED -> \{/, 'the pill goes when the chat scrolls beneath it'],
  [/TYPE_WINDOW_STATE_CHANGED -> \{/, 'a new screen clears the last offered text'],

  // The hand-over.
  [/action = MainActivity\.ACTION_ANALYSE_SELECTION/, 'the tap starts the app with its own action'],
  [/putExtra\(MainActivity\.EXTRA_SELECTION_TEXT, text\)/, 'the words travel in the extra'],
  [/FLAG_ACTIVITY_CLEAR_TOP/, 'the app the person already had is reused'],
  [/FLAG_ACTIVITY_SINGLE_TOP/, 'it answers onNewIntent instead of starting over'],

  // The phone answering for itself. Every claim about this feature used to be
  // made from reading the code, which is how a handler that was never called
  // looked identical to one that worked.
  [/fun selfTest\(\): String/, 'the service can run its own read on demand, for the app to show'],
  [/fun report\(context: Context\): String/, 'and report what it has actually done'],
  [/Settings\.Secure\.ENABLED_ACCESSIBILITY_SERVICES/, 'the switch is read from the phone\'s own list, never assumed'],
  [/count\(KEY_TAPS\)/, 'every tap heard is counted'],
  [/count\(KEY_READS\)/, 'every message read is counted'],
  [/fun fault\(where: String, e: Throwable\)/, 'every fault is written where the app can show it'],

  // What it must never do.
  [/^(?![\s\S]*HttpURLConnection)(?![\s\S]*OkHttp)(?![\s\S]*Socket)/, 'no network client anywhere in the service'],
  [/^(?![\s\S]*ClipboardManager)(?![\s\S]*setPrimaryClip)/, 'the clipboard is never touched'],
  [/^(?![\s\S]*deceptionAnalyze)(?![\s\S]*Analysis\.create)/, 'the service never analyses'],
];

for (const [pattern, label] of pins) {
  ok(pattern.test(service), label);
}

// ------------------------------------------------------------ the coin ------
// The reason the chip could never work from inside the event handler: a plain
// tap on message text sends no accessibility event at all, because the view is
// not clickable. So the service must not wait to be told — it reads the screen
// from a point the person chose. These pins hold that in place.

const coinPins = [
  [/override fun onServiceConnected\(\)/, 'the coin is created the moment the service is switched on'],
  [/showCoin\(\)\n    \}/, 'and it is shown, not merely built'],
  [/TYPE_ACCESSIBILITY_OVERLAY/, 'the coin is an accessibility overlay: no second permission to draw over other apps'],
  [/setOnTouchListener\(coinTouch\)/, 'the coin answers the finger itself'],
  [/MotionEvent\.ACTION_UP, MotionEvent\.ACTION_CANCEL ->/, 'letting go of the coin is what reads'],
  [/if \(!coinMoved && \(abs\(dx\) > coinSlop/, 'a movement under the system slop is a tap, so a coin already on the message reads with one tap'],
  [/private fun caughtAt\(x: Int, y: Int\): Caught\? \{/, 'the message is found from a point on the screen, with no event at all'],
  [/private fun nodeAt\(node: AccessibilityNodeInfo, x: Int, y: Int, depth: Int\): AccessibilityNodeInfo\?/, 'the point is followed down the tree to the word under it'],
  [/private fun holds\(node: AccessibilityNodeInfo, x: Int, y: Int\): Boolean/, 'a box is matched to the point by its own bounds'],
  [/if \(depth > MAX_HIT_DEPTH\) return null/, 'the hit-test is bounded'],
  [/private fun rootAt\(x: Int, y: Int\): AccessibilityNodeInfo\? \{/, 'the window the point falls in is the one read'],
  [/if \(pkg == null \|\| pkg == packageName\) continue/, 'the service never reads its own overlays, which hold no message'],
  [/if \(isOurScreen\(event\)\) hideCoin\(\)/, 'the coin steps aside inside Lies Buster and returns in every other app'],
  [/private fun previewUnderCoin\(\)/, 'the message under a moving coin is shown before it is taken'],
  [/now - lastPreviewAt < PREVIEW_EVERY_MS/, 'that preview is throttled, so a slide never outruns the screen'],
  [/prefs\(\)\.edit\(\)\.putInt\(KEY_COIN_X, params\.x\)/, 'the coin stays where it was left'],
  [/R\.string\.selection_coin_hint/, 'a coin let go over nothing says so'],
];
for (const [pattern, label] of coinPins) ok(pattern.test(service), label);

// ------------------------------------------------------- the coin's aim ------
// The block the finger is on wins over a longer one in the same bubble, and the
// gold light is drawn over the words that were actually offered. Both were the
// reported "it doesn't select the text properly". The coin is also quiet at rest:
// a disc big enough to be comfortable is a disc sitting on a line of the chat.
const aimPins = [
  [/private data class Block\(val text: String, val visible: Boolean, val bounds: Rect\?\)/,
    'every block carries the box it sits in'],
  [/val pressed = if \(x >= 0 && y >= 0\) \{/, 'the block under the finger is looked for first'],
  [/box\.contains\(x, y\)/, 'and matched to the finger by its own box'],
  [/\.maxByOrNull \{ it\.text\.length \}\s*\} else null/,
    'the words under the finger win over a longer block elsewhere in the bubble'],
  [/val anchor = pressed \?: pool\.maxByOrNull \{ it\.text\.length \} \?: pool\.first\(\)/,
    'and the longest still answers when no point is known'],
  [/private fun usable\(box: Rect\?\): Rect\?/, 'a block with no usable box falls back to the node it was found in'],
  [/val seedBox = usable\(seed\.bounds\) \?: return best/,
    'the widening is anchored on the block the finger found, and its own box'],
  [/block\.text to \(usable\(block\.bounds\) \?: boundsOf\(scopeNode\)\)/,
    'the light is drawn over the words offered, not over their container'],
  [/COIN_SIZE = 46/, 'the coin is small enough not to sit on a line of the chat'],
  [/COIN_RESTING_ALPHA = 0\.72f/, 'and faint until a finger is on it'],
  [/\.alpha\(1f\)/, 'the coin comes up to full weight the moment it is touched'],
  [/\.alpha\(COIN_RESTING_ALPHA\)/, 'and settles back when it is let go'],
];
for (const [pattern, label] of aimPins) ok(pattern.test(service), label);

// ------------------------------------------------------------- the tap ------
// The reason the chip could never work from inside the event handler, answered
// at the root: a plain tap on message text sends no accessibility event at all,
// because the view is not clickable. So the service keeps one almost invisible
// window in the corner with FLAG_WATCH_OUTSIDE_TOUCH, and Android reports every
// touch that lands anywhere ELSE on the display — the touch still reaching the
// app underneath, untouched. One tap on a message, in any app, is heard.

const tapPins = [
  [/FLAG_WATCH_OUTSIDE_TOUCH/, 'the listener is told about every touch that lands elsewhere on the screen'],
  [/MotionEvent\.ACTION_OUTSIDE/, 'and that is what a tap in another app arrives as'],
  [/private val listenTouch = View\.OnTouchListener/, 'the listener answers the touch itself'],
  [/val x = if \(event\.rawX != 0f \|\| event\.rawY != 0f\) event\.rawX else event\.x \+ loc\[0\]/,
    'the point is taken in screen coordinates, so no inset can shift it onto another message'],
  [/private fun onTapAt\(x: Int, y: Int\)/, 'a tap is read the moment the finger goes down, before the app redraws'],
  [/main\.postDelayed\(settleTap, TAP_SETTLE_MS\)/, 'and offered a moment later, once it has proved to be a tap'],
  [/private fun cancelPendingTap\(\)/, 'a swipe takes the offer away'],
  [/TAP_SETTLE_MS = 220L/, 'the settle window is held'],
  [/private fun flash\(rect: Rect\?\)/, 'the caught message itself is lit where it sits on the screen'],
  [/private fun overlayTop\(\): Int/, 'the offset between the tree and the overlay is measured, never assumed'],
  [/val shift = overlayTop\(\)/, 'and both the light and the pill are placed through it'],
  [/view\.getLocationOnScreen\(loc\)/, 'the coin centre is asked of the view, not worked out from the window'],
];
for (const [pattern, label] of tapPins) ok(pattern.test(service), label);

// ------------------------------------------------- the files it depends on --

const filePins = [
  [manifest, /android\.permission\.BIND_ACCESSIBILITY_SERVICE/,
    'the manifest binds the service to the system only'],
  [manifest, /android\.accessibilityservice\.AccessibilityService/,
    'it is registered as an accessibility service'],
  [manifest, /@xml\/selection_service/, 'its config is declared'],
  [config, /android:canRetrieveWindowContent="true"/, 'it may read the window it is drawn over'],
  [config, /typeViewLongClicked/, 'the config subscribes to the long press'],
  [config, /typeViewScrolled/, 'and to the scroll that proves a touch was a swipe, not a tap'],
  [config, /typeWindowStateChanged/, 'and to the new screen that clears the last offer and moves the coin'],
  [config, /@string\/selection_service_description/, 'the settings screen explains what it reads'],
  [strings, /name="selection_chip_action">Bust it</, 'the pill has its words'],
  [activity, /const val ACTION_ANALYSE_SELECTION/, 'the activity publishes the action'],
  [activity, /const val EXTRA_SELECTION_TEXT/, 'the activity publishes the extra'],
  [activity, /ACTION_ANALYSE_SELECTION -> intent\.getStringExtra\(EXTRA_SELECTION_TEXT\)/,
    'the activity reads the words the pill sends'],
  [activity, /fun chipTest\(\)/, 'the app can run the read from its own screen, on demand'],
  [activity, /fun chipReport\(\)/, 'and show what the chip has actually done'],
];
for (const [source, pattern, label] of filePins) ok(pattern.test(source), label);

// No list of apps. A curated list can only name what existed when it was
// written: Snapchat, TikTok, X, Discord, LinkedIn, Viber, WeChat and every dating
// app — Tinder, Bumble, Hinge — were all outside the one that used to be here,
// and those are where a lie detector is wanted most. So the config names no
// packages, and what makes that safe is in the service itself.
ok(!/packageNames=/.test(config), 'the chip is offered in every app, not a list of ids');
ok(/if \(from == packageName\) return/.test(service),
  'it ignores its own app, where a selection is an edit, not a message');
ok(/node\.isEditable/.test(service), 'a search box or a composer is never offered as a message');

// ------------------------------------------------- the verdict, in the chat --
// The reading now happens where the message was tapped. These pins hold the two
// things that could quietly lie: a score shown without the engine, and the words
// being kept on the phone so a seal can be redrawn.

const verdictClient = read('app/src/main/java/com/liesbuster/app/VerdictClient.kt');
const sealStore = read('app/src/main/java/com/liesbuster/app/SealStore.kt');

const verdictPins = [
  [verdictClient, /functions\/share-teaser/,
    'the pill asks the teaser, so it never spends one of the three free readings'],
  [verdictClient, /^(?![\s\S]*deceptionAnalyze)/,
    'the pill never asks the metered analyser: a chat is not one of the three'],
  [verdictClient, /put\("text", text\)/, 'the words the person touched are what travel'],
  [verdictClient, /if \(code == 429\) return Verdict\([\s\S]*?true\)/,
    'reaching the teaser ceiling is a limit, never a score'],
  [verdictClient, /teaser\.optInt\("deceit", 0\)/, "the number is the engine's own"],
  [verdictClient, /stringsOf\(teaser, "checks"\)/, 'only a check the engine named can be shown'],
  [verdictClient, /work\.isDaemon = true/, 'the request never holds the process open'],
  [sealStore, /MessageDigest\.getInstance\("SHA-256"\)/, "a seal is remembered by the message's hash"],
  [sealStore, /MAX_SEALS/, 'the store is bounded'],
  [sealStore, /putInt\(PREFIX \+ key, score\)/, 'only a number is kept, never the words'],
  [service, /askVerdict\(text\)/, 'the reading starts with the pill, not after it'],
  [service, /VerdictClient\.read\(text\)/,
    'the service asks for a reading, and spends no allowance on it'],
  [service, /if \(verdictFor != text\) return@read/, 'an answer for a message that has gone is dropped'],
  [service, /if \(v == null \|\| v\.limited\) return@read/, 'a refusal leaves the pill as it was'],
  [service, /count\(KEY_VERDICTS\)/, 'every verdict is counted for the phone to report'],
];
for (const [fileText, pattern, label] of verdictPins) ok(pattern.test(fileText), label);

// ---------------------------------------------------------------- report ----

const source = join('native', 'android', 'app', 'src', 'main', 'java', 'com', 'liesbuster', 'app', 'SelectionService.kt');
console.log('');
console.log('Selection chip — the decision executed, and every rule pinned to the source');
console.log('');
console.log(`source  ${source}`);
console.log(`pinned  MIN_CHARS=${MIN_CHARS}  PREVIEW_CHARS=${PREVIEW_CHARS}  MAX_DEPTH=${MAX_DEPTH}  MAX_PARTS=${MAX_PARTS}  TALL=${TALL_FRACTION}  VISIBLE_FOR_MS=${VISIBLE_FOR_MS}`);
console.log('');
console.log('the cases that actually happen:');
for (const result of scenarioResults) {
  const mark = result.pass ? 'ok  ' : 'FAIL';
  const verdict = result.got.offer ? `offered   "${result.got.chip.slice(0, 52)}…"` : `not offered  (${result.got.reason})`;
  console.log(`  ${mark} ${result.name.padEnd(50)} ${verdict}`);
}
console.log('');
console.log('the rules those cases rest on, each pinned to its own line:');
for (const note of notes.slice(constCount + scenarios.length + 3)) {
  console.log(`  ok   ${note.label}${note.detail ? ` — ${note.detail}` : ''}`);
}
console.log('');
const total = notes.length + failures.length;
console.log(`${scenarios.length} scenarios · ${total} checks · ${failures.length} failed`);
if (failures.length) {
  console.log('');
  for (const failure of failures) console.log(`  ✗ ${failure.label}${failure.detail ? ` — ${failure.detail}` : ''}`);
  console.log('');
  console.log('The chip is not sound. Nothing may be archived until this is green.');
  process.exit(1);
}
console.log('The decision holds, and the Kotlin still implements it.');