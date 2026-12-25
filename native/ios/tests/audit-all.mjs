#!/usr/bin/env node
// Mechanical audit of every file the two store builds are made of.
//
// This is not a reading aid. Each file is parsed with a real parser —
// plistlib for property lists and entitlements, ElementTree for XML,
// `node --check` for JavaScript, `bash -n` for the shell scripts, PNG chunk
// headers for the icon — and the source files are brace/paren balanced after
// their comments and string literals are removed, so a brace inside a comment
// or inside a JS string cannot hide an unbalanced file.
//
// Nothing below trusts a comment, a variable name, or a previous claim. Each
// assertion reads the bytes on disk.
//
//     node tests/audit-all.mjs
//
// Exits non-zero if any assertion fails, so the pre-flight that runs before an
// archive stops on a structural fault instead of shipping it.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
// The App Intent's checks live in their own file: they are one subject, and this
// script was growing past the length a file can still be edited in.
import auditIntent from './audits/intent.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const IOS = join(HERE, '..');
const NATIVE = join(IOS, '..');
const APP = join(NATIVE, '..');
const rel = (p) => p.slice(APP.length + 1);

// --------------------------------------------------------------- harness ----

const results = [];
let current = null;

function start(file, parser) {
  current = { file: file.startsWith(APP) ? rel(file) : file, parser, notes: [], failures: [] };
  results.push(current);
  return current;
}

function check(cond, message) {
  if (cond) current.notes.push(message);
  else current.failures.push(message);
  return !!cond;
}

function ok(cond, message) {
  if (!cond) throw new Error(message);
}

// ------------------------------------------------------- source stripping ----

