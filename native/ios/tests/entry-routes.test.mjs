#!/usr/bin/env node
// The four ways a message reaches Lies Buster on an iPhone, each walked from the
// screen the person touches to the box the words end up in.
//
// This is not a restatement of the other suites. Those check one piece each — the
// share link, the activation rule, the keyboard's offer. This one asks the only
// question that matters to a person holding the phone: for THIS route, is every
// link in the chain present, and what does it cost them in taps?
//
// Two things it pins that nothing else did:
//
//   · the pasteboard permission. Since iOS 16 an app that reads the clipboard
//     without the person pasting is shown "Allow Paste" first, and a refused
//     read returns nil. Every route that touches the board is checked for the
//     nil guard, so a refused read is a quiet "nothing offered", never a crash
//     and never an empty box.
//   · which routes avoid that prompt entirely, because that is what decides the
//     order they should be recommended in.
//
//     node tests/entry-routes.test.mjs

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const IOS = join(HERE, '..');
const APP = join(IOS, '..', '..');

const read = (path) => readFileSync(path, 'utf8');

const app = read(join(IOS, 'App.swift'));
const shareVC = read(join(IOS, 'ShareViewController.swift'));
const actionVC = read(join(IOS, 'ShareActionViewController.swift'));
const keyboard = read(join(IOS, 'Keyboard/KeyboardViewController.swift'));
const intent = read(join(IOS, 'BustIntent.swift'));
const handoff = read(join(IOS, 'ShareHandoff.swift'));
const plist = read(join(IOS, 'ShareExtension-Info.plist'));
const kbPlist = read(join(IOS, 'Keyboard/Keyboard-Info.plist'));
const project = read(join(IOS, 'project.yml'));

const webHandoff = read(join(APP, 'src/lib/shareHandoff.js'));
const home = read(join(APP, 'src/pages/Home.jsx'));
const desktop = read(join(APP, 'src/components/analyze/AnalyzeDesktop.jsx'));
const offer = read(join(APP, 'src/components/ReturnPasteOffer.jsx'));
const pasteButton = read(join(APP, 'src/components/PasteMessageButton.jsx'));
const iosPaste = read(join(APP, 'src/lib/iosPaste.js'));

let passed = 0;
const failures = [];

// Every check is printed as it runs, in the same `ok  …` form the pre-flight
// counts. Printed rather than tallied: a suite that quietly checked nothing
// looked exactly like one that checked everything, and the gate's own counter
// could not tell them apart.
// `detail` is what was actually looked for, and it is printed only when the
// check fails. Attached to a passing line it read "ok … — missing: X", which is
// a proof that argues against itself.
function ok(condition, message, detail) {
  if (condition) {
    passed += 1;
    console.log(`  ok  ${message}`);
  } else {
    failures.push(detail ? `${message} — ${detail}` : message);
  }
}

function section(title) {
  console.log('');
  console.log(`── ${title}`);
}

function has(source, needle, message) {
  ok(source.includes(needle), message, `missing: ${needle}`);
}

function lacks(source, needle, message) {
  ok(!source.includes(needle), message, `found: ${needle}`);
}

// The body of one function, up to the next declaration at the same indent. Used
// so a claim about a path is a claim about that path only, not about the file.
function body(source, signature) {
  const start = source.indexOf(signature);
  if (start === -1) return '';
  const rest = source.slice(start + signature.length);
  const end = rest.search(/\n    (?:@objc )?(?:private |public )?(?:override )?func |\n    override func |\n}\n/);
  return end === -1 ? rest : rest.slice(0, end);
}

const routes = [];

