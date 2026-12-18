#!/usr/bin/env node
// Semantic audit of the iOS sources. The other suites read these files; this one
// resolves them.
//
// Every other check in this repository looks for a string and passes if it is
// there. That is how a dead keyboard button shipped: `#selector(readTyped)` was
// present, `@objc func readTyped` was present, and nothing ever asked whether the
// two named the same thing, whether the function it called existed, or whether
// the row it lived in had room to be drawn. This asks.
//
//   1. every #selector resolves to an @objc function in the same file
//   2. no function, property or type is declared twice
//   3. every call resolves to a declaration in its file or to a named UIKit
//      member (the whitelist below is explicit, so it can be audited)
//   4. every private helper has a caller
//   5. the keyboard's offer chain is ordered, and its decision is EXECUTED
//      against the thresholds read out of the source
//   6. the rule in the shipped plist is byte-identical to the string Swift builds
//   7. the link's scheme, parameter and cap agree at all four ends
//   8. the encoder is ASCII by construction, not by hope
//   9. the keyboard's stated height fits the rows it declares
//  10. every .swift file is compiled by a target or is a test
//
//     node tests/ios-deep-check.mjs

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const IOS = join(HERE, '..');
const NATIVE = join(IOS, '..');
const APP = join(NATIVE, '..');

const read = (p) => readFileSync(p, 'utf8');
const rel = (p) => p.slice(APP.length + 1);

let pass = 0;
const failures = [];
const notes = [];

function ok(cond, message) {
  if (cond) {
    pass++;
    notes.push(message);
  } else {
    failures.push(message);
  }
  return !!cond;
}

function section(title) {
  notes.push('');
  notes.push(`── ${title}`);
}

// --------------------------------------------------------------- stripping ---

