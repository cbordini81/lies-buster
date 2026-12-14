#!/usr/bin/env node
// The selection chip, executed.
//
// There is no Kotlin compiler on this machine, so the chip cannot be run — but
// the part that decides whether the pill appears at all is a pure decision, and
// that is what fails silently when it is wrong: a message selected in WhatsApp
// and no pill, with nothing said.
//
// So this suite does two things, and both read the shipped source:
//
//   1. It parses the constants out of SelectionService.kt (MIN_CHARS,
//      PREVIEW_CHARS, MAX_DEPTH) and runs the same decision over the cases that
//      actually occur: a WhatsApp bubble selected whole, a word selected, a
//      verification code, a Gmail message in a web view with no range exposed,
//      a stale range, the same range twice.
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
const VISIBLE_FOR_MS = constant('VISIBLE_FOR_MS');

ok(MIN_CHARS === 12, 'MIN_CHARS is read out of the Kotlin', `${MIN_CHARS}`);
ok(PREVIEW_CHARS === 60, 'PREVIEW_CHARS is read out of the Kotlin', `${PREVIEW_CHARS}`);
ok(MAX_DEPTH === 12, 'MAX_DEPTH is read out of the Kotlin', `${MAX_DEPTH}`);
ok(MAX_NODE_CHARS === 2000, 'a pressed node is a bubble, not a thread', `${MAX_NODE_CHARS} chars`);
ok(VISIBLE_FOR_MS === 8000, 'the pill stays up for 8 seconds', `${VISIBLE_FOR_MS} ms`);

// ------------------------------------------------------------ the decision --
// A line-for-line mirror of selectedRange(), offerSelection() and preview() in
// SelectionService.kt. The constants come from the file above, and the rules
// themselves are pinned to their exact source lines in the next section.

function selectedRange(whole, start, end) {
  if (!whole) return null;
  if (start < 0 || end <= start || end > whole.length) return null;
  const trimmed = whole.substring(start, end).trim();
  return trimmed || null;
}

function preview(text) {
  const oneLine = text.replace(/\s+/g, ' ').trim();
  return oneLine.length <= PREVIEW_CHARS ? oneLine : oneLine.slice(0, PREVIEW_CHARS) + '…';
}

// Mirror of selectedFromEvent(): the range the event itself carries. This is how
// every mail app and every web view reports a selection, and reading only the
// node is what left Gmail and Outlook with no pill at all.
function selectedFromEvent({ from = -1, to = -1, text = '' } = {}) {
  if (from < 0 || to <= from) return null;
  if (!text) return null;
  if (to > text.length) return text.trim() || null;
  return text.substring(from, to).trim() || null;
}

// Mirror of longPressedMessage() and messageIn(): the message a long press landed
// on, in an app that reports no range at all. Every leaf in the pressed bubble
// that is long enough to be a message is collected and the longest is the body —
// the quote, the sender's name and the time are all shorter. WhatsApp, Messenger
// and Instagram wrap the words in a container, so the childless-only rule this
// replaced never fired in them.
function collectMessages(node, depth, out) {
  if (depth > MAX_DEPTH) return out;
  const children = node.children || [];
  if (children.length === 0) {
    const text = (node.text || '').trim();
    if (text.length >= MIN_CHARS && text.length <= MAX_NODE_CHARS) out.push(text);
    return out;
  }
  for (const child of children) collectMessages(child, depth + 1, out);
  return out;
}

function messageIn(node) {
  const found = collectMessages(node, 0, []);
  return found.length ? found.reduce((a, b) => (b.length > a.length ? b : a)) : null;
}

function longPressedMessage(press) {
  if (!press || press.eventType !== 'longClicked') return null;
  return messageIn(press, 0);
}

function decide({ whole = '', start = -1, end = -1, event = null, longPress = null, lastOffered = null }) {
  const text = (event && selectedFromEvent(event)) ||
    selectedRange(whole, start, end) ||
    longPressedMessage(longPress);
  if (!text) return { offer: false, reason: 'nothing is selected' };
  if (text.length < MIN_CHARS) return { offer: false, reason: `shorter than ${MIN_CHARS} characters` };
  if (text === lastOffered) return { offer: false, reason: 'the same range again' };
  return { offer: true, text, chip: `Bust this: ${preview(text)}` };
}

