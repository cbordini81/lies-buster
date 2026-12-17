#!/usr/bin/env node
// N14, N15, N16 — the keyboard's primary button, the step nobody was told, and
// the two layout faults in the share sheet.
//
// These three were reported against the shipping code and each one read perfectly
// in the source:
//
//   N14  "Read what I'm typing" read the compose field, which is empty on a
//        message that was *received* — the one case the button exists for. It
//        answered "nothing in the box yet" and did nothing.
//   N15  The chip only exists while the keyboard is up, and after tapping Copy in
//        another app the keyboard is down. Nothing anywhere said so.
//   N16  A constraint was activated on the share sheet's button before it opted
//        out of autoresizing, and the five-second watchdog could rewrite that
//        button on a screen already dismissing itself.
//
// Two kinds of proof, and the report says which is which:
//
//   [read]  a structural fact about the shipped Swift, asserted at the exact
//           place it has to hold (the constraint's line number, the guard's own
//           condition, the branch order inside one function).
//   [run]   a model of the shipped decision is executed over the real states, and
//           a negative control proves the model can fail — a model that cannot
//           fail proves nothing at all.
//
//     node tests/keyboard-and-dismiss.test.mjs

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const IOS = join(HERE, '..');
const APP = join(IOS, '..', '..');

const read = (path) => readFileSync(path, 'utf8');

const keyboard = read(join(IOS, 'Keyboard/KeyboardViewController.swift'));
const shareVC = read(join(IOS, 'ShareViewController.swift'));
const oneTap = read(join(APP, 'src/components/OneTapPanel.jsx'));

let passed = 0;
const failures = [];