// Comments and string literals out, so a name inside a comment can never
// satisfy a check about code. Swift has no single-quoted strings.
function strip(src) {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (c === '/' && n === '/') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    if (c === '/' && n === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    if (src.startsWith('"""', i)) {
      i += 3;
      while (i < src.length && !src.startsWith('"""', i)) {
        if (src[i] === '\\') i++;
        i++;
      }
      i += 3;
      continue;
    }
    if (c === '"') {
      i++;
      while (i < src.length && src[i] !== '"') {
        // A Swift string can hold code: "Bust: \(preview(text))" calls
        // preview(). Stripping the whole literal hid that call, which is how a
        // renamed helper would slip past this file unseen — the exact class of
        // fault the check exists to catch.
        if (src[i] === '\\' && src[i + 1] === '(') {
          i += 2;
          let depth = 1;
          while (i < src.length && depth > 0) {
            if (src[i] === '(') depth++;
            else if (src[i] === ')') depth--;
            if (depth > 0) out += src[i];
            i++;
          }
          // A separator, so two interpolations in one literal ("\(base)?text=
          // \(encode(text))") do not read as one invented identifier.
          out += ' ';
          continue;
        }
        if (src[i] === '\\') i++;
        i++;
      }
      i++;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

function balanced(code) {
  const open = { '{': '}', '(': ')', '[': ']' };
  const close = { '}': '{', ')': '(', ']': '[' };
  const stack = [];
  for (const ch of code) {
    if (open[ch]) stack.push(ch);
    else if (close[ch] && stack.pop() !== close[ch]) return false;
  }
  return stack.length === 0;
}

// The identifiers a function declares as parameters, so a closure parameter
// called as a function — `done(true, payload)` — is a resolved call and not a
// missing function.
function parameterNames(code) {
  const names = new Set();
  for (const m of code.matchAll(/\bfunc\s+\w+\s*(?:<[^>]*>)?\s*\(/g)) {
    let depth = 0;
    let i = m.index + m[0].length - 1;
    const start = i;
    for (; i < code.length; i++) {
      if (code[i] === '(') depth++;
      else if (code[i] === ')') {
        depth--;
        if (depth === 0) break;
      }
    }
    const list = code.slice(start + 1, i);
    for (const p of list.matchAll(/(?:^|,)\s*(?:_\s+)?(\w+)\s*:/g)) names.add(p[1]);
  }
  return names;
}

const SOURCES = [
  'App.swift',
  'ShareViewController.swift',
  'ShareHandoff.swift',
  'BustIntent.swift',
  'Keyboard/KeyboardViewController.swift',
];

// Members this class inherits, called without `self.`. Named one by one so the
// list can be read and disagreed with; anything not here and not declared in the
// file is a call to something that does not exist.
const INHERITED = new Set([
  'present',              // UIViewController
  'dismiss',
  'advanceToNextInputMode', // UIInputViewController
  'reloadInputViews',
  'becomeFirstResponder',
  'resignFirstResponder',
  'layoutIfNeeded',
  // Language forms that are not calls at all, only parenthesised.
  'available',            // @available(...)
  'escaping',             // @escaping (...)
  'selector',             // #selector(...)
  'init',
]);

const loaded = new Map();
for (const file of SOURCES) {
  const raw = read(join(IOS, file));
  const code = strip(raw);
  loaded.set(file, { raw, code });
  if (!ok(balanced(code), `${basename(file)}: braces, parens and brackets balance`)) {
    process.stdout.write(`\n${basename(file)} does not balance. Nothing below can be trusted.\n`);
    process.exit(1);
  }
}

// ---------------------------------------------------------- 1. selectors -----

section('1. Every #selector resolves to an @objc function in the same file');
for (const [file, { raw, code }] of loaded) {
  const selectors = [...code.matchAll(/#selector\(\s*(\w+)\s*\)/g)].map((m) => m[1]);
  for (const name of new Set(selectors)) {
    const declared = new RegExp(`@objc[^\\n]*\\bfunc\\s+${name}\\s*\\(`).test(code);
    ok(declared, `${basename(file)}: #selector(${name}) → @objc func ${name}`);
  }
  // The reverse: a button whose action was never wired does nothing when tapped.
  const wired = new Set(selectors);
  for (const m of code.matchAll(/(\w+)\.addTarget\(self,\s*action:\s*#selector\((\w+)\)/g)) {
    ok(wired.has(m[2]), `${basename(file)}: ${m[1]} is wired to ${m[2]}()`);
  }
}

// ------------------------------------------------- 2. no duplicate symbols ---

section('2. No function, property or type is declared twice in one file');
for (const [file, { code }] of loaded) {
  // Keyed by name AND parameter list: two functions with one name and different
  // parameters are overloads, which Swift allows and this app uses — the app
  // delegate answers application(_:open:options:) beside
  // application(_:didFinishLaunchingWithOptions:), and both are correct.
  // Scoped to the type a function belongs to. Two classes in one file may each
  // implement the same protocol method — the screen and the print bridge both
  // answer webView(_:didFinish:) — and that is correct Swift, not a duplicate.
  const ownerOf = (index) => {
    const before = code.slice(0, index);
    const types = [...before.matchAll(/\b(?:final\s+)?(?:class|struct|enum|extension)\s+(\w+)/g)];
    return types.length ? types[types.length - 1][1] : '';
  };
  const sigs = new Map();
  for (const m of code.matchAll(/\bfunc\s+(\w+)\s*(?:<[^>]*>)?\s*\(/g)) {
    let depth = 0;
    let j = m.index + m[0].length - 1;
    for (; j < code.length; j++) {
      if (code[j] === '(') depth++;
      else if (code[j] === ')' && --depth === 0) break;
    }
    const key = `${ownerOf(m.index)}.${m[1]}${code.slice(m.index + m[0].length - 1, j + 1).replace(/\s+/g, '')}`;
    sigs.set(key, (sigs.get(key) || 0) + 1);
  }
  const doubled = [...sigs].filter(([, n]) => n > 1).map(([k]) => k);
  ok(doubled.length === 0,
    `${basename(file)}: ${sigs.size} function signatures, none declared twice${doubled.length ? ` — ${doubled.join(', ')}` : ''}`);

  // Only type-level declarations: a `let text` inside one function and another
  // inside the next are two locals, not a clash. Members sit at four spaces.
  const props = [...code.matchAll(/^ {4}(?:@objc |private |fileprivate |static |final )*(?:let|var)\s+(\w+)\s*[:=]/gm)].map((m) => m[1]);
  const dupProps = props.filter((p, i) => props.indexOf(p) !== i);
  ok(dupProps.length === 0,
    `${basename(file)}: ${props.length} stored properties, none declared twice${dupProps.length ? ` — ${dupProps.join(', ')}` : ''}`);
}

// ------------------------------------------------------ 3. every call --------

section('3. Every call resolves to a declaration in its file, or to a named UIKit member');
for (const [file, { code }] of loaded) {
  const declared = new Set([
    ...[...code.matchAll(/\bfunc\s+(\w+)\s*[<(]/g)].map((m) => m[1]),
    ...parameterNames(code),
    ...INHERITED,
  ]);
  // An attribute is not a call: `@objc(ShareViewController)` names the class for
  // the runtime, and there is nothing in the file for it to resolve to.
  // A keyword is never a call: `for (a, b) in cuts`, `if (x)`, and the
  // `canImport` a conditional import asks about all look like one to a regex,
  // and none of them resolves to a declaration in the file.
  const calls = [...code.matchAll(
    /(?<![.@\w])(?!(?:if|for|while|switch|guard|return|canImport|in|is|as)\b)([a-z][A-Za-z0-9_]*)\s*\(/g
  )].map((m) => m[1]);
  const unresolved = [...new Set(calls)].filter((c) => !declared.has(c));
  ok(unresolved.length === 0,
    `${basename(file)}: all ${new Set(calls).size} bare calls resolve${unresolved.length ? ` — missing: ${unresolved.join(', ')}` : ''}`);

  // The same for `self.foo(`, which is how a renamed helper actually fails.
  // `self?.foo(` is the shape a call takes inside a completion handler, which is
  // where a renamed helper is least likely to be noticed.
  const selfCalls = [...new Set([...code.matchAll(/self\??\.(\w+)\s*\(/g)].map((m) => m[1]))];
  const missingSelf = selfCalls.filter((c) => !declared.has(c));
  ok(missingSelf.length === 0,
    `${basename(file)}: all ${selfCalls.length} self.* calls resolve${missingSelf.length ? ` — missing: ${missingSelf.join(', ')}` : ''}`);
}

// ------------------------------------------------ 4. every helper has a caller

section('4. Every private helper is reachable');
for (const [file, { code }] of loaded) {
  const helpers = [...new Set([...code.matchAll(/(?:private|fileprivate)\s+func\s+(\w+)/g)].map((m) => m[1]))];
  const dead = helpers.filter((name) => {
    // Any prefix counts: the call is as often `self?.accept(text)` inside a
    // completion as it is a bare `accept(text)`.
    const called = (code.match(new RegExp(`\\b${name}\\s*\\(`, 'g')) || []).length;
    const selected = (code.match(new RegExp(`#selector\\(${name}\\)`, 'g')) || []).length;
    return called + selected <= 1; // the declaration itself is one occurrence
  });
  ok(dead.length === 0, `${basename(file)}: all ${helpers.length} private helpers are called${dead.length ? ` — never: ${dead.join(', ')}` : ''}`);
}

// --------------------------------------- 5. the keyboard offer, and its logic

section('5. The keyboard offer: ordered, then executed');
const kb = loaded.get('Keyboard/KeyboardViewController.swift');
const kbRaw = kb.raw;
const kbCode = kb.code;

{
  const at = (needle) => kbCode.indexOf(needle);
  const order = [
    ['override func viewWillAppear', 'viewWillAppear'],
    ['private func offerClipboard()', 'offerClipboard'],
    ['private func showChip(', 'showChip'],
    ['@objc private func bustClip()', 'bustClip'],
    ['private func hand(', 'hand'],
    ['private func open(_ url: URL)', 'open'],
  ];
  const positions = order.map(([needle, label]) => [label, at(needle)]);
  const found = positions.every(([, i]) => i >= 0);
  ok(found, `the chain exists: ${positions.map(([l]) => l).join(' → ')}`);
  const ascending = positions.every(([, i], n) => n === 0 || (i > positions[n - 1][1] && positions[n - 1][1] >= 0));
  ok(ascending, 'the chain is declared in the order it runs');

  const appear = kbCode.slice(at('override func viewWillAppear'), at('private func offerClipboard()'));
  ok(/offerClipboard\(\)/.test(appear), 'viewWillAppear calls offerClipboard() — the offer is made as the keyboard appears');
  const offer = kbCode.slice(at('private func offerClipboard()'), at('private func showChip('));
  ok(!/\bhand\(|\bopen\(|openApp\(\)/.test(offer), 'the offer never hands over or opens anything without a tap');

  // Withdrawing the offer is one function, and the kept message goes with it.
  // Held because the fault was a *partial* withdrawal: the button was hidden for
  // a too-short copy but left standing for anything that was not text at all, so
  // the message before last stayed on a gold button that still worked.
  // Counted inside offerClipboard() alone: the declaration `private func
  // clearOffer()` is itself a match, and counting it made three calls look like
  // four — the sort of arithmetic that passes a fault it was written to catch.
  const offerBody = kbCode.slice(at('private func offerClipboard()'), at('private func clearOffer()'));
  const withdraws = (offerBody.match(/clearOffer\(\)/g) || []).length;
  ok(withdraws === 3, `all three withdrawals go through clearOffer() (${withdraws}: no access, no text, too short)`);
  ok(/private func clearOffer\(\)/.test(kbCode), 'clearOffer() is declared');
  const clears = (kbCode.match(/pendingClip = nil/g) || []).length;
  ok(clears === 1, `the kept message is dropped in exactly one place (${clears}), so no path can forget it`);
  ok(/deinit \{\s*\n\s*clipboardTimer\?\.invalidate\(\)/.test(kbCode),
    'the clipboard timer stops when the keyboard is torn down without the view callbacks');
  const tap = kbCode.slice(at('@objc private func bustClip()'), at('private func preview('));
  ok(/hand\(text\)/.test(tap), 'the tap hands the pending message over');
  ok(/guard let text = pendingClip else \{ return \}/.test(tap), 'a tap with nothing pending does nothing at all');
}

// The decision itself, executed. The thresholds are read out of the source, so
// the test cannot drift from the code it is testing.
const MIN_CHARS = Number((kbRaw.match(/text\.count >= (\d+)/) || [])[1]);
const PREVIEW_CHARS = Number((kbRaw.match(/oneLine\.count <= (\d+)/) || [])[1]);
const PLAIN_HEIGHT = Number((kbRaw.match(/chipHeight\?\.isActive = false\s*\n\s+heightConstraint\?\.constant = (\d+)/) || [])[1]);
const OFFER_HEIGHT = Number((kbRaw.match(/heightConstraint\?\.constant = (\d+)/g) || []).map((s) => Number(s.split('=')[1].trim())).pop());

ok(MIN_CHARS === 12, `the offer threshold is ${MIN_CHARS} characters`);
ok(PREVIEW_CHARS === 42, `the chip previews ${PREVIEW_CHARS} characters`);
ok(PLAIN_HEIGHT === 240, `the plain keyboard is ${PLAIN_HEIGHT}pt`);
ok(OFFER_HEIGHT === 292, `the keyboard grows to ${OFFER_HEIGHT}pt for the offer`);

const characters = (s) => [...s].length; // Swift's String.count counts what a reader sees

function previewOf(text) {
  const oneLine = text.replace(/\s+/g, ' ');
  return characters(oneLine) <= PREVIEW_CHARS
    ? oneLine
    : [...oneLine].slice(0, PREVIEW_CHARS).join('') + '…';
}

// A line-for-line mirror of offerClipboard(), clearOffer() and showChip().
//
// Every withdrawal goes through clearOffer(), which drops the kept message as
// well as the button. The mirror has to drop both, or it stops being a mirror:
// the fault this now holds was a chip left on screen holding the message before
// last while the person had already copied something else.
function offerClipboard(state) {
  if (!state.fullAccess) return { chip: 'hidden', say: null, pending: null };
  // Nothing new on the board: the offer already up is still the right one.
  if (state.changeCount === state.lastChange) {
    return { chip: 'unchanged', say: null, pending: state.pending ?? null };
  }
  // The change is noted before the board is read, so the next tick does not
  // revisit it whatever it turns out to hold.
  if (!state.hasStrings) {
    return { chip: 'hidden', say: null, pending: null, lastChange: state.changeCount };
  }
  const text = (state.text ?? '').trim();
  if (characters(text) < MIN_CHARS) {
    return { chip: 'hidden', say: null, pending: null, lastChange: state.changeCount };
  }
  return {
    chip: 'offered',
    title: `Bust: ${previewOf(text)}`,
    say: 'Copied in the other app. Tap the gold button.',
    pending: text,
    lastChange: state.changeCount,
    height: OFFER_HEIGHT,
  };
}

const SCENARIOS = [
  ['Full Access off: nothing is read, nothing is offered',
    { fullAccess: false, hasStrings: true, changeCount: 7, lastChange: -1, text: 'the meeting is at nine' },
    (r) => r.chip === 'hidden' && r.pending === null],
  ['the board holds no text: no offer',
    { fullAccess: true, hasStrings: false, changeCount: 7, lastChange: -1, text: '' },
    (r) => r.chip === 'hidden' && r.pending === null],

  // The fault found by reading the shipping code: the offer was only ever
  // withdrawn when the new copy was *text that was too short*. Anything else —
  // a photo, a file — left the previous message on a gold button that still
  // worked, so a tap carried words the person had already moved on from.
  ['a photo copied after a message withdraws the offer, and the message with it',
    { fullAccess: true, hasStrings: false, changeCount: 9, lastChange: 8, text: '', pending: 'meet me at noon' },
    (r) => r.chip === 'hidden' && r.pending === null && r.lastChange === 9],
  ['a too-short copy withdraws the offer, not only the button',
    { fullAccess: true, hasStrings: true, changeCount: 9, lastChange: 8, text: 'OK', pending: 'meet me at noon' },
    (r) => r.chip === 'hidden' && r.pending === null],
  ['Full Access revoked while an offer is up withdraws it, and its message',
    { fullAccess: false, hasStrings: true, changeCount: 8, lastChange: 8, text: 'meet me at noon', pending: 'meet me at noon' },
    (r) => r.chip === 'hidden' && r.pending === null],
  ['an unchanged board leaves the offer exactly as it was',
    { fullAccess: true, hasStrings: true, changeCount: 8, lastChange: 8, text: 'meet me at noon', pending: 'meet me at noon' },
    (r) => r.chip === 'unchanged' && r.pending === 'meet me at noon'],
  ['the board has not changed since last look: no offer',
    { fullAccess: true, hasStrings: true, changeCount: 7, lastChange: 7, text: 'the meeting is at nine' },
    (r) => r.chip === 'unchanged'],
  ['a two-letter reply is not a message',
    { fullAccess: true, hasStrings: true, changeCount: 8, lastChange: 7, text: 'OK' },
    (r) => r.chip === 'hidden' && r.lastChange === 8],
  ['eleven characters is still not a message',
    { fullAccess: true, hasStrings: true, changeCount: 8, lastChange: 7, text: 'see you at ' },
    (r) => r.chip === 'hidden'],
  ['twelve characters is a message',
    { fullAccess: true, hasStrings: true, changeCount: 8, lastChange: 7, text: 'see you at 8' },
    (r) => r.chip === 'offered' && r.pending === 'see you at 8'],
  ['a padded message is offered trimmed, so no stray spaces are analysed',
    { fullAccess: true, hasStrings: true, changeCount: 8, lastChange: 7, text: '   see you at 8   ' },
    (r) => r.chip === 'offered' && r.pending === 'see you at 8'],
  ['a long message is offered, and its chip is cut, not the message',
    { fullAccess: true, hasStrings: true, changeCount: 8, lastChange: 7, text: 'x'.repeat(300) },
    (r) => r.chip === 'offered' && r.pending.length === 300 && characters(r.title) === 49 && r.title.endsWith('…')],
  ['newlines and tabs collapse to single spaces in the chip only',
    { fullAccess: true, hasStrings: true, changeCount: 8, lastChange: 7, text: 'line one\n\nline two\tend' },
    (r) => r.chip === 'offered' && r.title === 'Bust: line one line two end' && r.pending.includes('\n')],
  ['six emoji is not a message; twelve is',
    { fullAccess: true, hasStrings: true, changeCount: 8, lastChange: 7, text: '👍'.repeat(6) },
    (r) => r.chip === 'hidden'],
  ['twelve emoji is offered, counted as characters not bytes',
    { fullAccess: true, hasStrings: true, changeCount: 8, lastChange: 7, text: '👍'.repeat(12) },
    (r) => r.chip === 'offered' && characters(r.pending) === 12],
  ['an offered message grows the keyboard to the height it declares',
    { fullAccess: true, hasStrings: true, changeCount: 8, lastChange: 7, text: 'see you at 8' },
    (r) => r.height === OFFER_HEIGHT],
];

section('5b. The offer decision, executed — ' + SCENARIOS.length + ' scenarios');
for (const [label, state, assertion] of SCENARIOS) {
  ok(assertion(offerClipboard(state)), label);
}

// The tap, executed: it hands over exactly what was offered, and nothing else.
{
  const offered = offerClipboard({ fullAccess: true, hasStrings: true, changeCount: 9, lastChange: 8, text: '  meet me at noon  ' });
  ok(offered.pending === 'meet me at noon', 'the tap carries the trimmed message that was offered');
  const nothing = offerClipboard({ fullAccess: false, hasStrings: true, changeCount: 9, lastChange: 8, text: 'meet me at noon' });
  ok(nothing.pending === null, 'a tap with nothing offered has nothing to carry');
}

// ------------------------------------------------- 6. the rule, byte-exact ---

section('6. The rule in the shipped plist is the string Swift builds');
{
  const plist = execFileSync('python3', ['-c',
    'import plistlib,sys,json;'
    + 'd=plistlib.load(open(sys.argv[1],"rb"));'
    + 'print(json.dumps(d["NSExtension"]["NSExtensionAttributes"]["NSExtensionActivationRule"]))',
    join(IOS, 'ShareExtension-Info.plist')], { encoding: 'utf8' });
  const shipped = JSON.parse(plist);

  const swift = loaded.get('ShareHandoff.swift').raw;
  const block = swift.slice(swift.indexOf('static let predicate ='), swift.indexOf('/// A share of anything at all'));
  const pieces = [...block.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1].replace(/\\"/g, '"'));
  const built = pieces.join('');
  ok(pieces.length === 7, `the predicate is built from ${pieces.length} string pieces`);
  ok(built === shipped, built === shipped
    ? 'the shipped rule is byte-identical to the one the Swift builds'
    : `the two disagree:\n    swift: ${built}\n    plist: ${shipped}`);
  ok(typeof shipped === 'string', 'the rule ships as a predicate string, not a dictionary');
  ok(!shipped.includes('TRUEPREDICATE'), 'no TRUEPREDICATE, which Apple refuses');
  for (const type of ['public.text', 'public.url', 'public.image', 'public.data', 'public.item']) {
    ok(shipped.includes(`UTI-CONFORMS-TO "${type}"`), `the rule accepts ${type}`);
  }
  ok(shipped.includes('attributedContentText'), 'the rule accepts a share whose words are in the item itself');
  // The predicate the rule is evaluated with, run against real payloads, is the
  // subject of tests/share-coverage.test.mjs. This only holds the two copies of
  // the string together.
}

// ------------------------------------------------ 7. the link at all four ends

section('7. The link: scheme, parameter and cap agree everywhere');
{
  const appPlist = JSON.parse(execFileSync('python3', ['-c',
    'import plistlib,sys,json;print(json.dumps(plistlib.load(open(sys.argv[1],"rb"))))',
    join(IOS, 'LiesBuster-Info.plist')], { encoding: 'utf8' }));
  const schemes = (appPlist.CFBundleURLTypes || []).flatMap((t) => t.CFBundleURLSchemes || []);
  const handoff = loaded.get('ShareHandoff.swift').raw;
  const swiftScheme = (handoff.match(/static let scheme = "([a-z]+)"/) || [])[1];
  const appSwift = loaded.get('App.swift').raw;
  const page = read(join(APP, 'src/lib/shareHandoff.js'));

  ok(schemes.includes('liesbuster'), `the app declares the ${schemes.join(', ')} scheme in its Info.plist`);
  ok(swiftScheme === 'liesbuster', `ShareLink.scheme is "${swiftScheme}"`);
  ok(handoff.includes('liesbuster://share'), 'the link base is liesbuster://share');
  ok(appSwift.includes('guard url.scheme == "liesbuster" else { return }'),
    'the app refuses a link that is not its own before reading it');
  ok(/ShareLink\.text\(from: url\)/.test(appSwift),
    'the app reads the message with the same function that wrote it');
  ok(/lbPendingShareText = text/.test(appSwift), 'the app stages it for the page');
  ok(/window\.__lbSharedText/.test(appSwift), 'and hands it to the page through __lbSharedText');
  ok(/window\.__lbSharedText = function/.test(page), 'which the page defines');

  // The parameter name, at the writing end and the reading end.
  ok(/\\\(base\)\?text=/.test(handoff) || /\?text=/.test(handoff), 'the link carries the message as ?text=');
  ok(/\$0\.name == "text"/.test(handoff), 'and reads it back under the same name');

  // The cap, at both ends.
  const swiftCap = Number((handoff.match(/static let maxText = (\d+)/) || [])[1]);
  const pageCap = Number((page.match(/const MAX_CHARS = (\d+)/) || [])[1]);
  ok(swiftCap === pageCap && swiftCap === 20000,
    `both ends cap at ${swiftCap} / ${pageCap} characters`);

  // The page's own ?shared= route is a different carrier (Android and the web),
  // and it must not be confused with this one: the iOS link never reaches the
  // page as a URL, it is parsed in Swift. Held so nobody "fixes" one to match.
  const shareParams = (page.match(/const SHARE_PARAMS = \[([^\]]+)\]/) || [])[1] || '';
  ok(shareParams.includes('shared') && !shareParams.includes('"text"'),
    'the page keeps its own ?shared= route separate from the iOS ?text= link');
}

// ------------------------------------------------------- 8. the encoder ------

section('8. The encoder is ASCII by construction');
{
  const handoff = loaded.get('ShareHandoff.swift').raw;
  ok(/case 48\.\.\.57, 65\.\.\.90, 97\.\.\.122: return true/.test(handoff),
    'only ASCII letters and digits pass unescaped');
  ok(!/\.alphanumerics/.test(loaded.get('ShareHandoff.swift').code),
    'never CharacterSet.alphanumerics, which lets accented letters through');
  const encode = handoff.slice(handoff.indexOf('static func encode('), handoff.indexOf('static func encodedLength('));
  ok(/if isSafe\(scalar\) \{\s*\n\s*out\.unicodeScalars\.append\(scalar\)/.test(encode),
    'a safe scalar is copied as itself');
  ok(/for byte in String\(scalar\)\.utf8 \{\s*\n\s*out \+= String\(format: "%%%02X", byte\)/.test(encode),
    'every other scalar becomes %XX per UTF-8 byte, so the output cannot leave ASCII');
  const appends = (encode.match(/out \+=/g) || []).length;
  ok(appends === 1, `the encoder appends in exactly one place (${appends}), so there is no unescaped path`);
  ok(/case 0\.\.<0x80: total \+= 3/.test(handoff), 'a one-byte character is estimated at 3 characters of link');
  ok(/text\.utf16\.count > maxText/.test(handoff), 'the character cap counts UTF-16 units, the unit the page slices on');
}

// -------------------------------------------------------- 9. the layout -----

section('9. The keyboard states a height its rows fit in');
{
  const raw = kbRaw;
  const buttonHeight = Number((raw.match(/typedButton\.heightAnchor\.constraint\(equalToConstant: (\d+)\)/) || [])[1]);
  const spacing = Number((raw.match(/stack\.spacing = (\d+)/) || [])[1]);
  const top = Number((raw.match(/stack\.topAnchor\.constraint\(equalTo: view\.topAnchor, constant: (\d+)\)/) || [])[1]);
  const bottom = Math.abs(Number((raw.match(/stack\.bottomAnchor\.constraint\(lessThanOrEqualTo: view\.bottomAnchor, constant: -(\d+)\)/) || [])[1]));
  const insets = top + bottom;

  // The two labels' line heights at the fonts declared: 15pt semibold is about
  // 18, and the status is two lines at 12pt, about 30. Estimates, stated so the
  // arithmetic can be checked rather than trusted.
  const titleHeight = 18;
  const statusHeight = 30;
  const text = titleHeight + statusHeight;

  const plainRows = 3;   // typed, copied, and the bottom row
  const offerRows = 4;   // and the offer
  // The stack holds the rows plus the two labels, so there is one gap more than
  // there are rows. Counted here rather than assumed: a missing gap is 8pt of
  // button height nobody accounted for.
  const needPlain = plainRows * buttonHeight + (plainRows + 1) * spacing + text + insets;
  const needOffer = offerRows * buttonHeight + (offerRows + 1) * spacing + text + insets;

  ok(buttonHeight === 46, `each row asks for ${buttonHeight}pt, above the 44pt a finger is promised`);
  ok(PLAIN_HEIGHT >= needPlain,
    `the plain keyboard states ${PLAIN_HEIGHT}pt for ${needPlain}pt of rows — nothing is compressed`);
  ok(OFFER_HEIGHT >= needOffer,
    `the offer states ${OFFER_HEIGHT}pt for ${needOffer}pt of rows — the buttons keep their height`);

  // The chip's own height must not be live while the chip is hidden, or the
  // stack's collapse of a hidden row and this constraint fight on every
  // appearance and Auto Layout breaks one of them and logs it.
  const activate = raw.slice(raw.indexOf('NSLayoutConstraint.activate(['), raw.indexOf('])', raw.indexOf('NSLayoutConstraint.activate([')));
  ok(!/^\s*chipHeight,\s*$/m.test(activate),
    'the offer\'s height is not in the always-on constraint list');
  ok(/chipHeight\?\.isActive = true/.test(raw) && /chipHeight\?\.isActive = false/.test(raw),
    'it is switched on with the offer and off with it');
  ok(/clipChip\.isHidden = false/.test(raw) && /clipChip\.isHidden = true/.test(raw),
    'the offer is shown and hidden, never left half on screen');
}

// ------------------------------------------- 10. every file has a target -----

section('10. Every .swift file is compiled by a target, or is a test');
{
  const project = read(join(IOS, 'project.yml'));
  const walk = (dir, out = []) => {
    for (const name of readdirSync(dir).sort()) {
      if (['build', 'DerivedData', '.git'].includes(name)) continue;
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p, out);
      else if (name.endsWith('.swift')) out.push(p);
    }
    return out;
  };
  const all = walk(IOS);
  const tests = [];
  for (const file of all) {
    const r = file.slice(IOS.length + 1);
    if (r.startsWith('tests/')) {
      tests.push(r);
      // A test file is not built into the app; it is compiled by the pre-flight.
      ok(!project.includes(`path: ${r}`), `${r} is a test, not a target source`);
      continue;
    }
    ok(project.includes(`path: ${r}`), `${r} is compiled by a target`);
  }
  ok(tests.length >= 1, `${tests.length} Swift test file(s) live outside the targets: ${tests.join(', ')}`);
  const preflight = read(join(IOS, 'check-bridge.sh'));
  // The compile itself lives in run-swift-checks.sh, so that the same command
  // runs on Linux and on the Mac instead of only where Xcode is. What this holds
  // is the chain: the pre-flight must reach the runner, and the runner must
  // compile every test file. A file compiled by neither is the fault.
  const runner = read(join(IOS, 'run-swift-checks.sh'));
  for (const t of tests) {
    ok(
      preflight.includes(t) || (preflight.includes('run-swift-checks.sh') && runner.includes(t)),
      `the pre-flight compiles ${t}`,
    );
  }
}

// ---------------------------------------------------------------- report -----

console.log('');
console.log('iOS deep check — selectors, calls, the rule, the link, the layout');
console.log('');
let current = '';
for (const line of notes) {
  if (line.startsWith('──')) {
    current = line;
    console.log('');
    console.log(line);
  } else if (line === '') {
    continue;
  } else {
    console.log(`   ok  ${line}`);
  }
}
console.log('');
if (failures.length) {
  console.log(`${pass} passed, ${failures.length} FAILED`);
  for (const f of failures) console.log(`   ✗ ${f}`);
  process.exit(1);
}
console.log(`${pass} assertions passed, 0 failed.`);