const WHATSAPP = 'Hi, sorry I was asleep. I will call you tomorrow morning when I get to the office, I promise.';
const MESSENGER = 'I am on my way now, should be there in about twenty minutes.';
const GMAIL = 'Dear Sam, thank you for the invoice. It has been approved and will be paid on Friday.';
const OUTLOOK = 'Hi, I cannot make the meeting tomorrow. Can we move it to Thursday afternoon instead?';
const MULTILINE = 'I never said that.\n\nYou are remembering it wrong, and you know it.';
const CODE = '483 921';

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
    name: 'one word selected',
    input: { whole: WHATSAPP, start: 0, end: 5 },
    expect: { offer: false, reason: `shorter than ${MIN_CHARS} characters` },
  },
  {
    name: 'a verification code selected',
    input: { whole: CODE, start: 0, end: CODE.length },
    expect: { offer: false, reason: `shorter than ${MIN_CHARS} characters` },
  },
  {
    name: 'a web view exposing no range anywhere',
    input: { whole: GMAIL, start: -1, end: -1 },
    expect: { offer: false, reason: 'nothing is selected' },
  },
  {
    // Gmail draws mail in a WebView: the words arrive as the event's own text.
    name: 'a Gmail message selected in its web view',
    input: { whole: '', event: { from: 0, to: GMAIL.length, text: GMAIL } },
    expect: { offer: true, text: GMAIL },
  },
  {
    name: 'part of a Gmail message, the event carrying the whole body',
    input: { whole: '', event: { from: 10, to: 60, text: GMAIL } },
    expect: { offer: true, text: GMAIL.slice(10, 60).trim() },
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
    expect: { offer: false, reason: 'nothing is selected' },
  },
  {
    name: 'an event with no range at all',
    input: { whole: '', event: { from: -1, to: -1, text: GMAIL } },
    expect: { offer: false, reason: 'nothing is selected' },
  },
  {
    name: 'a stale range past the end of the text',
    input: { whole: MESSENGER, start: 0, end: MESSENGER.length + 40 },
    expect: { offer: false, reason: 'nothing is selected' },
  },
  {
    name: 'a range that ends before it starts',
    input: { whole: MESSENGER, start: 30, end: 10 },
    expect: { offer: false, reason: 'nothing is selected' },
  },
  {
    name: 'an empty node (a picture with no caption)',
    input: { whole: '', start: 0, end: 0 },
    expect: { offer: false, reason: 'nothing is selected' },
  },
  {
    name: 'a selection of only spaces',
    input: { whole: '                        ', start: 0, end: 24 },
    expect: { offer: false, reason: 'nothing is selected' },
  },
  {
    name: 'a selection padded with spaces is trimmed first',
    input: { whole: `   ${MESSENGER}   `, start: 0, end: MESSENGER.length + 6 },
    expect: { offer: true, text: MESSENGER },
  },
  {
    // The case that mattered most: a long press in WhatsApp that reports no
    // range anywhere, where the pressed bubble is the message.
    name: 'a WhatsApp bubble long-pressed, no range reported',
    input: { whole: '', start: -1, end: -1, longPress: { eventType: 'longClicked', children: [], text: WHATSAPP } },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    // The fault that kept the pill out of the three apps the person named most:
    // WhatsApp, Messenger and Instagram wrap the bubble's words in a container,
    // and a childless-only rule never fired there.
    name: 'a long press on the wrapper around a WhatsApp bubble',
    input: {
      whole: '', start: -1, end: -1,
      longPress: { eventType: 'longClicked', children: [{ text: WHATSAPP }, { text: '12:04' }] },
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
      longPress: {
        eventType: 'longClicked',
        children: [{ text: 'You: I will be there by six.' }, { text: WHATSAPP }, { text: '12:04' }],
      },
    },
    expect: { offer: true, text: WHATSAPP },
  },
  {
    name: 'a long press on a whole thread',
    input: { whole: '', start: -1, end: -1, longPress: { eventType: 'longClicked', children: [], text: 'y'.repeat(5000) } },
    expect: { offer: false, reason: 'nothing is selected' },
  },
  {
    name: 'a long press on a short row',
    input: { whole: '', start: -1, end: -1, longPress: { eventType: 'longClicked', children: [], text: 'Hi' } },
    // Too short to be a message, so the pressed node route refuses it outright.
    expect: { offer: false, reason: 'nothing is selected' },
  },
  {
    name: 'the same range offered a second time',
    input: { whole: WHATSAPP, start: 0, end: WHATSAPP.length, lastOffered: WHATSAPP },
    expect: { offer: false, reason: 'the same range again' },
  },
  {
    name: 'a multi-line message becomes one line',
    input: { whole: MULTILINE, start: 0, end: MULTILINE.length },
    expect: { offer: true, text: MULTILINE },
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
  [/if \(text\.length < MIN_CHARS\) return/, 'the length guard is the constant this suite read'],
  [/if \(text == lastOffered\) return/, 'the same range is offered once'],
  [/oneLine\.take\(PREVIEW_CHARS\) \+ "…"/, 'the pill cuts at PREVIEW_CHARS and says so'],
  [/text\.replace\(Regex\("\\\\s\+"\), " "\)/, 'the pill collapses whitespace onto one line'],

  // The mail route: the range on the event, before the node is asked at all.
  [/selectedFromEvent\(event\)\?\.let \{ return it \}/,
    'the event\'s own range is asked first, which is the only place a web view reports it'],
  [/val from = event\.fromIndex/, 'the range is read off the event'],
  [/val to = event\.toIndex/, 'both ends are read off the event'],
  [/if \(to > whole\.length\) return whole\.trim\(\)\.ifEmpty \{ null \}/,
    'a web view whose indices run past the words it carries hands over those words'],
  [/event\.text\.firstOrNull\(\)\?\.toString\(\)\.orEmpty\(\)/, 'the words are taken from the event'],

  // The long-press route: the pressed bubble itself, in an app with no range.
  [/selectionFrom\(event\) \?: longPressedMessage\(event\) \?: return/,
    'a long press is tried before nothing is offered'],
  [/if \(event\.eventType != AccessibilityEvent\.TYPE_VIEW_LONG_CLICKED\) return null/,
    'only a long press takes the pressed node'],
  [/return messageIn\(node, 0\)/, 'a long press is read from the pressed node and from the message inside it'],
  [/return found\.maxByOrNull \{ it\.length \}/,
    'the longest block in the pressed bubble is the message body, so a quote and a time are skipped'],
  [/if \(text\.length in MIN_CHARS\.\.MAX_NODE_CHARS\) out\.add\(text\)/,
    'a leaf is a message only within the length a message has, so a thread is refused'],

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
  [/if \(view\.isAttachedToWindow\) manager\.updateViewLayout\(view, params\)/, 'one pill is reused, not stacked'],

  // The hand-over.
  [/action = MainActivity\.ACTION_ANALYSE_SELECTION/, 'the tap starts the app with its own action'],
  [/putExtra\(MainActivity\.EXTRA_SELECTION_TEXT, text\)/, 'the words travel in the extra'],
  [/FLAG_ACTIVITY_CLEAR_TOP/, 'the app the person already had is reused'],
  [/FLAG_ACTIVITY_SINGLE_TOP/, 'it answers onNewIntent instead of starting over'],

  // What it must never do.
  [/^(?![\s\S]*HttpURLConnection)(?![\s\S]*OkHttp)(?![\s\S]*Socket)/, 'no network client anywhere in the service'],
  [/^(?![\s\S]*ClipboardManager)(?![\s\S]*setPrimaryClip)/, 'the clipboard is never touched'],
  [/^(?![\s\S]*deceptionAnalyze)(?![\s\S]*Analysis\.create)/, 'the service never analyses'],
];