// ─────────────────────────────────────────── 1. the share sheet ─────────────
{
  const name = 'Share sheet';
  section('1. Share sheet — long-press a message → Share → Lies Buster');
  const before = passed;

  // iOS lists the entry.
  // The shipped plist is XML, so its quotes are real ones; project.yml escapes
  // them. Reading the file is what makes this a check on what iOS is given.
  has(plist, 'UTI-CONFORMS-TO "public.text"', 'the rule accepts text');
  has(plist, 'UTI-CONFORMS-TO "public.image"', 'the rule accepts an image with a caption');
  has(plist, 'attributedContentText', 'the rule accepts words carried in the item itself');

  // The extension reads the words.
  has(shareVC, 'loadItem(forTypeIdentifier', 'reads the first way in');
  has(shareVC, 'loadDataRepresentation', 'reads the second way in, for a provider that serves only bytes');
  has(shareVC, 'attributedContentText', 'falls back to the caption');
  has(shareVC, 'conforms(to: .plainText)', 'matches text by conformance, not one exact identifier');
  has(shareVC, 'asyncAfter(deadline: .now() + 6)', 'gives a silent provider six seconds, then says what it has');

  // It hands over by itself, once, and never through the clipboard.
  has(shareVC, 'autoOpenIfReady()', 'opens the app without a second tap');
  has(shareVC, 'ShareLink.url(for: text)', 'carries the message in the link');
  // A message longer than the link can carry has to be asked about, not dropped.
  // ShareLink.url(for:) hands back the bare link for anything over the ceiling,
  // so opening the app regardless shows an empty box with the message gone. The
  // keyboard and the intent both ask; neither share screen did, and no check
  // read them, so a long message was lost in silence.
  has(shareVC, 'ShareLink.overLimit', 'asks whether the message fits the link');
  has(shareVC, '!overLimit', 'and does not open the app on one it cannot carry');
  has(actionVC, 'ShareLink.overLimit', 'the action entry asks the same question');
  // It never READS the board — that is what raised iOS's paste question on
  // arrival. A write behind an explicit tap is the Copy the button promises.
  ok(
    !/UIPasteboard\.general\.string\s*(?!\s*=)/.test(shareVC),
    'the extension never reads the clipboard: the share is the only carrier'
  );
  has(shareVC, 'application.open(url, options: [:])', 'launches through UIApplication, the only call that answers');

  // The app receives it, on every way a link can arrive.
  has(app, 'open url: URL', 'answers a link while running');
  has(app, 'scene(_ scene: UIScene, openURLContexts', 'answers a link in a scene');
  has(app, 'launchOptions?[.url]', 'answers a link that launched the app');
  has(app, 'ShareLink.text(from: url)', 'reads the message with the same function that wrote it');

  // The page takes it, on both layouts.
  has(webHandoff, 'window.__lbSharedText', 'the page exposes the handoff');
  has(home, 'takeSharedText()', 'the analyser claims the staged text');
  has(home, 'setText(shared)', 'and puts it in the box');
  has(home, 'id="message-text"', 'the phone layout carries the box the shell can fill');
  has(desktop, 'id="message-text"', 'the desktop layout carries it too');
  has(desktop, 'value={text}', 'and renders the same state, so the text is visible');

  routes.push({
    name,
    carrier: 'the link',
    prompt: 'no',
    taps: '2–3',
    ok: passed - before,
  });
}

// ─────────────────────────────────────────── 2. the keyboard ────────────────
{
  const name = 'Keyboard';
  section('2. Keyboard — globe key → the copied message is on the gold chip');
  const before = passed;

  // Full access: the one switch that decides whether the pasteboard is readable
  // at all. Both files have to say so — the plist is regenerated from the yml.
  ok(
    /<key>RequestsOpenAccess<\/key>\s*<true\/>/.test(kbPlist),
    'the shipped keyboard asks for full access'
  );
  has(project, 'RequestsOpenAccess: true', 'and so does the file that regenerates that plist');
  lacks(project, 'RequestsOpenAccess: false', 'neither file turns it off');

  has(keyboard, 'hasFullAccess', 'the keyboard asks whether it was granted');
  has(keyboard, 'documentContextBeforeInput', 'reads the field it types into');
  has(keyboard, 'documentContextAfterInput', 'and the far side of the caret');
  has(keyboard, 'selectedText', 'takes a selection when there is one');
  has(keyboard, 'text.count >= 12', 'a code or one word is not a message');
  has(keyboard, 'ShareLink.overLimit', 'asks whether the message fits the link');
  has(keyboard, 'ShareLink.url(for:', 'hands over through the same link as the share sheet');
  has(keyboard, 'application.open(url, options: [:])', 'launches through UIApplication');
  has(keyboard, 'advanceToNextInputMode()', 'offers the way back to the other keyboards');

  // The offer, including the tick that makes it appear while the keyboard is
  // already on screen — which is when a message is actually copied.
  has(keyboard, 'Timer.scheduledTimer', 'watches the clipboard while it is on screen');
  has(keyboard, 'private func clipboardTick()', 'the tick exists');
  has(keyboard, 'changeCount != lastClipboardChange', 'and only acts when the board changed');
  has(keyboard, 'clipboardTimer?.invalidate()', 'and stops when the keyboard goes away');
  has(keyboard, 'guard hasOpenAccess else', 'says which switch is off instead of claiming nothing was copied');

  // It reads and hands over. It never analyses and never reaches the network.
  lacks(keyboard, 'URLSession', 'no network call');
  lacks(keyboard, 'deceptionAnalyze', 'no analysis');

  routes.push({
    name,
    carrier: 'the link',
    prompt: 'no — full access is exempt',
    taps: '3',
    ok: passed - before,
  });
}