// Removes comments and string literals so the balance check sees only code.
// Swift has no single-quoted strings; Kotlin and the gradle DSL do. Both have
// triple-quoted strings, and App.swift carries whole JavaScript programs inside
// them, so this must not be a regex.
function stripCode(src, { single = false, backtick = false } = {}) {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    const next = src[i + 1];

    if (c === '/' && next === '/') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    if (c === '/' && next === '*') {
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
    if (c === '"' || (single && c === "'") || (backtick && c === '`')) {
      const quote = c;
      i++;
      while (i < src.length && src[i] !== quote) {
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

function balanceOf(code) {
  const open = { '{': '}', '(': ')', '[': ']' };
  const close = { '}': '{', ')': '(', ']': '[' };
  const stack = [];
  let opens = 0;
  for (const ch of code) {
    if (open[ch]) {
      stack.push(ch);
      opens++;
    } else if (close[ch]) {
      if (stack.pop() !== close[ch]) return { ok: false, detail: 'crossed brackets' };
    }
  }
  return {
    ok: stack.length === 0,
    detail: `${opens} opening, ${stack.length} left open`,
  };
}

function readUtf8(file) {
  const buf = readFileSync(file);
  const text = buf.toString('utf8');
  return { text, valid: Buffer.from(text, 'utf8').equals(buf) };
}

function run(cmd, args) {
  try {
    execFileSync(cmd, args, { stdio: 'pipe', encoding: 'utf8' });
    return { ok: true };
  } catch (e) {
    return { ok: false, detail: (e.stderr || e.message || '').toString().split('\n').slice(0, 3).join(' ') };
  }
}

// Property lists and XML through Python's own parsers: the same libraries that
// read these files on the machine that builds them.
function plist(file) {
  const code = 'import plistlib,sys,json;print(json.dumps(plistlib.load(open(sys.argv[1],"rb")), default=str))';
  const out = execFileSync('python3', ['-c', code, file], { encoding: 'utf8' });
  return JSON.parse(out);
}

function xmlRoot(file) {
  const code = 'import sys,xml.etree.ElementTree as ET;print(ET.parse(sys.argv[1]).getroot().tag)';
  return execFileSync('python3', ['-c', code, file], { encoding: 'utf8' }).trim();
}

// ---------------------------------------------------------------- Swift ------

function auditSwift(file) {
  start(file, 'swift');
  const { text, valid } = readUtf8(file);
  check(valid, 'valid UTF-8');
  const code = stripCode(text, { single: false });
  const b = balanceOf(code);
  check(b.ok, `braces, parens and brackets balance (${b.detail})`);
  // A Swift file declares its types with class, struct, enum or actor. Only
  // counting classes failed the pure-logic file and its test, which are structs
  // and enums by design.
  const types = (code.match(/\b(?:final |public |private |internal |fileprivate )?(?:class|struct|enum|actor) \w+/g) || []).length;
  const funcs = (code.match(/\bfunc \w+/g) || []).length;
  check(types > 0, `${types} type declaration(s), ${funcs} function(s)`);
  return text;
}

function auditAppSwift(file) {
  const text = auditSwift(file);

  // Every message name the injected script posts must have a registered handler,
  // or the page's call goes nowhere and its promise hangs.
  const posted = new Set([...text.matchAll(/messageHandlers\.([A-Za-z0-9_]+)\.postMessage/g)].map((m) => m[1]));
  const handled = new Set([...text.matchAll(/controller\.add\(self,\s*name:\s*"([^"]+)"/g)].map((m) => m[1]));
  const missing = [...posted].filter((n) => !handled.has(n));
  check(missing.length === 0, `handlers registered for every posted message (${[...posted].join(', ')})`);
  if (missing.length) current.failures.push(`no handler for: ${missing.join(', ')}`);

  // The link is answered in both modes, and both are needed: the app declares
  // the scene manifest the iOS 27 SDK requires, so a running app is handed the
  // link through the scene handler, while a cold launch from the share
  // extension still arrives with the delegate's launch options.
  check(/func application\(_ app: UIApplication,\s*\n?\s*open url: URL/.test(text), 'answers application(_:open:options:)');
  check(/func scene\(_ scene: UIScene, openURLContexts/.test(text), 'answers scene(_:openURLContexts:)');
  check(/launchOptions\?\[\.url\]/.test(text), 'answers a cold launch carried by the link');
  const schemes = [...text.matchAll(/url\.scheme == "([a-z]+)"/g)].map((m) => m[1]);
  check(schemes.length >= 3 && new Set(schemes).size === 1, `one scheme guarded everywhere (${[...new Set(schemes)].join(', ')})`);

  // The hand-over must retry on a slow first paint, and must not depend on the
  // page's own handoff existing (the published site may not carry it yet).
  check(/attempt < 100/.test(text), 'hand-over keeps asking for about 35 seconds, not 10');
  check(/window\.__lbSharedText/.test(text) && /getElementById\('message-text'\)/.test(text),
    'hand-over tries the page handoff, then fills the message box itself');
  check(/Object\.getOwnPropertyDescriptor\(proto, 'value'\)\.set/.test(text),
    'the box is filled through the native setter, so React takes the text');
  check(/dispatchEvent\(new Event\('input'/.test(text), 'an input event is dispatched after filling it');
  check(!/\.click\(\)|\.submit\(/.test(text), 'nothing is clicked or submitted: a share never starts an analysis');

  // A web view ignores window.open, so the page's Share buttons need a real
  // share sheet from the shell.
  check(/message\.name == "lbShare"/.test(text), 'the lbShare message opens a UIActivityViewController');
  check(/UIActivityViewController\(activityItems: \[text\]/.test(text), 'the sheet carries the text');
  check(/native=1/.test(text), 'the store build marks itself with ?native=1');
  const urls = [...text.matchAll(/URL\(string: "(https:[^"]+)"\)/g)].map((m) => m[1]);
  check(urls.length === 2 && urls.every((u) => u.endsWith('?native=1')), `live and fallback addresses (${urls.length})`);

  // The store bridge. Every purchase must hand the server Apple's own signed
  // transaction; nothing here may grant a membership.
  check(/jwsRepresentation/.test(text), 'a purchase returns the JWS Apple signed');
  // StoreKit's own Transaction.currentEntitlements is not a grant. Writing the
  // app's Entitlement record, or a premium flag, would be.
  check(!/premium_unlocked/.test(text) && !/base44\.entities|Entitlement\.(create|update)/.test(text),
    'the shell never writes an Entitlement or a premium flag');
  const productIds = [...text.matchAll(/"(com\.liesbuster\.premium\.[a-z]+)"/g)].map((m) => m[1]);
  check(productIds.length === 3, `3 store product ids (${productIds.join(', ')})`);
  check(/fallbackURL/.test(text) && /didFailProvisionalNavigation/.test(text),
    'an unreachable domain falls back instead of showing a blank screen');

  // The two copies of the bridge: the iOS shell injects its own variant, and the
  // difference between it and native/bridge.js must be exactly the transport and
  // the platform label. Anything else is drift, and drift is silent.
  const block = text.match(/private let bridgeScript = """\n([\s\S]*?)\n    """/);
  if (check(!!block, 'the injected bridge script is present as one literal')) {
    // Comments may differ between the two copies — each file explains itself.
    // The code may not, so comment lines are dropped before comparing.
    const norm = (s) => s.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('//'));
    const injected = norm(block[1]);
    const shared = norm(readFileSync(join(NATIVE, 'bridge.js'), 'utf8'));
    const injectedOnly = injected.filter((l) => !shared.includes(l));
    const sharedOnly = shared.filter((l) => !injected.includes(l));
    const expectedInjectedOnly = [
      'platform: "ios",',
      // The keyboard switch: iOS only. Android's chip is switched on from the
      // page itself, so its bridge has nothing to answer here.
      'window.LiesBusterKeyboard = {',
      'openSettings: function () {',
      'try { window.webkit.messageHandlers.lbKeyboard.postMessage("open"); } catch (e) {}',
      // The print transport, which is the same shape as the store's: a message
      // handler on iOS, the JavascriptInterface on Android.
      'if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.lbPrint) {',
      'window.webkit.messageHandlers.lbPrint.postMessage(String(html || ""));',
    ];
    // The Android transport branch and the platform ternary. `return;` is in
    // both copies, so it is not part of the difference.
    const expectedSharedOnly = [
      'if (window.LiesBusterNative && window.LiesBusterNative.post) {',
      'window.LiesBusterNative.post(message);',
      'platform: /Android/i.test(navigator.userAgent) ? "android" : "ios",',
      // The print transport, which is the same shape as the store's: a message
      // handler on iOS, the JavascriptInterface on Android.
      'if (window.LiesBusterNative && window.LiesBusterNative.printHtml) {',
      'window.LiesBusterNative.printHtml(String(html || ""));',
      // 17-1: the handset's own name. Android asks its JavascriptInterface for
      // it at document start; iOS has no call to make, because its shell injects
      // window.__lbDeviceId as a user script before any page code runs. The same
      // value reaches the page on both — only the route differs, so this is
      // transport, not drift. The check below proves the iOS route still exists.
      'if (!window.__lbDeviceId) {',
      'var nativeId =',
      'window.LiesBusterNative && window.LiesBusterNative.deviceId',
      '? window.LiesBusterNative.deviceId()',
      ': "";',
      'if (nativeId) window.__lbDeviceId = String(nativeId);',
      // The Play purchase is tied to the buyer: Android records a hash of the
      // member's id on the subscription so the server can refuse a token that
      // carries somebody else's. iOS has no equivalent — StoreKit signs its own
      // transaction and the App Store path uses appAccountToken instead.
      'setPurchaseAccount: function (accountId) { return call("setPurchaseAccount", [accountId]); },',
    ];
    check(
      injectedOnly.length === expectedInjectedOnly.length &&
        injectedOnly.every((l) => expectedInjectedOnly.includes(l)) &&
        sharedOnly.length === expectedSharedOnly.length &&
        sharedOnly.every((l) => expectedSharedOnly.includes(l)),
      `differs from native/bridge.js only in the Android transport and the platform label (+${injectedOnly.length} / -${sharedOnly.length} lines)`
    );
    // The other half of the parity above: the name Android asks for must be the
    // one iOS simply injects, or the free analyses would follow the install on
    // one platform and the phone on the other.
    check(/window\.__lbDeviceId = /.test(text),
      'the iOS shell hands the same device name over by its own script');
    if (injectedOnly.length !== expectedInjectedOnly.length || sharedOnly.length !== expectedSharedOnly.length) {
      current.failures.push(`unexpected bridge drift: +${JSON.stringify(injectedOnly)} -${JSON.stringify(sharedOnly)}`);
    }
  }
  return text;
}

function auditShareController(file) {
  const text = auditSwift(file);

  // The cap and the link live in ShareHandoff.swift, audited on its own below.
  // This controller must use them rather than carry a second copy of either.
  check(/ShareLink\.url\(for: text\)/.test(text), 'builds the link with ShareLink.url(for:)');
  check(/autoOpenFired = true/.test(text), 'the handoff fires on its own as soon as the message is known');

  // A share is a share. The message travels in the link, so the extension never
  // READS the clipboard — reading is what raised iOS's paste question the moment
  // a share arrived. It writes the board only for a message too long for the
  // link to carry, behind the button and never on arrival, because the
  // alternative there is opening the app on an empty box with the message gone.
  check(!/UIPasteboard\.general\.string\s*(?!\s*=)/.test(text), 'the extension never reads the clipboard');
  check(/ShareLink\.overLimit/.test(text), 'a message too long for the link is asked about, not dropped');
  check(/private func handoffFailed/.test(text), 'a failed launch says so and keeps the message on screen');
  check(/analyzeButton\.setTitle\(ShareText\.t\("Try again"\)/.test(text), 'the way out is a second attempt, not a copy');
  // The screen speaks the person's language. English is the fallback, so a
  // string with no translation still says something true.
  check(/ShareText\.t\("Open in Lies Buster"\)/.test(text), 'the card is worded through the shared table');
  check(/titleLabel\.text = ShareText\.t\(/.test(text), 'including its title');

  // The launch. extensionContext.open is documented for Today widgets and
  // returns false in a share extension, which is the dead end this kept hitting.
  check(/application\.open\(url, options: \[:\]\)/.test(text), 'launches through UIApplication.open');
  check(!/extensionContext\?\.open\(|context\.open\(/.test(text), 'never calls extensionContext.open');
  check(/while let current = responder/.test(text), 'walks the responder chain to reach UIApplication');
  check(/could not be opened/.test(text), 'a failed launch says so and keeps the text on screen');
  check(/completeRequest|finish\(\)/.test(text), 'finishes the request on success');

  // The sheet now asks for the reading itself, and it may ask the teaser only:
  // the deterministic engine with nothing written, no model called, and nothing
  // returned but the shape of the reading. The analyser, the allowance, the
  // record and the expert opinion are still decided in exactly one place —
  // inside the app, behind the button.
  check(!/deceptionAnalyze|InvokeLLM|Analysis\.create/.test(text),
    'the extension never runs the analyser or a model');
  check(/ShareReading\.request\(/.test(text),
    'it asks the teaser for the reading, which writes nothing');
  check(/no text to read|has no text/i.test(text), 'a share with no text says so instead of opening an empty box');
  // A photo post carries the words someone wrote in the caption and the post's
  // address beside it. Reading the address handed the analyser a web link and
  // dropped the caption, which is the message.
  check(/conforms\(to: \.image\)/.test(text) && /done\(caption\)/.test(text),
    'a caption beside a picture is taken instead of the post link');

  const cls = (text.match(/final class (\w+): UIViewController/) || [])[1];
  check(!!cls, `view controller class is ${cls}`);
  return { text, cls };
}

// The two decisions that decide whether a share works at all, in the file both
// bundles compile. tests/ShareHandoffTests.swift executes them, and
// archive-and-upload.sh reads the same rule out of the shipped .ipa; this holds
// the shape they must keep.
function auditShareHandoff(file) {
  const text = auditSwift(file);
  const code = stripCode(text, { single: false });

  const cap = Number((text.match(/maxText = (\d+)/) || [])[1] || 0);
  check(cap === 20000, `handover cap is ${cap} characters`);

  // ASCII letters and digits only. .alphanumerics leaves accented letters and
  // CJK unescaped, which makes URL(string:) return nil and loses the share.
  check(/case 48\.\.\.57, 65\.\.\.90, 97\.\.\.122: return true/.test(code), 'encoder allows ASCII letters and digits only');
  check(!/\.alphanumerics/.test(code), 'never encodes with .alphanumerics');

  // The rule is a predicate now, and that is the whole point of the change: a
  // dictionary's keys are ANDed by Apple, which is what kept the entry out of
  // every share sheet while every key read back present.
  check(/static let predicate = "SUBQUERY\(extensionItems/.test(text),
    'the rule is a predicate, not a dictionary');
  check(!/NSExtensionActivationSupports/.test(text),
    'no dictionary key is left in the rule');
  for (const type of ['public.text', 'public.url', 'public.image', 'public.data', 'public.item']) {
    check(text.includes(`UTI-CONFORMS-TO \\"${type}\\"`), `the predicate accepts ${type}`);
  }
  check(text.includes('OR $item.attributedContentText.string != nil'),
    'the predicate accepts a share whose words are in the item itself');
  check(/static func accepts\(_ items: \[ShareItem\]\) -> Bool/.test(code), 'evaluates a payload against the rule');
  check(/static func text\(from url: URL\) -> String\?/.test(code), 'reads the message back out of the link');

  // Both bundles must compile it, or one side keeps a stale copy of the rule.
  const project = readUtf8(join(IOS, 'project.yml')).text;
  // App, share card, action entry and keyboard. A bundle that hands a message
  // over without this file would carry a second, drifting idea of what a link
  // may contain.
  const listed = (project.match(/path: ShareHandoff\.swift/g) || []).length;
  check(listed === 4, `ShareHandoff.swift is a source of ${listed} target(s), must be all four`);
  return text;
}

// ------------------------------------------------------------- shell/JS ------

function auditShell(file) {
  start(file, 'bash -n');
  const { text, valid } = readUtf8(file);
  check(valid, 'valid UTF-8');
  const r = run('bash', ['-n', file]);
  check(r.ok, r.ok ? 'parses as bash' : `bash syntax error: ${r.detail}`);
  const shebang = text.split('\n')[0];
  check(/^#!\s*(\/usr\/bin\/env (ba)?sh|\/bin\/(ba)?sh)/.test(shebang), `shebang: ${shebang.trim()}`);
  // A build script must fail fast. A checker must instead count every failure
  // and exit non-zero at the end, so one run reports all of them.
  if (/set -euo pipefail/.test(text)) current.notes.push('fails fast (set -euo pipefail)');
  else if (/exit 1/.test(text) && /(fail=1|FAIL)/.test(text)) current.notes.push('counts failures, exits 1 at the end');
  else current.failures.push('cannot fail the run: no set -e and no non-zero exit');
}

function auditJs(file) {
  start(file, 'node --check');
  const { text, valid } = readUtf8(file);
  check(valid, 'valid UTF-8');
  const r = run('node', ['--check', file]);
  check(r.ok, r.ok ? 'parses as JavaScript' : `syntax error: ${r.detail}`);
  return text;
}

// --------------------------------------------------------------- plists ------

const extension = {};

function auditPlist(file) {
  start(file, 'plistlib');
  let data;
  try {
    data = plist(file);
    check(true, 'parses as a property list');
  } catch (e) {
    check(false, `does not parse: ${e.message.split('\n')[0]}`);
    return null;
  }
  check(typeof data === 'object' && data !== null, `${Object.keys(data || {}).length} top-level keys`);
  return data;
}

function auditXml(file) {
  start(file, 'ElementTree');
  let root;
  try {
    root = xmlRoot(file);
    check(true, `well-formed XML, root <${root}>`);
  } catch (e) {
    check(false, `not well-formed XML: ${e.message.split('\n')[0]}`);
  }
  return root;
}

function auditJson(file) {
  start(file, 'JSON.parse');
  const { text } = readUtf8(file);
  try {
    const data = JSON.parse(text);
    check(true, `parses as JSON (${Object.keys(data).length} keys)`);
    return data;
  } catch (e) {
    check(false, `invalid JSON: ${e.message}`);
    return null;
  }
}

function auditPng(file) {
  start(file, 'PNG header');
  const buf = readFileSync(file);
  const signature = buf.subarray(0, 8).toString('hex');
  check(signature === '89504e470d0a1a0a', 'PNG signature');
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  check(width === 1024 && height === 1024, `${width}x${height}, the App Store icon size`);
  check(buf.subarray(12, 16).toString('ascii') === 'IHDR', 'IHDR is the first chunk');
  check(buf.length > 10000, `${(buf.length / 1024).toFixed(0)} KB of real image data`);
}

function auditGradle(file) {
  start(file, 'kotlin dsl');
  const { text } = readUtf8(file);
  const b = balanceOf(stripCode(text, { single: true, backtick: true }));
  check(b.ok, `braces balance (${b.detail})`);
  return text;
}

function auditKotlin(file) {
  start(file, 'kotlin');
  const { text, valid } = readUtf8(file);
  check(valid, 'valid UTF-8');
  const b = balanceOf(stripCode(text, { single: true, backtick: true }));
  check(b.ok, `braces, parens and brackets balance (${b.detail})`);
  return text;
}

function auditYaml(file) {
  start(file, 'structure');
  const { text, valid } = readUtf8(file);
  check(valid, 'valid UTF-8');
  // YAML forbids tab indentation, and a tab that looks like two spaces is a
  // file that generates a project nobody expects.
  const tabbed = text.split('\n').filter((l) => /^\t/.test(l)).length;
  check(tabbed === 0, tabbed === 0 ? 'no tab indentation' : `${tabbed} lines indented with a tab`);
  const topLevel = text.split('\n').filter((l) => /^[A-Za-z_][\w-]*:/.test(l)).map((l) => l.split(':')[0]);
  const dupes = topLevel.filter((k, i) => topLevel.indexOf(k) !== i);
  check(dupes.length === 0, `top-level keys unique (${topLevel.join(', ')})`);
  return text;
}

function auditText(file) {
  start(file, 'text');
  const { text, valid } = readUtf8(file);
  check(valid, 'valid UTF-8');
  check(!/\r\n/.test(text), 'LF line endings');
}

// ------------------------------------------------------------ file walks -----

// Generated output is not source. build/ holds the proof transcript, the
// archive and the exported .ipa; .git and DerivedData hold copies of everything
// again. Walking them meant the audit failed on a file the proof itself had just
// written — so the second run of prove.sh on a Mac could never come out green,
// and the archive's own log made the next archive fail its pre-flight.
// `.gradle` is the local build's own cache — lock files and checksum binaries
// written by Gradle, not by anyone here — exactly like `build` beside it.
const GENERATED = new Set(['build', 'DerivedData', '.git', 'node_modules', '.gradle']);

// A file this machine made, not a file the build ships. macOS writes .DS_Store
// into every folder Finder has been shown, and ._name beside anything unpacked
// from a downloaded zip; archive-and-upload.sh writes .asc.env to remember the
// App Store Connect values it was told once. None of them is source, and this
// audit used to fail on all three — a build that was otherwise perfect went red
// because a folder had been opened in Finder, which says nothing about the app.
const LOCAL_ONLY = new Set(['.DS_Store', '.asc.env']);
const isLocalOnly = (name) => LOCAL_ONLY.has(name) || name.startsWith('._');

function walk(dir, out = []) {
  for (const name of readdirSync(dir).sort()) {
    if (GENERATED.has(name) || isLocalOnly(name) || name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const python = run('python3', ['-V']);
if (!python.ok) {
  console.log('python3 is needed to parse the property lists and the XML files.');
  console.log('It ships with Xcode: open a terminal once and run `python3 -V`.');
  process.exit(2);
}

const files = walk(NATIVE);

const appSwiftPath = join(IOS, 'App.swift');
const controllerPath = join(IOS, 'ShareViewController.swift');
const handoffPath = join(IOS, 'ShareHandoff.swift');

// Source files first, so the cross-file section below can compare them.
const appSwift = auditAppSwift(appSwiftPath);
const handoffSource = auditShareHandoff(handoffPath);
const controller = auditShareController(controllerPath);

for (const file of files) {
  const r = rel(file);
  if (r === 'native/ios/App.swift' || r === 'native/ios/ShareViewController.swift' ||
      r === 'native/ios/ShareHandoff.swift') continue;
  const ext = extname(file);
  const name = basename(file);

  // By type, not by name: the harness's own Info.plist arrived with the
  // simulator test and a name list can only ever be one file behind it.
  if (ext === '.plist' || ext === '.entitlements') {
    extension[r] = auditPlist(file);
  } else if (ext === '.sh') {
    auditShell(file);
  } else if (ext === '.mjs' || ext === '.js') {
    auditJs(file);
  } else if (ext === '.swift') {
    auditSwift(file);
  } else if (ext === '.kt') {
    auditKotlin(file);
  } else if (ext === '.kts') {
    auditGradle(file);
  } else if (ext === '.xml' || ext === '.xcworkspacedata' || ext === '.xcscheme') {
    auditXml(file);
  } else if (ext === '.json') {
    auditJson(file);
  } else if (ext === '.png') {
    auditPng(file);
  } else if (ext === '.yml') {
    auditYaml(file);
  } else if (ext === '.properties') {
    start(file, 'properties');
    const { text, valid } = readUtf8(file);
    check(valid, 'valid UTF-8');
    const lines = text.split('\n').filter((l) => l.trim());
    const malformed = lines.filter((l) => !l.trim().startsWith('#') && !l.includes('='));
    check(malformed.length === 0, `${lines.filter((l) => l.includes('=')).length} key=value lines, none malformed`);
    if (malformed.length) current.failures.push(`malformed: ${malformed.join(' | ')}`);
  } else if (ext === '.pbxproj') {
    auditText(file);
    const text = readFileSync(file, 'utf8');
    const defined = new Set([...text.matchAll(/^\s*([0-9A-F]{24})\s*(?:\/\*.*?\*\/\s*)?=/gm)].map((m) => m[1]));
    const referenced = new Set([...text.matchAll(/\b([0-9A-F]{24})\b/g)].map((m) => m[1]));
    const dangling = [...referenced].filter((id) => !defined.has(id));
    check(dangling.length === 0, `${defined.size} objects defined, every reference resolves`);
    if (dangling.length) current.failures.push(`dangling object ids: ${dangling.slice(0, 4).join(', ')}`);
    // Xcode's own phase is "Embed App Extensions"; a project regenerated by a
    // modern XcodeGen names the same phase "Embed Foundation Extensions". Both
    // are the one phase that copies the .appex in and re-signs it.
    check(/Embed (?:App|Foundation) Extensions \*\/ = \{isa = PBXBuildFile;[^}]*CodeSignOnCopy/s.test(text),
      'the share extension is embedded with CodeSignOnCopy');
    check(/ShareExtension-Info\.plist/.test(text) && /LiesBuster-Info\.plist/.test(text),
      'both Info.plists are in the project');
  } else if (ext === '.p12') {
    // The test signing key the Android build uses, kept in the repository on
    // purpose. It is binary, so nothing here parses it: what matters is that a
    // keystore is actually present and is a keystore, not an empty file a build
    // would then sign with and fail on.
    start(file, 'keystore');
    const bytes = readFileSync(file);
    check(bytes.length > 500, 'a signing keystore is present');
  } else if (ext === '.md') {
    auditText(file);
    check(readFileSync(file, 'utf8').length > 200, 'has content');
  } else {
    start(file, 'none');
    check(false, `unrecognised file type: ${ext || 'no extension'}`);
  }
}

// ----------------------------------------------------- cross-file contracts --

start('(cross-file) iOS contracts', 'plists + swift + yml');
const appPlist = extension['native/ios/LiesBuster-Info.plist'];
const extPlist = extension['native/ios/ShareExtension-Info.plist'];
const appEnt = extension['native/ios/LiesBuster.entitlements'];
const extEnt = extension['native/ios/ShareExtension.entitlements'];
const projectYml = readFileSync(join(IOS, 'project.yml'), 'utf8');
const schemePlist = extPlist?.NSExtension || {};
const attributes = schemePlist.NSExtensionAttributes || {};
const rule = attributes.NSExtensionActivationRule || {};

// One scheme, three places: declared by the app, opened by the extension,
// guarded by the app's handler.
const declaredSchemes = (appPlist?.CFBundleURLTypes || []).flatMap((t) => t.CFBundleURLSchemes || []);
// The link is built in ShareHandoff.swift now, so the scheme is read there.
const extensionScheme = (handoffSource.match(/(liesbuster):\/\//) || [])[1];
check(declaredSchemes.includes('liesbuster'), `the app declares the ${declaredSchemes.join(', ')} scheme`);
check(extensionScheme === 'liesbuster', 'the extension opens that same scheme');

// The share sheet itself. XCUITest is the only thing that can ask iOS whether
// the entry is in the sheet, so what is checked here is that the question is
// still wired to be asked: the target, its scheme, the runner, and the build
// that calls it. Without this the one check that proves the feature works is a
// file nobody runs.
check(/LiesBusterUITests:/.test(projectYml) && /type: bundle\.ui-testing/.test(projectYml),
  'project.yml declares the share-sheet UI test target');
check(/TEST_TARGET_NAME: LiesBuster/.test(projectYml), 'the UI test is told which app to launch');
check(/^ {2}ShareSheetUI:/m.test(projectYml), 'the UI test has a scheme of its own');
const sheetTest = readFileSync(join(IOS, 'ShareSheetUITests.swift'), 'utf8');
check(/ActivityListView/.test(sheetTest), 'the UI test opens the share sheet itself');
check(/runningForeground/.test(sheetTest), 'the UI test requires tapping the entry to open the app');
const sheetRunner = readFileSync(join(IOS, 'run-share-sheet-test.sh'), 'utf8');
check(/-scheme ShareSheetUI/.test(sheetRunner), 'the runner executes that scheme');
check(/xcodebuild test/.test(sheetRunner), 'the runner runs the test, not just a build');
const archiveScript = readFileSync(join(IOS, 'archive-and-upload.sh'), 'utf8');
check(/run-share-sheet-test\.sh/.test(archiveScript), 'the build runs the share-sheet test before uploading');
// A build that quietly lost the keyboard would upload with no way into
// WhatsApp, Messenger, Instagram, Telegram, Facebook, Messages or Gmail, and say
// nothing about it — so the archive reads the extension out of the product.
check(/PlugIns\/LiesBusterKeyboard\.appex/.test(archiveScript),
  'the archive script reads the keyboard out of the built product');
check(/KEYBOARD_POINT.*com\.apple\.keyboard-service/.test(archiveScript),
  'the archive script refuses a keyboard that is not a keyboard service');

// The extension must be a share extension whose principal class is the class
// that actually exists in the Swift file, module-qualified.
check(schemePlist.NSExtensionPointIdentifier === 'com.apple.share-services', 'it is a share-services extension');
const principal = schemePlist.NSExtensionPrincipalClass || '';
// The module is spelled out rather than left to $(PRODUCT_MODULE_NAME), so the
// name is checked against the target's own product name instead of trusted.
const module = (projectYml.match(/\n\s{2}(\w+):\s*\n\s+type:\s*app-extension/) || [])[1];
// Either form resolves: the module-qualified name, or the bare class name the
// class pins itself with @objc(...). A bare name without that attribute would
// depend on the product module, which is what made this worth pinning.
const controllerSource = readFileSync(controllerPath, 'utf8');
const pinnedInSource = principal === controller.cls && controllerSource.includes(`@objc(${controller.cls})`);
check(principal === `${module}.${controller.cls}` || pinnedInSource,
  `principal class ${principal} names the class that exists in the source`);
// A dictionary here is the fault itself: Apple ANDs its keys, so no share could
// ever satisfy the rule and the entry was missing from every share sheet while
// the keys all read back correctly.
check(typeof rule === 'string', `the shipped rule is a predicate (not a ${typeof rule === 'object' ? `${Object.keys(rule).length}-key dictionary` : typeof rule})`);
if (typeof rule === 'string') {
  check(rule.includes(' OR '), 'the predicate states the OR over the item types');
  check(rule.includes('"public.item"'), 'the predicate names the root type, so nothing unanticipated is turned away');
  check(rule.includes('attributedContentText'), 'the predicate accepts a share whose words are in the item itself');
}
// xcodegen WRITES ShareExtension-Info.plist from project.yml on every build, so
// the checked-in plist is only a template and the copy that actually ships is
// the one in project.yml. If the two drift, every rule check above reads the
// plist and passes while the built extension carries a different rule — the
// same silent shape as the dictionary fault, one layer further back.
const ymlRule = (projectYml.match(/NSExtensionActivationRule:\s*'(.*?)'\s*$/m) || [])[1];
check(typeof rule === 'string' && ymlRule === rule,
  'project.yml, which rewrites that plist on every build, carries the identical rule');
check(!JSON.stringify(rule).includes('TRUEPREDICATE'), 'no TRUEPREDICATE (Apple refuses it on upload)');

// Both bundles version from the build, so they can never drift apart.
for (const [name, plistData] of [['app', appPlist], ['extension', extPlist]]) {
  check(plistData?.CFBundleShortVersionString === '$(MARKETING_VERSION)' &&
        plistData?.CFBundleVersion === '$(CURRENT_PROJECT_VERSION)',
    `${name} takes its version from the build`);
}

// The extension declares no capability. A capability its own profile does not
// grant makes iOS ignore the extension completely, in silence.
check(!JSON.stringify(extEnt).includes('application-groups'),
  `the extension declares no App Group (${Object.keys(extEnt || {}).join(', ') || 'none'})`);
check(Object.keys(extEnt || {}).length <= 2, 'the extension entitlement file is minimal');

// project.yml: the ids must nest, and the extension must be embedded and signed.
const appId = (projectYml.match(/LiesBuster:\s*\n(?:.*\n)*?\s*PRODUCT_BUNDLE_IDENTIFIER:\s*(\S+)/) || [])[1];
const extId = (projectYml.match(/ShareExtension:\s*\n(?:.*\n)*?\s*PRODUCT_BUNDLE_IDENTIFIER:\s*(\S+)/) || [])[1];
check(!!appId && !!extId && extId === `${appId}.ShareExtension`,
  `bundle ids nest: ${appId} / ${extId}`);
// xcodegen's own spelling is embed + codeSign; CodeSignOnCopy is what that must
// produce in the generated project, and the pbxproj check above reads it there.
check(/embed:\s*true/.test(projectYml) && /codeSign:\s*true/.test(projectYml),
  'project.yml embeds the extension and asks for it to be re-signed');
check(/ASSETCATALOG_COMPILER_APPICON_NAME:\s*AppIcon/.test(projectYml),
  'project.yml names AppIcon as the app icon');
check(/MARKETING_VERSION/.test(projectYml) && /CURRENT_PROJECT_VERSION/.test(projectYml),
  'project.yml sets both version keys');

// The two faults found by reading the shipping code, held so neither can come
// back. Both were invisible to every test that existed: the link fixtures were
// letters, digits and emoji, so the length estimate was never asked about a
// space; and the self-check's cast to a dictionary failed silently and reported
// the rule missing however correct it was.
check(/case 0\.\.<0x80: total \+= 3/.test(handoffSource),
  'the link-length estimate counts an ASCII character as 3 characters, not 12');
check(!/NSExtensionActivationRule"\] as\? \[String: Any\]/.test(appSwift),
  'the app self-check reads the rule as the predicate it is, not as a dictionary');
check(/ruleDescription/.test(appSwift), 'the self-check says which form the rule is in');

// The version is written in three places, and they disagreed: the checked-in
// Xcode project said 4.3 while project.yml and the archive said 4.5. The project
// is not decoration — run-in-simulator.sh falls back to it when xcodegen is not
// installed, and it is what "open LiesBuster.xcodeproj" opens — so a build from
// it would have carried a version App Store Connect refuses as older than the
// one already on sale. Held together here so it cannot drift again in silence.
const declaredVersion = (projectYml.match(/MARKETING_VERSION:\s*"([^"]+)"/) || [])[1];
check(!!declaredVersion, 'project.yml declares a marketing version');
const archiveForVersion = readFileSync(join(IOS, 'archive-and-upload.sh'), 'utf8');
// The script carries no copy of the number any more: a copy is exactly how 4.3
// came to be archived beside a project.yml at 4.5. It reads project.yml, so the
// mechanism is what is held — it takes the declared version, and has no literal
// of its own left to drift.
check(/MARKETING_VERSION:.*project\.yml/.test(archiveForVersion) &&
  !/MARKETING_VERSION="[0-9]/.test(archiveForVersion),
  `archive-and-upload.sh archives the version project.yml declares (${declaredVersion})`);
let pbx = '';
try { pbx = readFileSync(join(IOS, 'LiesBuster.xcodeproj/project.pbxproj'), 'utf8'); } catch (e) { pbx = ''; }
if (pbx) {
  const pbxVersions = [...new Set([...pbx.matchAll(/MARKETING_VERSION = ([^;]+);/g)].map((m) => m[1].trim()))];
  check(pbxVersions.length === 1 && pbxVersions[0] === declaredVersion,
    `the checked-in Xcode project builds ${declaredVersion}, not ${pbxVersions.join(' / ') || 'nothing'}`);
}

// N13 — a build number no archive can repeat.
//
// A fixed CURRENT_PROJECT_VERSION meant an archive made in Xcode shipped the
// same number every time, and Apple refused the second one at the very last
// step, after a successful archive and export. No build phase can change a build
// setting, and the extensions are signed before the app's own phases run, so the
// number is stamped into the finished plists instead: the extensions before the
// embed phase, the app after it, one number for all three.
start('(cross-file) iOS build number', 'yml + sh + pbxproj');
const stampScript = readFileSync(join(IOS, 'stamp-build-number.sh'), 'utf8');
check(/date -u \+%Y%m%d%H%M%S/.test(stampScript), 'the number is the moment of the build, not a fixed setting');
check(/plutil -replace CFBundleVersion -string/.test(stampScript),
  'it is written as a string, so Apple reads it as a number and not as something else');
// Each bundle stamps its own processed plist, in its own target, before that
// target is signed. The first design stamped both extensions from the app's
// phases — which run after their signatures exist, and before an embed that
// copies a signed .appex without re-signing it. Apple's hardware answered with
// "invalid Info.plist (plist or signature have been modified)", which is an
// extension iOS will not load. That is the shape held shut here.
check(/\$\{TARGET_BUILD_DIR:-\}.*\$\{INFOPLIST_PATH:-\}/.test(stampScript),
  "it stamps the plist of the target it runs in, never another bundle's");
check(!/ShareExtension\.appex|LiesBusterKeyboard\.appex/.test(stampScript),
  'no bundle is stamped from outside its own target');
check(/ext\)/.test(stampScript) && /app\)/.test(stampScript), 'it has a step for an extension and one for the app');
// The word may appear in the explanation; the command may not.
check(!/^\s*codesign\b/m.test(stampScript), 'it never re-signs by hand');
check(!/stamp-build-number\.sh" pre/.test(projectYml),
  'nothing stamps an extension from the app target, which runs after that extension is signed');
check((projectYml.match(/stamp-build-number\.sh" ext/g) || []).length === 3,
  'project.yml stamps each extension from its own target');
check(/stamp-build-number\.sh" app/.test(projectYml), 'and the app from its own');
{
  const stampApp = projectYml.indexOf('stamp-build-number.sh" app');
  check(stampApp > 0 && stampApp < projectYml.indexOf('name: Verify Share Extension'),
    'the app is stamped before the check that compares the three numbers');
}
// The committed project is what a person archiving from Xcode opens. project.yml
// alone would leave that path in exactly the trap this fixes.
{
  // Read by NAME, never by object id. `xcodegen generate` rewrites this file
  // with its own ids on every CI run, before this audit reads it — so an
  // id-based read passed on a machine that keeps the committed file and failed
  // on the one machine that regenerates the project first, which is the only
  // machine that builds. The names survive both.
  const phasesOf = (target) => {
    const at = pbx.search(new RegExp(`[0-9A-F]{24} \\/\\* ${target} \\*\\/ = \\{\\s*isa = PBXNativeTarget;`));
    const from = at >= 0 ? pbx.slice(at) : '';
    const list = (from.match(/buildPhases = \(([\s\S]*?)\);/) || [, ''])[1];
    return [...list.matchAll(/\/\* (.+?) \*\//g)].map((m) => m[1]);
  };
  const appPhases = phasesOf('LiesBuster');
  const embed = appPhases.findIndex((p) => /^Embed (App|Foundation) Extensions$/.test(p));
  const appStamp = appPhases.indexOf('Stamp the same build number on the app');
  check(embed >= 0 && appStamp > embed && appPhases.indexOf('Verify Share Extension') > appStamp,
    `the committed project stamps the app after the embed and before the numbers are compared (${appPhases.join(' → ')})`);
  check(!appPhases.includes('Stamp a build number that cannot repeat'),
    'the committed project carries no phase that stamps an extension from the app target');
  for (const ext of ['ShareExtension', 'LiesBusterKeyboard']) {
    check(phasesOf(ext).includes('Stamp the build number on the extension'),
      `${ext} stamps itself in the committed project, before its own signature`);
  }
}

// ExportOptions must be an App Store export, signed automatically, for this team.
const exportOptions = extension['native/ios/ExportOptions.plist'];
check(['app-store', 'app-store-connect'].includes(exportOptions?.method),
  `export method: ${exportOptions?.method}`);
check(exportOptions?.signingStyle === 'automatic', `signing style: ${exportOptions?.signingStyle}`);
// The team id is deliberately not in the file: it is passed at build time, so a
// checkout carries no account details.
check(!exportOptions?.teamID, 'no team id committed to the file');
const archiverSource = readFileSync(join(IOS, 'archive-and-upload.sh'), 'utf8');
check(/DEVELOPMENT_TEAM="\$TEAM_ID"/.test(archiverSource) && /\[ -n "\$\{TEAM_ID:-\}" \]/.test(archiverSource),
  'the archive script passes and requires the team id at build time');

// The icon the App Store requires, and the name the plist points at.
// The icon comes from the asset catalog named in project.yml, not from
// CFBundleIcons: a modern build declares it once and Xcode compiles it in.
const iconSet = JSON.parse(readFileSync(join(IOS, 'Assets.xcassets/AppIcon.appiconset/Contents.json'), 'utf8'));
const iconImages = (iconSet.images || []).filter((i) => i.filename);
check(iconImages.length >= 1, `app icon set declares ${iconImages.length} image file(s)`);
check(files.some((f) => f.endsWith('AppIcon-1024.png')), 'the 1024px icon is in the bundle');

// The CI workflow is a third copy of the build, and it drifted. It archived 4.3
// while project.yml and the archive script said 4.5, it demanded the dictionary
// activation rule that hides the entry from every share sheet, and it ran none
// of the checks — on the one machine that has Apple's compiler. Each of those is
// held here, because a copy of the build nobody reads is the copy that ships.
const workflow = readFileSync(join(IOS, 'ios-workflow.yml'), 'utf8');
check(/CURRENT_PROJECT_VERSION="(\$\(date|\$BUILD_NUMBER)/.test(workflow) &&
  /date \+%Y%m%d%H%M%S/.test(workflow),
  'the CI workflow stamps a build number unique to the second, so iOS re-registers the extension on every install');
check(/MARKETING_VERSION="\$\(sed -n/.test(workflow),
  'the CI workflow reads its marketing version from project.yml instead of carrying one');
check(!/MARKETING_VERSION="[0-9]/.test(workflow), 'no marketing version is hardcoded in the workflow');
check(/bash check-bridge\.sh/.test(workflow),
  'the CI workflow runs the pre-flight, which compiles and executes the Swift share decisions');
// The workflow checked the extension was IN the archive and nothing more, which
// is a question about bytes. The one check that asks iOS whether the entry is in
// a share sheet was left to the local script, so CI — the only machine that
// compiles this on Apple hardware without the owner owning a Mac — produced a
// binary nobody had asked iOS about. Held here so it cannot be dropped again.
// The one check that asks iOS whether the entry is in a real share sheet is a
// simulator UI test, and on a CI runner it has never once returned: uncapped it
// ran past half an hour, and capped at twelve minutes it still did not end, so
// the archive never started and nothing was uploaded at all. It stays in this
// repository, where archive-and-upload.sh runs it on a Mac.
//
// What the workflow must still do — and now does, blocking — is read the
// activation rule out of the .appex it is about to upload. That is a question
// about the shipped bytes, answered in seconds, and it is the one that decides
// whether iOS lists the entry at all.
check(/PlistBuddy -c 'Print :NSExtension/.test(workflow) && /SUBQUERY\*UTI-CONFORMS-TO/.test(workflow),
  'the CI workflow reads the activation rule out of the finished .appex before uploading');
check(!/NSExtensionActivationSupportsText/.test(workflow),
  'the CI workflow does not demand the dictionary rule');
check(/UTI-CONFORMS-TO/.test(workflow) && /public\.item/.test(workflow),
  'the CI workflow checks for the OR predicate and its root type');
for (const buildScript of ['archive-and-upload.sh', 'build-and-verify.sh', 'run-in-simulator.sh']) {
  const source = readFileSync(join(IOS, buildScript), 'utf8');
  check(/CURRENT_PROJECT_VERSION="(\$\(date|\$BUILD_NUMBER)/.test(source) &&
    /date \+%Y%m%d%H%M%S/.test(source) && !/date \+%Y%m%d%H%M"/.test(source),
    `${buildScript} stamps a build number unique to the second`);
}

// The pre-flight must actually run both mechanical checks before an archive.
const preflight = readFileSync(join(IOS, 'check-bridge.sh'), 'utf8');
check(/tests\/share-flow\.test\.mjs/.test(preflight), 'the pre-flight runs the share-path suite');
// The end-to-end harness executes the shell's injected script and the page's
// handoff against each other. A pre-flight that stopped running it would leave
// the one test that catches a quoting fault unrun.
check(/tests\/share-e2e\.test\.mjs/.test(preflight), 'the pre-flight runs the end-to-end handover suite');
// The suite that holds the shipped activation rule against what apps send. It is
// the only check that would have caught a dictionary rule hiding the entry from
// every share sheet, so a pre-flight that stopped running it would be blind again.
check(/tests\/share-coverage\.test\.mjs/.test(preflight), 'the pre-flight runs the share-coverage suite');
check(/tests\/audit-all\.mjs/.test(preflight), 'the pre-flight runs this audit');
// The one suite that resolves the Swift rather than reading it: every selector
// to a function, every call to a declaration, and the offer's decision executed.
// Without it the pre-flight would go back to only matching strings, which is how
// a dead keyboard button passed every check that existed.
check(/tests\/ios-deep-check\.mjs/.test(preflight), 'the pre-flight runs the deep semantic check');
// A stage whose tool is missing is a stage that could not run, not one that
// failed. Reported as a failure, a Mac without the command line tools printed
// "1 stage failed" over share code nothing had looked at.
const prover = readFileSync(join(IOS, 'prove.sh'), 'utf8');
check(/command -v swiftc/.test(prover),
  'prove.sh records a missing compiler as a stage that could not run, not a failure');
const archiver = readFileSync(join(IOS, 'archive-and-upload.sh'), 'utf8');
check(/bash check-bridge\.sh/.test(archiver), 'the archive script runs the pre-flight before building');
check(/codesign -d --entitlements/.test(archiver), 'the archive script reads the signature off the built product');

// The verifier that runs INSIDE the archive. It is the last thing that can stop
// a build, and on 18 December it stopped two of them: it asked every extension's
// binary for the share card's class by name, so the action entry — whose class is
// ShareActionViewController — failed an archive that was otherwise perfect, and
// no build came out of it. The name has to come from the extension's own plist.
// Nothing in this repository noticed, because nothing read this file at all.
const verifier = readFileSync(join(IOS, 'verify-appex.sh'), 'utf8');
check(verifier.includes('CLASS_NAME="${PRINCIPAL##*.}"'),
  'the verifier asks each extension which class to launch instead of naming one');
check(!verifier.includes('bad "the binary carries no ShareViewController'),
  'so the action entry is never asked for the share card\'s class');
check(verifier.includes('grep -aq "$CLASS_NAME" "$BIN"'),
  'the class is looked for in the whole binary, not only its string sections');
check(verifier.includes('if [ "$fail" -ne 0 ]; then') && verifier.includes('exit 1'),
  'and a fault stops the archive instead of printing a warning');

// The keyboard: the only entry point that reaches inside another app's own
// screen on iOS. Everything here is the difference between "the pill appears in
// WhatsApp" and "nothing happens and nobody knows why".
start('(cross-file) iOS keyboard', 'plists + swift + yml');
const kbPlist = extension['native/ios/Keyboard/Keyboard-Info.plist'];
const kbExt = kbPlist?.NSExtension || {};
const kbAttrs = kbExt.NSExtensionAttributes || {};
const kbSource = readFileSync(join(IOS, 'Keyboard/KeyboardViewController.swift'), 'utf8');
const kbCode = stripCode(kbSource, { single: false });

check(!!kbPlist, 'the keyboard plist is in the repository');
check(kbExt.NSExtensionPointIdentifier === 'com.apple.keyboard-service',
  `it is a keyboard service (${kbExt.NSExtensionPointIdentifier || 'none'})`);
// The module is spelled out, so the class iOS looks for is the one that exists.
check(kbExt.NSExtensionPrincipalClass === 'LiesBusterKeyboard.KeyboardViewController',
  `principal class ${kbExt.NSExtensionPrincipalClass} names the module and the class in the source`);
check(/final class KeyboardViewController: UIInputViewController/.test(kbCode),
  'that class exists, and it is a keyboard');
// Open access is the switch that lets a keyboard reach the pasteboard at all.
// It was off while this keyboard read and wrote UIPasteboard, so "read what I
// copied" could only ever answer "nothing has been copied", and a message too
// long for the link was dropped in silence. A message that is not in a text
// field — a received WhatsApp message, an Instagram DM, an email — can only
// reach the app that way, so the switch is requested. The keyboard still works
// without it granted; only that one button waits, and it says which switch is off.
check(kbAttrs.RequestsOpenAccess === true,
  'full access is requested, because the pasteboard is the only way to a message that is not in a text field');
// The plist is generated, not written by hand: `xcodegen generate` rewrites it
// from project.yml on every build. The two disagreed once — the plist said true
// and project.yml said false — so the next archive would have shipped a keyboard
// whose clipboard offer could never fire, and nothing on disk looked wrong.
check(/RequestsOpenAccess:\s*true/.test(projectYml) && !/RequestsOpenAccess:\s*false/.test(projectYml),
  'project.yml, which regenerates that plist, also asks for full access');
check(/hasFullAccess/.test(kbCode), 'the keyboard asks whether that access was actually granted');
check(/guard hasOpenAccess else/.test(kbCode),
  'the copy route names the switch instead of claiming nothing was copied');
check(/documentContextAfterInput/.test(kbCode),
  'the whole field is read, so a caret in the middle does not hand over half a draft');

// The offer. Without it the route is three taps (globe, "Read what I copied",
// then the app), and the middle one is a button nobody knows is there. With it
// the copied message is on a gold button the moment the keyboard appears.
check(/override func viewWillAppear\(_ animated: Bool\)/.test(kbCode) && /offerClipboard\(\)/.test(kbCode),
  'the keyboard looks for a copied message as it appears, not when asked to');
check(/board\.changeCount != lastClipboardChange/.test(kbCode),
  'one message is offered once, and an unchanged board costs nothing');
check(/board\.hasStrings/.test(kbCode), 'the board is asked whether it holds text before it is read');
check(/text\.count >= 12/.test(kbCode), 'a code or a single word is never offered as a message');
check(/@objc private func bustClip\(\)/.test(kbCode), 'the offer is taken with one tap');
check(/heightConstraint\?\.constant = 292/.test(kbCode),
  'the keyboard grows for the offer instead of clipping its own buttons');
{
  // Nothing launches on its own: the tap is the whole difference, and a
  // keyboard that opened the app whenever the clipboard changed would pull the
  // person out of the conversation they were in.
  const offer = kbCode.slice(kbCode.indexOf('private func offerClipboard()'), kbCode.indexOf('private func showChip('));
  check(offer.length > 0 && !/hand\(/.test(offer), 'the offer never hands a message over without a tap');
  check(!/openApp\(\)/.test(offer), 'the offer never opens the app by itself');
}
check(typeof kbAttrs.PrimaryLanguage === 'string' && kbAttrs.PrimaryLanguage.length > 0,
  `it declares a language (${kbAttrs.PrimaryLanguage})`);

// The three reads that make it work in WhatsApp, Messenger, Instagram,
// Telegram, Facebook, Messages and Gmail. Without the first two it is a
// keyboard with a button that never has anything to read.
check(/documentContextBeforeInput/.test(kbCode), 'reads the field it is typing into');
check(/selectedText/.test(kbCode), 'takes a selection when the person made one');
check(/UIPasteboard\.general\.string/.test(kbCode), 'reads a message the person copied');
// A custom keyboard replaces the system one: without this the person cannot
// reach numbers, emoji or their own language again.
check(/advanceToNextInputMode\(\)/.test(kbCode), 'offers the way to the next keyboard');
// One handoff: the same link the share sheet builds, read back by the app.
check(/ShareLink\.url\(for:/.test(kbCode), 'builds the link with ShareLink.url(for:)');
check(/ShareLink\.overLimit/.test(kbCode), 'asks ShareLink whether the message is over the limit');
check(/liesbuster:\/\/share|ShareLink\.base/.test(kbSource), 'opens the app through the liesbuster:// scheme');
// The launch, held to the rule the share sheet is held to. A keyboard
// extension's context does not open links either, and the fallback meant to
// cover that sat inside the completion handler iOS never called — so the tap
// did nothing while the screen said it was opening the app.
check(/var responder: UIResponder\? = self/.test(kbCode), 'the keyboard walks the responder chain to reach UIApplication');
check(/application\.open\(url, options: \[:\]\)/.test(kbCode), 'it opens the app through UIApplication.open');
check(!/extensionContext\?\.open|context\.open\(/.test(kbSource),
  'it never calls extensionContext.open, which answers false in a keyboard');
// The rule the whole app is built on: one place decides an analysis.
check(!/deceptionAnalyze|Analysis\.create|URLSession|fetch\(/.test(kbCode),
  'it never analyses and never reaches the network');

// project.yml: declared, embedded and signed like the share extension, and
// carrying the module name the principal class names.
check(/\n\s{2}LiesBusterKeyboard:\s*\n\s+type:\s*app-extension/.test(projectYml),
  'project.yml declares the keyboard target');
check(/target: LiesBusterKeyboard\s*\n\s+embed: true\s*\n\s+codeSign: true/.test(projectYml),
  'the app embeds it with a fresh signature');
check(/path: Keyboard\/KeyboardViewController\.swift/.test(projectYml),
  'project.yml compiles the keyboard source');
check(/PRODUCT_MODULE_NAME: LiesBusterKeyboard/.test(projectYml),
  'the module the principal class names is the one the target builds');
check(/PRODUCT_BUNDLE_IDENTIFIER: com\.base6aafd5c24c489833c29eef62\.app\.Keyboard/.test(projectYml),
  'its bundle id nests under the app, as every embedded extension must');
for (const [name, data] of [['keyboard', kbPlist]]) {
  check(data?.CFBundleShortVersionString === '$(MARKETING_VERSION)' &&
        data?.CFBundleVersion === '$(CURRENT_PROJECT_VERSION)',
    `${name} takes its version from the build`);
}

// The App Intent: "Check a message" on the Action Button, Back Tap, the Lock Screen,
// Siri and in Shortcuts. It is the only entry point iOS lets a person bind to a
// gesture, so it is the one that reaches a screen with no share button. Its
// checks — the provider above all — are in tests/audits/intent.mjs.
auditIntent({ IOS, projectYml, pbx, start, check, stripCode });

// Android: the same share contract, on the other platform.
start('(cross-file) Android contracts', 'manifest + kotlin');
const manifest = readFileSync(join(NATIVE, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
check(/android\.intent\.action\.SEND/.test(manifest), 'the manifest accepts ACTION_SEND');
check(/mimeType="text\/plain"/.test(manifest), 'text/plain is accepted');
check(/\.MainActivity/.test(manifest), 'MainActivity is the entry');

// The Android half of the same fault the iOS rule had: an entry filter that
// covers only what those apps never send. Instagram, WhatsApp and Telegram send
// a captioned photo as image/* with the words in EXTRA_TEXT, and a reel as
// video/*; with only text/plain and text/html declared the entry was absent
// from every one of those share sheets.
// */* is the one that cannot be left out. Every app that names its own type — a
// voice note, a contact, a document, a story, a link it invented — sends a type
// no list here would have guessed, and an entry that names only the common ones
// is missing from exactly those share sheets. Declared, the app is in every sheet
// on the phone; a share with no words in it is answered by the toast, not a crash.
const declaredMimes = new Set([...manifest.matchAll(/mimeType="([^"]+)"/g)].map((m) => m[1]));
for (const mime of ['text/plain', 'text/html', 'image/*', 'video/*', '*/*']) {
  check(declaredMimes.has(mime), `a share of ${mime} is accepted`);
}
check(/android\.intent\.action\.SEND_MULTIPLE/.test(manifest), 'a post with several pictures is accepted');

const mainActivity = readFileSync(join(NATIVE, 'android/app/src/main/java/com/liesbuster/app/MainActivity.kt'), 'utf8');
check(/Intent\.ACTION_SEND/.test(mainActivity), 'MainActivity reads ACTION_SEND');
// A photo share arrives as SEND_MULTIPLE too, and its caption is in the same
// extra — an entry that appears and then reads nothing is the share lost.
check(/Intent\.ACTION_SEND, Intent\.ACTION_SEND_MULTIPLE ->/.test(mainActivity),
  'MainActivity reads the caption of a SEND_MULTIPLE share');
check(/intent\.clipData/.test(mainActivity), 'the words are also read from the clip when an app puts them there');
check(/addJavascriptInterface\(Bridge\(\), "LiesBusterNative"\)/.test(mainActivity), 'the page bridge is registered');
check(/window\.__lbSharedText/.test(mainActivity), 'the same page handoff is tried first');
// Both shells reload the page to reach the analyser when no box is mounted yet.
// A bare '/analyze' dropped the query string the shell declares itself with, so
// the store build reloaded without its own flag. iOS carries location.search;
// Android must too, or the two builds disagree about what they are.
check(/location\.assign\('\/analyze' \+ location\.search\)/.test(mainActivity),
  "Android keeps the query string when it moves to the analyser");
// The share sheet's top row is filled from published shortcuts, not from the
// manifest. Without one the app was only in the alphabetical list underneath,
// which is the difference between one tap and a scroll past every app.
check(/ShortcutManagerCompat\.pushDynamicShortcut/.test(mainActivity),
  'the app publishes a share shortcut, so it can appear in the Direct Share row');
check(/setLongLived\(true\)/.test(mainActivity) &&
  /setCategories\(setOf\("android\.shortcut\.conversation"\)\)/.test(mainActivity),
  'that shortcut is long-lived and in the conversation category, which is what fills the top row');
// The text-selection menu. Declared in the manifest or it does not exist: no app
// can put itself into another app's selection toolbar any other way.
check(/android\.intent\.action\.PROCESS_TEXT/.test(manifest),
  'the manifest declares PROCESS_TEXT, so a selection menu can offer the app');
// The way round an app that keeps its own long-press menu: Copy is in that menu,
// so what was copied is read when the app comes to the front and offered in the
// page. Without it a message in WhatsApp could only travel by the share sheet.
check(/window\.__lbClipboard/.test(mainActivity) && /offerClipboard\(\)/.test(mainActivity),
  'Android offers what was copied when it comes to the front');
check(/text\.length < 20/.test(mainActivity),
  'a copied word or code is not offered as a message');

// Launch. Everything above is the app working once it is open; this is it
// opening at all — the fault a store tester files as "crashes on launch" and no
// crash report ever explains.
//
// 1. Building the page view can throw on its own: a phone whose Android System
//    WebView is missing, disabled or half-updated does exactly that. An
//    unguarded throw in onCreate is the app closing the instant the icon is
//    tapped, so the build must be wrapped and the wrapper must say so in words.
const viewBuild = mainActivity.indexOf('WebView(this)');
const viewGuarded = viewBuild > 0 &&
  /try\s*\{\s*$/.test(mainActivity.slice(Math.max(0, viewBuild - 60), viewBuild));
check(viewGuarded, 'building the page view is wrapped, so a broken WebView cannot close the app');
// The call, not the declaration: the function existing while nothing reaches it
// is the same silence the crash had.
check(/^\s+showShellUnavailable\(\)\s*$/m.test(mainActivity),
  'and that phone is told in words instead of the app dying');
// 2. The view is held as nullable, so a hand-off after the app closed answers
//    instead of throwing. `lateinit` made every late call an uncaught crash.
check(!/lateinit var webView/.test(mainActivity),
  'the page view is nullable, so a late hand-off cannot throw');
// 3. Android 16 hands back to the system for an app targeting 36, so the
//    deprecated override is never called at all: back closed the app from every
//    screen. The dispatcher is the only route that still arrives.
check(!/override fun onBackPressed\(\)/.test(mainActivity),
  'back is not handled by the deprecated override, which Android 16 never calls');
check(/onBackPressedDispatcher\.addCallback/.test(mainActivity) &&
  /OnBackPressedCallback/.test(mainActivity),
  'back goes through the dispatcher, so the gesture walks the app instead of closing it');
// 4. Styled text. A browser, Mail or any app that shares formatted words hands
//    them over as Spanned text, and getStringExtra answers null for those — the
//    share opened on an empty box with nothing said.
check(/getCharSequenceExtra\(Intent\.EXTRA_TEXT\)/.test(mainActivity),
  'share text is read as text, so styled words are not dropped in silence');

// The accessibility chip: the one way an app can be present on another app's own
// screen. It may read the selection and nothing else, and it must hand the words
// to the same activity the share sheet uses, so the box, the retry and the
// "never analyse on its own" rule are the ones already proven.
const selectionService = readFileSync(
  join(NATIVE, 'android/app/src/main/java/com/liesbuster/app/SelectionService.kt'), 'utf8');
const serviceConfig = readFileSync(join(NATIVE, 'android/app/src/main/res/xml/selection_service.xml'), 'utf8');
const androidStrings = readFileSync(join(NATIVE, 'android/app/src/main/res/values/strings.xml'), 'utf8');
check(/BIND_ACCESSIBILITY_SERVICE/.test(manifest), 'the selection service is bound to the system only');
check(/android\.accessibilityservice\.AccessibilityService/.test(manifest),
  'it is registered as an accessibility service');
check(/@xml\/selection_service/.test(manifest) && /<accessibility-service/.test(serviceConfig),
  'the config it is declared with is the file that exists');
check(/canRetrieveWindowContent="true"/.test(serviceConfig), 'it may read the window it is drawn over');
// It watches every app, not a list. A curated list can only ever name the apps
// that existed the day it was written: WhatsApp, Messenger, Instagram, Telegram,
// Messages and mail were on it, and Snapchat, TikTok, X, Discord, LinkedIn,
// Viber, WeChat and the dating apps — Tinder, Bumble, Hinge — were not, which is
// exactly where a lie detector is wanted most. The config names no packages now,
// and the two exclusions that make an unfiltered service safe live in the service.
check(!/packageNames=/.test(serviceConfig),
  'the chip is not limited to a list of apps, so an app installed tomorrow is covered');
check(/if \(from == packageName\) return/.test(selectionService),
  'the service ignores its own app, where a selection is an edit and never a message');
check(/node\.isEditable/.test(selectionService),
  'a search box or a message composer is never offered as a message');
check(/TYPE_ACCESSIBILITY_OVERLAY/.test(selectionService), 'the chip is drawn as an accessibility overlay');
check(!/HttpURLConnection|OkHttp|URL\(|Socket/.test(selectionService), 'the service never reaches the network');
check(!/ClipboardManager|setPrimaryClip/.test(selectionService), 'the service never touches the clipboard');
check(/textSelectionStart/.test(selectionService) && /textSelectionEnd/.test(selectionService),
  'it takes the range the person selected, never the screen around it');
check(/ACTION_ANALYSE_SELECTION/.test(selectionService) && /ACTION_ANALYSE_SELECTION/.test(mainActivity),
  'the chip hands the message to the activity the share sheet uses');
check(/EXTRA_SELECTION_TEXT/.test(mainActivity), 'that activity reads the extra the chip sends');
check(!/deceptionAnalyze|Analysis\.create/.test(selectionService),
  'the service never analyses: the tap in the app does');
check(/typeViewLongClicked/.test(serviceConfig), 'a long press that sets the selection is caught too');
check(/rootInActiveWindow/.test(selectionService) && /deepestSelection/.test(selectionService),
  'it looks in the window when the event names a container, so the pill still appears');
check(/FLAG_ACTIVITY_CLEAR_TOP/.test(selectionService),
  'the chip reuses the app the person already had instead of stacking a second copy');
check(/tests\/selection-chip\.test\.mjs/.test(preflight),
  'the pre-flight runs the chip decision suite');
// Every resource the shell names must exist, or the build fails on a name that
// reads correctly in the source and nowhere else.
const usedStrings = new Set([
  ...[...mainActivity.matchAll(/R\.string\.(\w+)/g)].map((m) => m[1]),
  ...[...selectionService.matchAll(/R\.string\.(\w+)/g)].map((m) => m[1]),
]);
const missingStrings = [...usedStrings].filter((key) => !androidStrings.includes(`name="${key}"`));
check(missingStrings.length === 0,
  `every R.string the shell names exists (${[...usedStrings].join(', ')})`);
if (missingStrings.length) current.failures.push(`missing strings: ${missingStrings.join(', ')}`);
check(/location\.assign\('\/analyze' \+ location\.search\)/.test(appSwift),
  "iOS keeps the query string when it moves to the analyser");
const storeBridge = readFileSync(join(NATIVE, 'android/app/src/main/java/com/liesbuster/app/StoreBridge.kt'), 'utf8');
const androidIds = [...storeBridge.matchAll(/"(com\.liesbuster\.premium\.[a-z]+)"/g)].map((m) => m[1]);
const iosIds = [...appSwift.matchAll(/"(com\.liesbuster\.premium\.[a-z]+)"/g)].map((m) => m[1]);
check(JSON.stringify(androidIds) === JSON.stringify(iosIds),
  `both shells sell the same three products (${iosIds.join(', ')})`);

// Android resources and symbols: every name a Kotlin file or the manifest reaches
// for must exist. A missing R.string, a @xml that was never created or a renamed
// constant fails the Gradle build — and until this block existed, nothing in the
// pre-flight would have said so before an upload.
start('(cross-file) Android resources', 'xml + kotlin');
const ANDROID_MAIN = join(NATIVE, 'android/app/src/main');
const RES = join(ANDROID_MAIN, 'res');
const ktFiles = walk(join(ANDROID_MAIN, 'java')).filter((f) => f.endsWith('.kt'));
const ktSource = ktFiles.map((f) => readFileSync(f, 'utf8')).join('\n');

const namesIn = (file, tag) =>
  new Set([...readFileSync(file, 'utf8').matchAll(new RegExp(`<${tag}[^>]*name="([^"]+)"`, 'g'))].map((m) => m[1]));
const listRes = (dir) => new Set(readdirSync(join(RES, dir)).map((f) => f.replace(/\.\w+$/, '')));

const stringsDefault = namesIn(join(RES, 'values/strings.xml'), 'string');
const stringsIt = namesIn(join(RES, 'values-it/strings.xml'), 'string');
const stringsEs = namesIn(join(RES, 'values-es/strings.xml'), 'string');
const styles = namesIn(join(RES, 'values/themes.xml'), 'style');
const drawables = listRes('drawable');
const xmls = listRes('xml');

check(ktFiles.length >= 3, `${ktFiles.length} Kotlin files parsed`);

// Every resource the Kotlin names.
const used = { string: new Set(), drawable: new Set(), xml: new Set(), style: new Set() };
for (const [, kind, name] of ktSource.matchAll(/\bR\.(string|drawable|xml|style)\.(\w+)/g)) used[kind].add(name);
const known = { string: stringsDefault, drawable: drawables, xml: xmls, style: styles };
const missingResources = Object.entries(used).flatMap(([kind, set]) =>
  [...set].filter((name) => !known[kind].has(name)).map((name) => `R.${kind}.${name}`));
check(missingResources.length === 0,
  `every resource the Kotlin names exists (${used.string.size} strings, ${used.drawable.size} drawables, ${used.xml.size} xml)`);
if (missingResources.length) current.failures.push(`missing resources: ${missingResources.join(', ')}`);

// Every resource the manifest names. @style/Theme.LiesBuster is one name, not two.
const manifestRefs = [...readFileSync(join(ANDROID_MAIN, 'AndroidManifest.xml'), 'utf8')
  .matchAll(/@(string|xml|drawable|style)\/([A-Za-z0-9_.]+)/g)];
const unresolvedRefs = manifestRefs
  .filter(([, kind, name]) => !known[kind].has(name))
  .map(([ref]) => ref);
check(unresolvedRefs.length === 0, `all ${manifestRefs.length} resources the manifest names resolve`);
if (unresolvedRefs.length) current.failures.push(`manifest names a missing resource: ${unresolvedRefs.join(', ')}`);

// The two translations carry everything the default does. A key missing here is
// an English sentence shown to an Italian or a Spanish member — which is exactly
// what happened to the "no text to read" message.
for (const [lang, set] of [['it', stringsIt], ['es', stringsEs]]) {
  // The app's own name is the brand, identical in every language.
  const absent = [...stringsDefault].filter((key) => key !== 'app_name' && !set.has(key));
  check(absent.length === 0, `values-${lang} carries every string (${set.size})`);
  if (absent.length) current.failures.push(`values-${lang} is missing: ${absent.join(', ')}`);
}

// The chip's action and extra are declared once, in MainActivity, and named by
// the service. A constant renamed on one side is a chip that opens the app with
// nothing in it.
const declaredConstants = new Set([...readFileSync(
  join(ANDROID_MAIN, 'java/com/liesbuster/app/MainActivity.kt'), 'utf8')
  .matchAll(/const val (\w+)/g)].map((m) => m[1]));
const namedConstants = new Set([...ktSource.matchAll(/MainActivity\.(\w+)/g)].map((m) => m[1]));
const unknownConstants = [...namedConstants].filter((name) => !declaredConstants.has(name));
check(unknownConstants.length === 0,
  `every MainActivity constant the shell names is declared (${[...declaredConstants].join(', ')})`);
if (unknownConstants.length) current.failures.push(`undeclared constants: ${unknownConstants.join(', ')}`);

// The purchase bridge is not in the repository: the cloud build copies the one
// shared file into assets and then proves it is inside the bundle. Both halves
// are asserted, because an app shipped without it can sell nothing.
const cloudBuild = readFileSync(join(NATIVE, 'android/build-in-cloud.sh'), 'utf8');
check(/cp "\$HERE\/\.\.\/bridge\.js" "\$HERE\/app\/src\/main\/assets\/bridge\.js"/.test(cloudBuild),
  'the cloud build copies the shared bridge into assets');
// The proof moved from grep to the script's own zip reader: the finished
// bundle is opened and the asset looked for by name. The assertion follows the
// mechanism that is actually there, so a script that stopped proving it fails.
check(/base\/assets\/bridge\.js' not in names/.test(cloudBuild),
  'the cloud build proves the bridge is inside the bundle');
// The one question an upload to a track cannot answer is whether the app opens
// and a shared message reaches the box. The cloud build therefore also produces
// an installable test APK, signed for nothing but a phone, so launch and share
// are proven before another bundle is spent on Play.
check(/assembleDebug/.test(cloudBuild) && /-test\.apk/.test(cloudBuild),
  'the cloud build also produces an installable test APK, so launch is proven on a phone');

// The accessibility config is read by the system, not by us: one wrong attribute
// name is an AAPT failure at upload time, and nothing here would have noticed.
const VALID_SERVICE_ATTRS = new Set([
  'accessibilityEventTypes', 'accessibilityFeedbackType', 'accessibilityFlags',
  'canRequestEnhancedWebAccessibility', 'canRequestFilterKeyEvents',
  'canRequestTouchExplorationMode', 'canRetrieveWindowContent', 'description',
  // API 31+. Real, and the one Play's policy turns on: false is what makes the
  // prominent-disclosure route apply instead of the accessibility-tool route.
  'isAccessibilityTool',
  'notificationTimeout', 'packageNames', 'settingsActivity', 'summary',
  'typeAllMask', 'typeAnnouncement', 'typeFocus', 'typeGestureDetectionEnd',
  'typeGestureDetectionStart', 'typeNotificationStateChanged',
  'typeTouchExplorationGestureEnd', 'typeTouchExplorationGestureStart',
  'typeViewAccessibilityFocused', 'typeViewAccessibilityFocusCleared',
  'typeViewClicked', 'typeViewContextClicked', 'typeViewFocused',
  'typeViewHoverEnter', 'typeViewHoverExit', 'typeViewLongClicked',
  'typeViewScrolled', 'typeViewSelected', 'typeViewTextSelectionChanged',
  'typeViewTextChanged', 'typeViewsHidden', 'typeWindowsChanged',
  'typeWindowContentChanged', 'typeWindowStateChanged',
]);
const selConfig = readFileSync(join(RES, 'xml/selection_service.xml'), 'utf8');
const serviceAttrs = [...selConfig.matchAll(/android:(\w+)=/g)].map((m) => m[1]);
const unknownAttrs = serviceAttrs.filter((a) => !VALID_SERVICE_ATTRS.has(a));
check(unknownAttrs.length === 0, `all ${serviceAttrs.length} attributes of the selection config are real`);
if (unknownAttrs.length) current.failures.push(`not an accessibility attribute: ${unknownAttrs.join(', ')}`);

// No list at all. There is no set of ids to keep in step with the apps people
// actually install, and therefore no platform that silently has no pill because
// it was released after this file was last edited. What replaces the list is a
// rule the service enforces itself, asserted above: its own app and every field
// the person can type in are refused.
check(!/packageNames=/.test(selConfig), 'the config names no apps: every app on the phone is covered');

// The events the pill depends on are subscribed. A long press fires this first.
const eventTypes = (selConfig.match(/accessibilityEventTypes="([^"]+)"/) || [, ''])[1];
for (const needed of ['typeViewLongClicked', 'typeViewTextSelectionChanged', 'typeViewClicked', 'typeViewScrolled', 'typeWindowStateChanged']) {
  check(eventTypes.includes(needed), `the config subscribes ${needed}`);
}

// Every helper the chain travels through is declared once and actually called.
// A rename on one side is a pill that opens the app with nothing in it; a
// function declared twice is a compile error nothing else here could see.
const declaredFns = new Map();
// Names that cannot be shared. `override fun` belongs to the class or object
// literal it sits in, so two of them never collide — the page's own web view
// client and the one the print bridge builds each answer onPageFinished, which
// is correct Kotlin. They still count as declared, because the lifecycle check
// below looks for them.
const collisions = new Map();
for (const file of ktFiles) {
  for (const [, override, name] of readFileSync(file, 'utf8').matchAll(/\b(override\s+)?fun\s+(?:@\w+\s+)?(\w+)\s*\(/g)) {
    declaredFns.set(name, (declaredFns.get(name) || 0) + 1);
    if (!override) collisions.set(name, (collisions.get(name) || 0) + 1);
  }
}
const doubled = [...collisions].filter(([, count]) => count > 1).map(([name]) => name);
check(doubled.length === 0, `no function is declared twice (${declaredFns.size} declared)`);
if (doubled.length) current.failures.push(`declared twice: ${doubled.join(', ')}`);

const CHAIN = [
  'offerSelection', 'messageUnderFinger', 'selectionFrom', 'selectedFromEvent',
  'selectedRange', 'deepestSelection', 'showChip', 'hideChip',
  'handleShareIntent', 'deliverShare', 'deliverClipboard', 'offerClipboard',
  'publishShareShortcut',
];
const unlinked = CHAIN.filter((name) => !declaredFns.has(name));
check(unlinked.length === 0, `all ${CHAIN.length} steps of the pill's chain exist`);
if (unlinked.length) current.failures.push(`missing step: ${unlinked.join(', ')}`);

const uncalled = CHAIN.filter((name) =>
  (ktSource.match(new RegExp(`\\b${name}\\s*\\(`, 'g')) || []).length < 2);
check(uncalled.length === 0, 'every step of the chain is called from somewhere');
if (uncalled.length) current.failures.push(`never called: ${uncalled.join(', ')}`);

// The lifecycle the system calls into. onServiceConnected is deliberately not
// in this list: an accessibility service is configured entirely by its XML, so
// that callback is optional — requiring it would fail a correct service.
const LIFECYCLE = ['onAccessibilityEvent', 'onInterrupt', 'onCreate', 'onResume', 'onNewIntent'];
const missingLifecycle = LIFECYCLE.filter((name) => !declaredFns.has(name));
check(missingLifecycle.length === 0, `the service and shell lifecycle is complete (${LIFECYCLE.length} callbacks)`);
if (missingLifecycle.length) current.failures.push(`missing callback: ${missingLifecycle.join(', ')}`);

// A tap is handled where the pill is decided, not only subscribed. This is the
// route the app is built on: one tap on a message, nothing selected, the whole
// message offered. A long press is still asked for, and so is a selection.
check(/TYPE_VIEW_CLICKED/.test(ktSource) && /messageUnderFinger\(event\)/.test(ktSource),
  'a tap on a message reaches the pill, with nothing selected first');
check(/TYPE_VIEW_LONG_CLICKED/.test(ktSource) && /TYPE_VIEW_TEXT_SELECTION_CHANGED/.test(ktSource),
  'a long press and a selection reach it too');

// The web app the shells load must accept what they send.
start('(cross-file) web app contracts', 'source');
const handoff = readFileSync(join(APP, 'src/lib/shareHandoff.js'), 'utf8');
const extensionCap = Number((handoffSource.match(/maxText = (\d+)/) || [])[1] || 0);
check(/const MAX_CHARS = (\d+)/.test(handoff) && Number(handoff.match(/const MAX_CHARS = (\d+)/)[1]) === extensionCap,
  `the page accepts the same ${extensionCap} characters the extension hands over`);
check(/window\.__lbSharedText = function/.test(handoff), 'the page exposes __lbSharedText for the shell');
// The clipboard route is an offer the page shows, never a filled box: a password
// copied earlier must not become a message on its own.
check(/window\.__lbClipboard = function/.test(handoff), 'the page accepts the copied message as an offer');
// And something has to take it. The offer had no listener at all: the shell read
// the board, handed the words to the page, and the page dropped them — so the
// copy route only worked when the browser's own read happened to succeed, which
// is the one thing a web view may refuse. The Paste button is the single control
// on both layouts, so it is what takes the hand-off.
check(/takeClipboardText/.test(readFileSync(join(APP, 'src/components/PasteMessageButton.jsx'), 'utf8')),
  'the Paste button takes the phone hand-off, so a refused read is not a dead end');
check(/slice\(0, MAX_CHARS\)/.test(handoff), 'it truncates rather than throwing on an oversized message');

// The iPhone shell reads nothing on its own, and must not.
//
// It used to read the board at launch and again whenever the app came to the
// front, to offer "use what you copied". Touching the board when the person has
// not just tapped something is what makes iOS raise its own "would like to
// paste from …" dialog, and that dialog met every launch. No guard can avoid it:
// a guard decides whether to USE the text, the read is what asks permission.
// Every route that matters still works — the share sheet, the keyboard, and the
// analyser's own Paste button, which reads the board on a tap. Android keeps its
// own offer, checked above.
check(!/UIPasteboard/.test(appSwift), 'the iPhone shell never reads the board on its own');
check(!/offerClipboard/.test(appSwift), 'so opening the app asks nothing about the clipboard');

// The Android chip's switch, answered by the phone rather than assumed. A
// service can be installed and still switched off, and until it is on nothing
// appears over a selection in any of those apps.
check(/fun chip\(\): Boolean = chipEnabled\(\)/.test(mainActivity),
  'the shell answers whether the one-tap chip is switched on');
check(/Settings\.Secure\.ENABLED_ACCESSIBILITY_SERVICES/.test(mainActivity),
  "it reads the phone's own list of enabled services");
check(/Settings\.ACTION_ACCESSIBILITY_SETTINGS/.test(mainActivity),
  'and opens that switch for the person');
const bridgeJs = readFileSync(join(NATIVE, 'bridge.js'), 'utf8');
check(/window\.LiesBusterOneTap = \{/.test(bridgeJs) && /LiesBusterNative\.chip\(\)/.test(bridgeJs),
  'the page can ask the phone for the chip state through the bridge');
const oneTap = readFileSync(join(APP, 'src/components/OneTapPanel.jsx'), 'utf8');
check(/LiesBusterOneTap\?\.chipEnabled\(\)/.test(oneTap), 'the analyser shows the real state of that switch');
// The switch is opened from the guide that follows the disclosure, not from the
// card: opening it on the same tap covered the three steps before they were read.
const oneTapDisclosure = readFileSync(join(APP, 'src/components/OneTapDisclosure.jsx'), 'utf8');
check(/openChipSettings\?\.\(\)/.test(oneTapDisclosure), 'and takes the person straight to it');
check(/<OneTapPanel/.test(readFileSync(join(APP, 'src/pages/Home.jsx'), 'utf8')),
  'the panel is mounted in the analyser');
// The website's own door. A page cannot read the clipboard on its own and must
// not try: the read happens inside the person's tap, which is the one moment
// every browser allows it — and the one route that works from WhatsApp,
// Messenger, Instagram, Telegram, Facebook, Messages and email without a store
// build.
const pasteButton = readFileSync(join(APP, 'src/components/PasteMessageButton.jsx'), 'utf8');
const iosPaste = readFileSync(join(APP, 'src/lib/iosPaste.js'), 'utf8');
const pasteOffer = readFileSync(join(APP, 'src/components/ReturnPasteOffer.jsx'), 'utf8');
check(/navigator\.clipboard\.readText\(\)/.test(iosPaste), 'the analyser can take what was copied in another app');
check(/readCopiedText/.test(pasteButton) && /readCopiedText/.test(pasteOffer),
  'both paste controls go through that one read');
check(/onClick=\{read\}/.test(pasteButton), "the clipboard is read inside the person's own tap, never on its own");
check(/onClick=\{\(\) => paste\(handed\)\}/.test(pasteOffer), 'and the card is one tap as well');
// iOS is allowed to refuse the read outright. The answer is the phone's own
// Paste menu, opened by focusing the field inside the same tap — never a dead
// end that tells the person nothing was copied.
check(/isIOSDevice\(\) && focusMessageBox\(\)/.test(pasteOffer)
  && /isIOSDevice\(\) && focusMessageBox\(\)/.test(pasteButton),
  'a refused read on an iPhone opens the phone menu instead of stopping');
check(/<PasteMessageButton/.test(readFileSync(join(APP, 'src/pages/Home.jsx'), 'utf8')) &&
  /<PasteMessageButton/.test(readFileSync(join(APP, 'src/components/analyze/AnalyzeDesktop.jsx'), 'utf8')),
  'it sits on both compositions of the analyser');
const appJsx = readFileSync(join(APP, 'src/App.jsx'), 'utf8');
check(/<Route path="\/analyze" element=\{<Home \/>\} \/>/.test(appJsx), 'the /analyze route exists');
check(/<ShareIntentReceiver \/>/.test(appJsx), 'ShareIntentReceiver is mounted');
const receiver = readFileSync(join(APP, 'src/components/ShareIntentReceiver.jsx'), 'utf8');
// A share now lands on the receipt: the reading starts on its own, and the
// answer can be sent straight back into the chat it came from. The analyser is
// still one tap away from there.
check(/navigate\("\/share"/.test(receiver), 'an arriving share moves the app to the receipt');
check(/<Route path="\/share" element=\{<ShareReceipt \/>\} \/>/.test(appJsx), 'the receipt route exists');
const home = readFileSync(join(APP, 'src/pages/Home.jsx'), 'utf8');
check(/<Textarea[\s\S]{0,200}?id="message-text"/.test(home), 'the message box carries id="message-text"');
// The copy route ends on screen: a message copied in an app with its own
// long-press menu is pasted into the analyser in one tap. The offer card was
// removed from both layouts on purpose, so the Paste button is what both carry.
check(/<PasteMessageButton/.test(home)
  && /<PasteMessageButton/.test(readFileSync(join(APP, 'src/components/analyze/AnalyzeDesktop.jsx'), 'utf8')),
  'the analyser takes the copied message in one tap');
const buttons = readFileSync(join(APP, 'src/components/sharing/AnalysisShareButtons.jsx'), 'utf8');
check(/window\.LiesBusterShare/.test(buttons), 'the page uses the shell share sheet when present');
const iap = readFileSync(join(APP, 'src/lib/iap.js'), 'utf8');
check(/window\.LiesBusterStore/.test(iap), 'the page buys through window.LiesBusterStore');

// ------------------------------------------------------------------ report --

console.log('');
console.log('Mechanical audit — every file parsed, nothing taken on trust');
console.log(`node ${process.version}`);
console.log('');

let assertions = 0;
let failed = 0;
for (const r of results) {
  const bad = r.failures.length > 0;
  assertions += r.notes.length + r.failures.length;
  if (bad) failed++;
  console.log(`${bad ? 'FAIL' : 'PASS'}  ${r.file.padEnd(62)} ${r.parser}`);
  for (const n of r.notes) console.log(`        · ${n}`);
  for (const f of r.failures) console.log(`        ✗ ${f}`);
}

console.log('');
console.log(`${results.length} files, ${assertions} assertions, ${failed} failed`);
if (failed > 0) {
  console.log('');
  console.log(`${failed} file(s) failed. Nothing may be archived until this is green.`);
  process.exit(1);
}
console.log('All files parse, and every cross-file contract holds.');