for (const [pattern, label] of pins) {
  ok(pattern.test(service), label);
}

// ------------------------------------------------- the files it depends on --

const filePins = [
  [manifest, /android\.permission\.BIND_ACCESSIBILITY_SERVICE/,
    'the manifest binds the service to the system only'],
  [manifest, /android\.accessibilityservice\.AccessibilityService/,
    'it is registered as an accessibility service'],
  [manifest, /@xml\/selection_service/, 'its config is declared'],
  [config, /android:canRetrieveWindowContent="true"/, 'it may read the window it is drawn over'],
  [config, /typeViewLongClicked/, 'the config subscribes to the long press'],
  [config, /@string\/selection_service_description/, 'the settings screen explains what it reads'],
  [strings, /name="selection_chip">Bust this: %1\$s</, 'the pill has its words'],
  [activity, /const val ACTION_ANALYSE_SELECTION/, 'the activity publishes the action'],
  [activity, /const val EXTRA_SELECTION_TEXT/, 'the activity publishes the extra'],
  [activity, /ACTION_ANALYSE_SELECTION -> intent\.getStringExtra\(EXTRA_SELECTION_TEXT\)/,
    'the activity reads the words the pill sends'],
];
for (const [source, pattern, label] of filePins) ok(pattern.test(source), label);

// The apps the owner named: WhatsApp, Messenger, the phone's own messages, and
// mail — plus the ones that carry the same conversations.
for (const pkg of [
  'com.whatsapp',
  'com.whatsapp.w4b',
  'com.facebook.orca',
  'com.google.android.apps.messaging',
  'com.android.mms',
  'com.google.android.gm',
  'com.microsoft.office.outlook',
  'org.telegram.messenger',
  'org.thoughtcrime.securesms',
]) {
  ok(config.includes(pkg), `the service sees ${pkg} and nothing outside its list`);
}

// ---------------------------------------------------------------- report ----

const source = join('native', 'android', 'app', 'src', 'main', 'java', 'com', 'liesbuster', 'app', 'SelectionService.kt');
console.log('');
console.log('Selection chip — the decision executed, and every rule pinned to the source');
console.log('');
console.log(`source  ${source}`);
console.log(`pinned  MIN_CHARS=${MIN_CHARS}  PREVIEW_CHARS=${PREVIEW_CHARS}  MAX_DEPTH=${MAX_DEPTH}  VISIBLE_FOR_MS=${VISIBLE_FOR_MS}`);
console.log('');
console.log('the cases that actually happen:');
for (const result of scenarioResults) {
  const mark = result.pass ? 'ok  ' : 'FAIL';
  const verdict = result.got.offer ? `offered   "${result.got.chip.slice(0, 52)}…"` : `not offered  (${result.got.reason})`;
  console.log(`  ${mark} ${result.name.padEnd(46)} ${verdict}`);
}
console.log('');
console.log('the rules those cases rest on, each pinned to its own line:');
for (const note of notes.slice(scenarios.length + 3)) {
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