// ───────────────────────────────── 3. copy, then paste ─────────────────────
{
  const name = 'Copy → paste';
  section('3. Copy, then paste — the app never reads the board on its own');
  const before = passed;

  // It used to be read at launch and on every return to the front, which is
  // what raised iOS's own "would like to paste from …" dialog before the person
  // had done anything at all. Touching the board is the prompt; a guard on
  // changeCount cannot avoid it. So the shell reads nothing, and the one read
  // left is a tap: the analyser's own Paste button.
  lacks(app, 'UIPasteboard', 'the shell never touches the board on its own');
  lacks(app, 'offerClipboard', 'so no paste prompt at launch, and none on return');

  // The page's side is unchanged: Android still hands its offer over this way,
  // and both layouts still show it.
  // The offer is no longer drawn as a card — it was removed from both layouts on
  // purpose — and the one-tap Paste button is the route that replaced it, so that
  // is what both layouts have to carry.
  has(webHandoff, 'window.__lbClipboard', 'the page still takes a copy as an offer');
  has(home, '<PasteMessageButton', 'the phone layout carries the one-tap paste');
  has(desktop, '<PasteMessageButton', 'the desktop layout carries it too');
  has(pasteButton, 'readCopiedText', 'the paste button reads the copy inside the tap');

  // And the route that reaches a copy on an iPhone: a button, whose tap is the
  // permission iOS asks for. The read itself lives in one module, so the two
  // controls cannot drift into behaving differently on the same phone.
  has(pasteButton, 'readCopiedText', 'the Paste button reads the board on a tap');
  has(offer, 'readCopiedText', 'and so does the card above the box');
  has(iosPaste, 'navigator.clipboard.readText', 'the read itself lives in one place');

  // The iPhone's own Paste menu, which iOS always allows. A read the phone
  // refuses must open that menu rather than leave the person at a dead end.
  has(iosPaste, 'focusMessageBox', 'and the field can be opened for the phone menu');
  has(offer, 'isIOSDevice() && focusMessageBox()', 'a refused read opens the phone menu, not a dead end');
  has(pasteButton, 'isIOSDevice() && focusMessageBox()', 'the same on the button');

  routes.push({
    name,
    carrier: 'the clipboard',
    prompt: 'only on the Paste tap',
    taps: '3',
    ok: passed - before,
  });
}

// ───────────────────────────── 4. the intent, from any screen ───────────────
{
  const name = 'Back Tap / Action Button';
  section('4. Back Tap / Action Button — one press from any screen');
  const before = passed;

  has(intent, 'struct BustMessageIntent: AppIntent', 'the intent exists');
  has(intent, '@Parameter(title: "Message"', 'it can be given words');
  has(intent, 'UIPasteboard.general.string', 'or read what was copied');
  has(intent, 'message ?? copied ?? ""', 'and a refused read falls through to nothing, not a crash');
  has(intent, 'guard !text.isEmpty', 'says so when there is nothing to read');
  has(intent, 'ShareLink.overLimit', 'asks whether the message fits the link');
  has(intent, 'ShareLink.url(for:', 'hands over through the same link');
  has(intent, 'openAppWhenRun: Bool = true', 'brings the app forward, because the answer is a screen');
  has(intent, 'struct LiesBusterShortcuts: AppShortcutsProvider', 'published to Shortcuts and Siri');
  ok(
    (intent.match(/with \\\(\.applicationName\)/g) || []).length >= 3,
    'every Siri phrase names the app, which iOS requires'
  );
  has(project, 'path: BustIntent.swift', 'compiled into the app');
  has(project, 'iOS: "15.0"', 'while the app still deploys to 15');
  has(intent, '@available(iOS 16.0, *)', 'guarded so that deployment target still builds');

  routes.push({
    name,
    carrier: 'the link',
    prompt: 'yes, when it reads the clipboard',
    taps: '1 press + Allow Paste',
    ok: passed - before,
  });
}

// ─────────────────────────────────────────────────────────────── the report ──

console.log('');
console.log('The four ways in — each walked from the screen to the box');
console.log('');
console.log('  route                      carries it in    iOS 16 paste prompt               taps');
console.log('  ─────────────────────────────────────────────────────────────────────────────────────────');
for (const route of routes) {
  console.log(
    `  ${route.name.padEnd(26)} ${route.carrier.padEnd(16)} ${route.prompt.padEnd(32)} ${route.taps}`
  );
}
console.log('');
console.log(`${passed} checks passed, ${failures.length} failed`);
if (failures.length) {
  console.log('');
  for (const failure of failures) console.log(`  ✗ ${failure}`);
  console.log('');
  console.log('A route with a missing link is a route that does not work. Fix before archiving.');
  process.exit(1);
}
console.log('Every link in every route is present.');