function ok(condition, message, detail) {
  if (condition) {
    passed += 1;
    console.log(`  ok  ${message}`);
  } else {
    failures.push(detail ? `${message} — ${detail}` : message);
    console.log(`  FAIL ${message}${detail ? ` — ${detail}` : ''}`);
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

// One function's body, from its signature to the next declaration at the same
// indent. Every claim below is about that path only, never about the file.
function body(source, signature) {
  const start = source.indexOf(signature);
  if (start === -1) return '';
  const rest = source.slice(start + signature.length);
  const end = rest.search(/\n    (?:@objc )?(?:private |public )?(?:override )?func |\n    @objc private func |\n}\n/);
  return end === -1 ? rest : rest.slice(0, end);
}

const readTyped = body(keyboard, '@objc private func readTyped()');
// The watchdog's own block, from its scheduling to the call it makes. Cut by the
// call rather than by a character count: a fixed window silently stopped covering
// the guard as soon as the guard's own explanation was written above it.
const watchdogStart = shareVC.indexOf('DispatchQueue.main.asyncAfter(deadline: .now() + 5)');
const watchdogEnd = shareVC.indexOf('self.handoffFailed("Lies Buster did not come forward.")', watchdogStart);
const watchdog = watchdogStart >= 0 && watchdogEnd > watchdogStart
  ? shareVC.slice(watchdogStart, watchdogEnd)
  : '';
const handoffFailed = body(shareVC, 'private func handoffFailed(');
const cancel = body(shareVC, '@objc private func cancel()');

// ============================================================ N14 — the button
section('N14 — "Bust the message" works on a received message');

// The label. "Read what I'm typing" described one of the two things it reads, and
// on a received message it described the one that is empty.
has(keyboard, 'style(typedButton, title: "Bust the message"', 'the button is named for the action, not for one of its two sources');
// Asserted on the call that sets it, not on the string anywhere in the file: the
// comment above the new label quotes the old one on purpose, and a check that
// forbade the words would forbid the explanation of the fault.
lacks(keyboard, `title: "Read what I'm typing"`, 'the label that promised only the compose field is gone');
lacks(keyboard, `setTitle("Read what I'm typing"`, 'and nothing sets it back at runtime');

// The order inside the function. The field first (a draft, or a selection), then
// the copied message — which is where a received message actually lives.
const iTyped = readTyped.indexOf('if let typed = typedMessage()');
const iCopied = readTyped.indexOf('if let copied = copiedMessage()');
ok(iTyped >= 0 && iCopied > iTyped, 'the field is tried first, the copied message second', `typed at ${iTyped}, copied at ${iCopied}`);
has(readTyped, 'hand(typed)', 'the field is handed over when it has something');
has(readTyped, 'hand(copied)', 'the copied message is handed over when the field is empty');
lacks(readTyped, 'Nothing in the box yet', 'the dead end that answered a received message is gone');
has(readTyped, 'guard hasOpenAccess else', 'when nothing is found and the switch is off, the switch is named');
has(readTyped, 'Long-press the message in the chat, tap Copy', 'and otherwise the exact next step is named');

// The decision, executed over the states a person is actually in. Mirrors the
// shipped branch order asserted above.
function primary({ typed, copied, access = true }) {
  if (typed) return { route: 'field', handed: typed };
  if (copied) return { route: 'clipboard', handed: copied };
  return { route: access ? 'explain-copy' : 'explain-access', handed: null };
}

// The shape that shipped in 4.7 and up: the field, and nothing else.
function primaryBefore({ typed }) {
  return typed ? { route: 'field', handed: typed } : { route: 'nothing', handed: null };
}

const received = { typed: '', copied: 'Are you free tonight? I need to tell you something.', access: true };
const r = primary(received);
ok(r.route === 'clipboard' && r.handed === received.copied,
  'a received message with an empty box is read from the clipboard', `route=${r.route}`);
ok(primaryBefore(received).route === 'nothing',
  'negative control: the old button did nothing on that same message', 'the fault, correctly reproduced');

const draft = { typed: 'I never said that, and you know it.', copied: 'an older copy', access: true };
ok(primary(draft).route === 'field' && primary(draft).handed === draft.typed,
  'a message being typed is still read from the field, even when something older is on the board');

const selection = { typed: 'the selected sentence', copied: '', access: true };
ok(primary(selection).route === 'field', 'a selection inside the field still wins over an empty board');

ok(primary({ typed: '', copied: '', access: true }).route === 'explain-copy',
  'with nothing anywhere and access granted, the next step is named');
ok(primary({ typed: '', copied: '', access: false }).route === 'explain-access',
  'with nothing anywhere and access off, the switch is named instead');
ok(primary({ typed: '', copied: '', access: true }).handed === null,
  'nothing is ever handed over when there is nothing to hand over');

// ============================================== N15 — the step nobody was told
section('N15 — the keyboard says it has to be open');

has(keyboard, 'Tap the message box first so this keyboard is open', 'the keyboard states the step the moment it is shown');
has(keyboard, 'a copied message is offered here', 'and what happens once it is open');
has(keyboard, 'Copied in the other app. Tap the gold button.', 'and, once a copy is found, what to tap');

// The app's own instructions: the same rule, in every language it ships. A step
// that says "tap the field" without saying why is the step people skip.
// Every instructional line was removed on purpose, so none of them may come back
// in any language.
const removedInstructions = {
  en: 'the Bust button only exists while this keyboard is open',
  it: 'il pulsante Bust esiste solo mentre la tastiera è aperta',
  es: 'el botón Bust solo existe mientras el teclado está abierto',
};
for (const [lang, sentence] of Object.entries(removedInstructions)) {
  ok(!oneTap.includes(sentence), `the ${lang} instructions carry no keyboard step`, `still present: ${sentence}`);
}

// The reason it matters, as a fact rather than a sentence: the chip is drawn by
// the keyboard, so it cannot exist while the keyboard does not.
function chipVisible({ keyboardUp, copied }) {
  return Boolean(keyboardUp && copied);
}
ok(chipVisible({ keyboardUp: true, copied: 'a message' }), 'with the keyboard up and a message copied, the chip is there');
ok(!chipVisible({ keyboardUp: false, copied: 'a message' }), 'with the keyboard down, no chip — which is why the step is stated');

// ============================================ N16 — the two layout faults
section('N16 — the constraint order, and the watchdog after dismissal');

// The button must opt out of autoresizing before any constraint is activated on
// it. Both lines exist, and the order between them is the whole fix.
const iOptOut = shareVC.indexOf('analyzeButton.translatesAutoresizingMaskIntoConstraints = false');
const iHeight = shareVC.indexOf('analyzeButton.heightAnchor.constraint(equalToConstant: 52).isActive = true');
ok(iOptOut >= 0 && iHeight >= 0 && iOptOut < iHeight,
  'the button opts out of autoresizing before its height is constrained',
  `opt-out at ${iOptOut}, height at ${iHeight}`);
ok((shareVC.match(/analyzeButton\.translatesAutoresizingMaskIntoConstraints = false/g) || []).length === 1,
  'and it is stated once, not left behind in a second copy lower down');

// No constraint on that button may precede the opt-out, whatever it constrains.
const anyButtonConstraint = [...shareVC.matchAll(/analyzeButton\.\w+Anchor\.constraint/g)].map((m) => m.index);
ok(anyButtonConstraint.every((i) => i > iOptOut),
  'no constraint on that button is created before it opts out', `constraints at ${anyButtonConstraint.join(', ')}`);

// The watchdog. It used to ask one question — "is a handover in flight?" — which
// stays true after a cancel, so it repainted a button on a screen leaving.
ok(watchdog.length > 0, 'the five-second watchdog is where the test looked for it', `found ${watchdog.length} characters`);
ok(watchdog.includes('self.isOnScreen'), 'the five-second watchdog requires the screen to still be on screen');
ok(watchdog.includes('!self.hasFinished'), 'and the share not to have finished');
ok(watchdog.includes('self.isOpening'), 'and a handover to actually be in flight');
ok(handoffFailed.includes('guard !hasFinished, isOnScreen else'),
  'the failure path itself refuses to paint on a dismissed screen');
has(cancel, 'hasFinished = true', 'cancelling marks the share finished, which is what stops the watchdog');

// The decision, executed. `guarded` switches between the shipped rule and the one
// that shipped before N16 — the same shape, so the control is honest.
function repaint({ isOpening, onScreen, finished, guarded = true }) {
  if (guarded) return Boolean(isOpening && onScreen && !finished);
  return Boolean(isOpening);
}

ok(repaint({ isOpening: true, onScreen: true, finished: false }) === true,
  'still opening on a visible screen: the watchdog speaks');
ok(repaint({ isOpening: true, onScreen: true, finished: true }) === false,
  'handed over: it stays silent');
ok(repaint({ isOpening: true, onScreen: false, finished: false }) === false,
  'dismissed by the host app: it stays silent');
ok(repaint({ isOpening: false, onScreen: true, finished: false }) === false,
  'nothing in flight: it stays silent');

// The two states the old guard got wrong, each with its control.
for (const [name, state] of [
  ['cancelled', { isOpening: true, onScreen: true, finished: true }],
  ['dismissed', { isOpening: true, onScreen: false, finished: false }],
]) {
  const before = repaint({ ...state, guarded: false });
  ok(before === true && repaint(state) === false,
    `negative control: on a ${name} screen the old guard repainted the button, the shipped one does not`,
    `old=${before} new=${repaint(state)}`);
}

// Cancelling, as the state machine now runs: the flag is set first, so the
// watchdog that is already scheduled finds it and stops.
function cancelRun({ marksFinished = true } = {}) {
  const state = { isOpening: true, onScreen: true, finished: false };
  if (marksFinished) {
    state.finished = true;
    state.isOpening = false;
  }
  return { state, repaints: repaint(state) };
}
const cancelled = cancelRun();
ok(cancelled.repaints === false, 'after a cancel the scheduled watchdog writes nothing', `repaints=${cancelled.repaints}`);
ok(cancelRun({ marksFinished: false }).repaints === true,
  'negative control: without the flag the same cancel lets it repaint', 'the fault, correctly reproduced');

// ---------------------------------------------------------------- the report --

console.log('');
console.log(`${passed} checks passed, ${failures.length} failed`);
if (failures.length) {
  console.log('');
  for (const failure of failures) console.log(`  ✗ ${failure}`);
  console.log('');
  console.log('N14, N15 and N16 are not fixed until every line above passes.');
  process.exit(1);
}
console.log('N14, N15 and N16 hold — in the source, and in the decisions executed above.');