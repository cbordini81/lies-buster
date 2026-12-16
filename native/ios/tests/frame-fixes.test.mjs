#!/usr/bin/env node
// N3 – N9, proven against the files that actually ship.
//
// Every other suite in this directory was written around the share path. This
// one exists because the rest of the frame — how it launches, what it does with
// a link, what it does when the page dies, what the launch screen and the
// keyboard bundle actually declare — had never been checked at all, and six
// real faults were found in it (N3, N4, N5, N6, N7, N9).
//
// Three kinds of proof are used here, and the report says which is which:
//
//   [run]   a model of the shipped logic is executed over real inputs. The model
//           mirrors guards that are asserted present in the source immediately
//           before it runs, and a negative control proves the model can fail.
//   [file]  a shipped file is parsed and its real values are asserted (plists,
//           the asset catalog, the PNG's own pixels).
//   [read]  a structural fact about the Swift source. No Swift compiler exists on
//           a Linux build machine, so a claim like "the page reloads" is proven
//           by the method existing in the delegate class and calling reload —
//           the compile and the tap happen on the Mac.

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(ROOT, '..', '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));

const app = read('App.swift');

let checks = 0;
const failures = [];
const lines = [];

function check(issue, kind, name, ok, detail = '') {
  checks += 1;
  if (!ok) failures.push(`N${issue}: ${name}${detail ? ` — ${detail}` : ''}`);
  lines.push(`${ok ? 'PASS' : 'FAIL'}  N${issue}  [${kind}]  ${name}${detail ? `\n            ${detail}` : ''}`);
}

// ---------------------------------------------------------------- plist reader
//
// Enough of the XML plist format for the three bundles' own plists: dict, array,
// key, string, true, false. Comments are stripped first, because both of these
// files are heavily commented and a comment between a key and its value would
// otherwise be read as the value.

function parsePlist(xml) {
  const src = xml.replace(/<!--[\s\S]*?-->/g, '');
  let i = 0;

  const readTag = () => {
    const lt = src.indexOf('<', i);
    if (lt < 0) return null;
    const gt = src.indexOf('>', lt);
    if (gt < 0) throw new Error('unterminated tag');
    const raw = src.slice(lt + 1, gt).trim();
    i = gt + 1;
    return raw;
  };
  const skipText = () => {
    const lt = src.indexOf('<', i);
    if (lt >= 0) i = lt;
  };

  function value(tag) {
    if (tag === 'dict') {
      const obj = {};
      for (;;) {
        skipText();
        const t = readTag();
        if (t === null || t === '/dict') return obj;
        if (t !== 'key') throw new Error(`expected <key>, found <${t}>`);
        const end = src.indexOf('</key>', i);
        const key = src.slice(i, end).trim();
        i = end + '</key>'.length;
        skipText();
        obj[key] = value(readTag());
      }
    }
    if (tag === 'array') {
      const arr = [];
      for (;;) {
        skipText();
        const t = readTag();
        if (t === null || t === '/array') return arr;
        arr.push(value(t));
      }
    }
    if (tag === 'string') {
      const end = src.indexOf('</string>', i);
      const s = src.slice(i, end);
      i = end + '</string>'.length;
      return s;
    }
    if (tag === 'true/' || tag === 'true') return true;
    if (tag === 'false/' || tag === 'false') return false;
    if (tag === 'dict/') return {};
    if (tag === 'array/') return [];
    throw new Error(`unsupported plist tag <${tag}>`);
  }

  const start = src.indexOf('<dict>');
  if (start < 0) throw new Error('no dict in plist');
  i = start + '<dict>'.length;
  return value('dict');
}

// ------------------------------------------------------------- png reader
//
// The launch mark is checked by its own pixels, not by the fact that a file
// exists: a blank or fully transparent image would satisfy a filename check and
// still launch to nothing. Written by hand (zlib is in Node) so this suite needs
// no package the build machine might not have.

function decodePng(buf) {
  if (buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error('not a PNG');
  let pos = 8;
  let header = null;
  let palette = null;
  const chunks = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.subarray(pos + 4, pos + 8).toString('ascii');
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      header = {
        width: data.readUInt32BE(0),
        height: data.readUInt32BE(4),
        depth: data[8],
        colorType: data[9],
        interlace: data[12],
      };
    } else if (type === 'IDAT') {
      chunks.push(data);
    } else if (type === 'PLTE') {
      palette = data;
    } else if (type === 'IEND') break;
    pos += 12 + len;
  }
  if (!header) throw new Error('no IHDR');
  // 3 = indexed: one palette index per pixel, expanded to RGB after unfiltering.
  const channels = { 2: 3, 3: 1, 6: 4 }[header.colorType];
  if (!channels) throw new Error(`unsupported PNG colour type ${header.colorType}`);
  if (header.colorType === 3 && !palette) throw new Error('indexed PNG with no palette');
  if (header.depth !== 8) throw new Error(`unsupported PNG bit depth ${header.depth}`);
  if (header.interlace) throw new Error('interlaced PNG');

  const raw = zlib.inflateSync(Buffer.concat(chunks));
  const { width, height } = header;
  const stride = width * channels;
  const out = Buffer.alloc(height * stride);
  let prev = Buffer.alloc(stride);

  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const line = Buffer.from(raw.subarray(y * (stride + 1) + 1, y * (stride + 1) + 1 + stride));
    for (let x = 0; x < stride; x += 1) {
      const a = x >= channels ? line[x - channels] : 0;
      const b = prev[x];
      const c = x >= channels ? prev[x - channels] : 0;
      if (filter === 1) line[x] = (line[x] + a) & 255;
      else if (filter === 2) line[x] = (line[x] + b) & 255;
      else if (filter === 3) line[x] = (line[x] + ((a + b) >> 1)) & 255;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        line[x] = (line[x] + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      } else if (filter !== 0) throw new Error(`bad PNG filter ${filter}`);
    }
    line.copy(out, y * stride);
    prev = line;
  }

  if (header.colorType !== 3) return { width, height, channels, data: out };

  const rgb = Buffer.alloc(width * height * 3);
  for (let i = 0; i < width * height; i += 1) {
    const entry = out[i] * 3;
    if (entry + 2 >= palette.length) throw new Error(`palette index ${out[i]} out of range`);
    rgb[i * 3] = palette[entry];
    rgb[i * 3 + 1] = palette[entry + 1];
    rgb[i * 3 + 2] = palette[entry + 2];
  }
  return { width, height, channels: 3, data: rgb };
}

// =========================================================== N3 — one window
//
// The fault: naming the delegate class makes UIKit allocate a SECOND instance of
// it for the scene, whose own `window` property is nil — so the "adopt the
// window made at launch" check could never be true, and it built another window
// with another web view. Two page loads per launch, the first retained forever
// and still running, and a live observer of a shared message.

lines.push('', 'N3 — one window, one web view', '');

const sharedDecl = /^private var lbSharedWindow: UIWindow\?$/m.test(app);
const classStart = app.indexOf('final class AppDelegate');
const sharedDeclIndex = app.indexOf('private var lbSharedWindow: UIWindow?');
check(3, 'read', 'the window is held in one file-scope variable, so both delegate instances see it',
  sharedDecl && sharedDeclIndex > 0 && sharedDeclIndex < classStart,
  `declared at offset ${sharedDeclIndex}, class begins at ${classStart}`);

const launchGuard = /if lbSharedWindow == nil \{/.test(app);
check(3, 'read', 'launch builds the window only when no window exists yet', launchGuard);

const adoptGuard = /if let existing = lbSharedWindow \?\? window \{/.test(app);
const adoptBody = adoptGuard
  ? app.slice(app.indexOf('if let existing = lbSharedWindow ?? window {'), app.indexOf('} else {', app.indexOf('if let existing = lbSharedWindow ?? window {')))
  : '';
check(3, 'read', 'the scene adopts the launch window instead of building one',
  adoptGuard && /existing\.windowScene = windowScene/.test(adoptBody) && !/WebViewController\(\)/.test(adoptBody),
  adoptGuard ? 'adopt branch sets windowScene and creates nothing' : 'adopt guard missing');

const createSites = (app.match(/rootViewController = WebViewController\(\)/g) || []).length;
const elseIndex = app.indexOf('} else {', app.indexOf('if let existing = lbSharedWindow ?? window {'));
const firstCreate = app.indexOf('rootViewController = WebViewController()');
const secondCreate = app.indexOf('rootViewController = WebViewController()', firstCreate + 1);
check(3, 'read', 'the second web view can only be built when both windows are missing',
  createSites === 2 && secondCreate > elseIndex,
  `${createSites} creation sites; the fallback sits at ${secondCreate}, its guard's else at ${elseIndex}`);

// The model. `sharedVar` is the whole fix: with it, the scene delegate's own
// `window` being nil no longer matters, because it reads the shared value.
function launch({ sharedVar = true, secondDelegateWindowNil = true } = {}) {
  let shared = null;          // the file-scope lbSharedWindow
  let sceneDelegateWindow = null;
  let windows = 0;
  let webViews = 0;

  // application(_:didFinishLaunchingWithOptions:)
  if (shared === null) {
    windows += 1;
    webViews += 1;
    if (sharedVar) shared = 'W1';
  }

  // scene(_:willConnectTo:) — a different instance, whose own window is nil.
  // The shipped line is `if let existing = lbSharedWindow ?? window`, where
  // `window` is that instance's own property, not the app delegate's.
  if (secondDelegateWindowNil) sceneDelegateWindow = null;
  const existing = shared ?? sceneDelegateWindow;
  if (existing) {
    // adopt: no window, no web view
  } else {
    windows += 1;
    webViews += 1;
    if (sharedVar) shared = 'W2';
    sceneDelegateWindow = 'W2';
  }
  return { windows, webViews };
}

const normal = launch();
check(3, 'run', 'a normal launch creates exactly one window and one web view',
  normal.windows === 1 && normal.webViews === 1,
  `windows=${normal.windows} webViews=${normal.webViews}`);

// Negative control: the same launch without the shared variable — the shape that
// shipped in 4.7 — must produce the fault. A model that cannot fail proves
// nothing.
const control = launch({ sharedVar: false });
check(3, 'run', 'negative control: without the shared variable the launch builds two',
  control.windows === 2 && control.webViews === 2,
  `windows=${control.windows} webViews=${control.webViews} — the 4.7 shape, correctly rejected`);

// ================================================== N4 — a killed page reloads
//
// The fault: iOS kills the page's process under memory pressure, WKWebView
// reports it through webViewWebContentProcessDidTerminate, nothing implemented
// it, and the screen stayed white for ever with no crash to explain it.

lines.push('', 'N4 — a page iOS kills is loaded again', '');

const terminateIndex = app.indexOf('func webViewWebContentProcessDidTerminate');
const terminateBody = terminateIndex >= 0 ? app.slice(terminateIndex, app.indexOf('\n    }', terminateIndex)) : '';
check(4, 'read', 'the web view delegate implements the page-terminated callback',
  terminateIndex > classStart && /_ webView: WKWebView\)/.test(app.slice(terminateIndex, terminateIndex + 90)));
check(4, 'read', 'and it reloads the page instead of leaving a white screen',
  /webView\.reload\(\)/.test(terminateBody),
  terminateBody ? terminateBody.trim().split('\n')[1]?.trim() : 'method missing');
check(4, 'read', 'the class that handles the callback is the one set as the navigation delegate',
  /webView\.navigationDelegate = self/.test(app) && terminateIndex > classStart);

// ================================================ N5 — no connection has a face
//
// The fault: the fallback host was tried once and then the method returned. If
// that failed too, the screen stayed empty for ever — no words, no retry — which
// on a phone looks exactly like a broken build.

lines.push('', 'N5 — an unreachable app says so, and can be retried', '');

const failIndex = app.indexOf('didFailProvisionalNavigation navigation: WKNavigation!');
const failBody = failIndex >= 0
  ? app.slice(failIndex, app.indexOf('func webViewWebContentProcessDidTerminate'))
  : '';
const iCancelled = failBody.indexOf('NSURLErrorCancelled');
const iFallback = failBody.indexOf('if !loadedFallback');
const iPanel = failBody.indexOf('showUnreachable()');
check(5, 'read', 'a cancelled navigation is ignored first, so it never draws the offline screen',
  iCancelled > 0 && iCancelled < iFallback);
check(5, 'read', 'the fallback address is tried once, before anything is shown to the person',
  iFallback > 0 && iFallback < iPanel && /loadedFallback = true/.test(failBody));
check(5, 'read', 'both addresses failing draws the offline screen', iPanel > 0);

const panelIndex = app.indexOf('private func showUnreachable()');
const panelBody = panelIndex >= 0 ? app.slice(panelIndex, app.indexOf('@objc private func retryLoad')) : '';
check(5, 'read', 'the offline screen carries a message a person can read',
  /Can't reach Lies Buster/.test(panelBody) && /Check your connection/.test(panelBody));
check(5, 'read', 'and a retry control wired to a real handler',
  /#selector\(retryLoad\)/.test(panelBody) && /Try again/.test(panelBody));

const retryIndex = app.indexOf('@objc private func retryLoad()');
const retryBody = retryIndex >= 0 ? app.slice(retryIndex, app.indexOf('private func clearUnreachable')) : '';
check(5, 'read', 'retrying clears the panel, resets the fallback and loads the live address again',
  /failedView = nil/.test(retryBody) && /loadedFallback = false/.test(retryBody) && /load\(URLRequest\(url: liveURL\)\)/.test(retryBody));
check(5, 'read', 'a page that finally loads removes the panel',
  /clearUnreachable\(\)/.test(app.slice(app.indexOf('func webView(_ webView: WKWebView, didFinish'), app.indexOf('func webView(_ webView: WKWebView, didFinish') + 200)));

// The model of those three branches, run over a real failure sequence.
function connection({ panelAfterFallback = true } = {}) {
  let loadedFallback = false;
  let panel = false;
  const trace = [];
  const fail = () => {
    if (!loadedFallback) { loadedFallback = true; trace.push('load fallback'); return; }
    if (panelAfterFallback) { panel = true; trace.push('show offline screen'); }
    else trace.push('nothing (the old fault)');
  };
  fail(); fail(); fail();
  return { panel, trace };
}
const offline = connection();
check(5, 'run', 'first failure loads the fallback, the second draws the panel, the third keeps it',
  offline.panel === true && offline.trace[0] === 'load fallback' && offline.trace[1] === 'show offline screen',
  offline.trace.join(' → '));
const offlineControl = connection({ panelAfterFallback: false });
check(5, 'run', 'negative control: the old behaviour leaves the screen empty',
  offlineControl.panel === false, offlineControl.trace.join(' → '));

// ============================================ N6 — the launch screen is branded
//
// The fault: UILaunchScreen was an empty dictionary, so the launch image was a
// plain black screen — the same picture as a failed launch. That is exactly why
// 4.7 could not be read from the phone.

lines.push('', 'N6 — the launch screen says "loading", not "dead"', '');

const infoPlist = parsePlist(read('LiesBuster-Info.plist'));
const launchScreen = infoPlist.UILaunchScreen || {};
check(6, 'file', 'the app bundle declares a launch screen with a colour and a mark',
  launchScreen.UIColorName === 'LaunchBackground' && launchScreen.UIImageName === 'LaunchMark',
  JSON.stringify(launchScreen));
check(6, 'file', 'the declaration is not the empty dictionary that shipped in 4.7',
  Object.keys(launchScreen).length === 2);

const projectYml = read('project.yml');
check(6, 'file', 'the project definition declares the same launch screen, so a regenerated project keeps it',
  /UILaunchScreen:/.test(projectYml) && /UIColorName: LaunchBackground/.test(projectYml) && /UIImageName: LaunchMark/.test(projectYml));

const colorset = JSON.parse(read('Assets.xcassets/LaunchBackground.colorset/Contents.json'));
const components = colorset.colors?.[0]?.color?.components || {};
const declared = ['red', 'green', 'blue'].map((k) => Math.round(Number(components[k]) * 255));
check(6, 'file', 'the launch colour is the brand black, not the default',
  colorset.colors?.[0]?.color?.['color-space'] === 'srgb' && declared.join(',') === '25,23,21',
  `srgb ${declared.join(',')}`);

const markPath = 'Assets.xcassets/LaunchMark.imageset/LaunchMark.png';
const imageset = JSON.parse(read('Assets.xcassets/LaunchMark.imageset/Contents.json'));
check(6, 'file', 'the asset catalog points at a mark file that exists',
  exists(markPath) && imageset.images?.[0]?.filename === 'LaunchMark.png');

const png = decodePng(fs.readFileSync(path.join(ROOT, markPath)));
check(6, 'file', 'the mark is a real image, not a placeholder',
  png.width >= 512 && png.height >= 512 && png.width === png.height,
  `${png.width}×${png.height}, ${png.channels} channels, decoded from its own bytes`);

const pixel = (x, y) => {
  const i = (y * png.width + x) * png.channels;
  return [png.data[i], png.data[i + 1], png.data[i + 2]];
};
const corner = pixel(2, 2);
const cornerDelta = Math.max(...corner.map((v, i) => Math.abs(v - declared[i])));
check(6, 'file', "the mark's own background is the declared colour, so its square edge is invisible",
  cornerDelta === 0, `corner ${corner.join(',')} vs declared ${declared.join(',')} — difference ${cornerDelta}`);

let brightest = 0;
let litPixels = 0;
for (let i = 0; i < png.data.length; i += png.channels) {
  const lum = Math.round(0.2126 * png.data[i] + 0.7152 * png.data[i + 1] + 0.0722 * png.data[i + 2]);
  if (lum > brightest) brightest = lum;
  if (lum > 90) litPixels += 1;
}
check(6, 'file', 'the mark itself is visible against that background',
  brightest > 150 && litPixels > png.width * png.height * 0.01,
  `brightest pixel ${brightest}/255, ${litPixels} lit pixels (${((litPixels / (png.width * png.height)) * 100).toFixed(1)}% of the image)`);

// ============================================ N7 — links are not dead buttons
//
// The fault: no UI delegate, so every target="_blank" and every window.open was
// dropped, and mailto: had nowhere to go. The App Store badge, manage
// membership, the redeem page and the delete-account mail link were all dead
// inside the app while working on the site.

lines.push('', 'N7 — links, new windows and mail are handed to the phone', '');

check(7, 'read', 'a UI delegate is set, which is what makes any of this possible',
  /webView\.uiDelegate = self/.test(app) && /WKUIDelegate/.test(app));
check(7, 'read', 'the policy decision is implemented', /func webView\(_ webView: WKWebView,\s*\n\s*decidePolicyFor navigationAction/.test(app));
check(7, 'read', 'window.open from the page is answered and never makes a second web view',
  /func webView\(_ webView: WKWebView,\s*\n\s*createWebViewWith configuration/.test(app) && /return nil/.test(app.slice(app.indexOf('createWebViewWith configuration'), app.indexOf('createWebViewWith configuration') + 900)));
check(7, 'read', 'a tapped link is what triggers the hand-off — not a missing target frame alone',
  /let tapped = navigationAction\.navigationType == \.linkActivated/.test(app) && /if tapped && \(navigationAction\.targetFrame == nil \|\| !isOwnHost\(url\)\)/.test(app));

const ownHostBody = app.slice(app.indexOf('private func isOwnHost'), app.indexOf('// A link the page wants in a new window'));
const ownHosts = [...ownHostBody.matchAll(/host == "([^"]+)"/g)].map((m) => m[1]);
check(7, 'file', "the app's own hosts are the live domain and the platform address behind it",
  ownHosts.includes('liesbuster.com') && ownHosts.some((h) => h.endsWith('base44.app')),
  ownHosts.join(', '));

// The decision, executed over the cases that matter. Mirrors the three branches
// in order: non-http handed to the phone; a tapped link to a new window or
// another site handed to the phone; everything else stays in the app.
function decide(url) {
  const scheme = (url.scheme || '').toLowerCase();
  const own = ownHosts.includes((url.host || '').toLowerCase());
  if (scheme !== 'http' && scheme !== 'https') return 'phone';
  if (url.tapped && (!url.targetFrame || !own)) return 'phone';
  return 'app';
}

const cases = [
  ["the app's own first load — no target frame, not tapped", { scheme: 'https', host: 'liesbuster.com', tapped: false, targetFrame: false }, 'app'],
  ['the fallback address on first load', { scheme: 'https', host: 'realistic-verify-truth-pulse.base44.app', tapped: false, targetFrame: false }, 'app'],
  ['a normal tapped link inside the app', { scheme: 'https', host: 'liesbuster.com', tapped: true, targetFrame: true }, 'app'],
  ['the App Store badge', { scheme: 'https', host: 'apps.apple.com', tapped: true, targetFrame: true }, 'phone'],
  ['manage membership, opened in a new window', { scheme: 'https', host: 'liesbuster.com', tapped: true, targetFrame: false }, 'phone'],
  ['the delete-account mail link', { scheme: 'mailto', host: '', tapped: true, targetFrame: true }, 'phone'],
  ['a phone number', { scheme: 'tel', host: '', tapped: true, targetFrame: true }, 'phone'],
  ['the App Store app itself', { scheme: 'itms-apps', host: '', tapped: true, targetFrame: true }, 'phone'],
];
for (const [name, input, expected] of cases) {
  const got = decide(input);
  check(7, 'run', name, got === expected, `→ ${got}${got === expected ? '' : ` (expected ${expected})`}`);
}
// The single most dangerous regression this guard prevents: cancelling the app's
// own programmatic first load would open the whole app in Safari on launch.
check(7, 'run', 'negative control: the old rule would have thrown the first load out to Safari',
  (() => {
    const own = { scheme: 'https', host: 'liesbuster.com', tapped: false, targetFrame: false };
    const oldRule = !own.targetFrame || !ownHosts.includes(own.host); // targetFrame == nil, no tap check
    return oldRule === true && decide(own) === 'app';
  })(),
  'the unguarded rule cancels the first load; the shipped one allows it');

// ================================================ N8 — fixed
//
// Printing used to be dead in the app: all four modules built their page in a
// popup, which a web view refuses, so the person was told to allow popups in an
// app that has no such setting. Each module now hands the finished page to the
// shell first and keeps the popup as the website's path.

lines.push('', 'N8 — printing (FIXED)', '');

// The four the report named, plus the Soul reading, which prints the same way.
const printModules = ['natalPrint.js', 'fullMoonPrint.js', 'synastryPrint.js', 'twinFlamesPrint.js', 'soulPrint.js'];
const handedOver = printModules.filter((f) => {
  const p = path.join(REPO, 'src', 'lib', f);
  if (!fs.existsSync(p)) return false;
  const text = fs.readFileSync(p, 'utf8');
  // The bridge is asked before the popup, and the popup is still there for the
  // browser — losing it would break printing on the website.
  return /import \{ printHtml \} from "@\/lib\/nativePrint"/.test(text)
    && /if \(printHtml\(html\)\) return;/.test(text)
    && /window\.open\(/.test(text);
});
check(8, 'file', 'all four print modules hand the page to the shell, and keep the popup for the web',
  handedOver.length === printModules.length, printModules.filter((f) => !handedOver.includes(f)).join(', '));

const androidShell = path.join(REPO, 'native', 'android', 'app', 'src', 'main', 'java', 'com', 'liesbuster', 'app', 'MainActivity.kt');
const androidPrint = fs.existsSync(androidShell) ? fs.readFileSync(androidShell, 'utf8') : '';
const bridgeFile = path.join(REPO, 'native', 'bridge.js');
const sharedBridge = fs.existsSync(bridgeFile) ? fs.readFileSync(bridgeFile, 'utf8') : '';
check(8, 'file', 'both shells answer it: the iOS print controller, and the Android print service',
  /window\.LiesBusterPrint/.test(app) && /message\.name == "lbPrint"/.test(app)
    && /UIPrintInteractionController/.test(app)
    && /fun printHtml\(html: String\)/.test(androidPrint)
    && /PrintManager/.test(androidPrint)
    && /window\.LiesBusterPrint/.test(sharedBridge),
  'a shell is missing its half of the print bridge');

// ========================================= N9 — the keyboard names itself
//
// The fault: of the three bundles, the keyboard's plist named nothing about
// itself — no bundle identifier, no executable, no name. XcodeGen writes that
// file from project.yml alone, and iOS never registers a keyboard without them,
// silently: no error, no keyboard in Settings.

lines.push('', 'N9 — the keyboard bundle declares its own identity', '');

const keyboard = parsePlist(read('Keyboard/Keyboard-Info.plist'));
const required = ['CFBundleIdentifier', 'CFBundleExecutable', 'CFBundleName', 'CFBundleInfoDictionaryVersion', 'CFBundleDevelopmentRegion'];
const missing = required.filter((k) => !keyboard[k]);
check(9, 'file', 'every identity key a bundle needs is declared', missing.length === 0,
  missing.length ? `missing: ${missing.join(', ')}` : required.map((k) => `${k}=${keyboard[k]}`).join(', '));

check(9, 'file', 'it is registered as a keyboard, with a literal principal class',
  keyboard.NSExtension?.NSExtensionPointIdentifier === 'com.apple.keyboard-service'
  && keyboard.NSExtension?.NSExtensionPrincipalClass === 'LiesBusterKeyboard.KeyboardViewController',
  keyboard.NSExtension?.NSExtensionPrincipalClass);
check(9, 'file', 'no build variable that can resolve to nothing is used as a class or package type',
  !/\$\(/.test(keyboard.NSExtension?.NSExtensionPrincipalClass || '') && keyboard.CFBundlePackageType === 'XPC!',
  `CFBundlePackageType=${keyboard.CFBundlePackageType}`);

const resolvable = new Set([
  'PRODUCT_BUNDLE_IDENTIFIER', 'EXECUTABLE_NAME', 'PRODUCT_NAME',
  'DEVELOPMENT_LANGUAGE', 'MARKETING_VERSION', 'CURRENT_PROJECT_VERSION',
]);
const usedVars = [...read('Keyboard/Keyboard-Info.plist').matchAll(/\$\(([A-Z_]+)\)/g)].map((m) => m[1]);
const unknown = [...new Set(usedVars)].filter((v) => !resolvable.has(v));
check(9, 'file', 'every build variable it uses is one the project defines',
  unknown.length === 0, unknown.length ? `unknown: ${unknown.join(', ')}` : [...new Set(usedVars)].join(', '));

const keyboardTarget = projectYml.slice(projectYml.indexOf('LiesBusterKeyboard:'), projectYml.indexOf('LiesBusterUITests:'));
const undeclared = required.filter((k) => !keyboardTarget.includes(`${k}:`));
check(9, 'file', 'project.yml declares them too, so regenerating the project cannot drop them',
  undeclared.length === 0, undeclared.length ? `missing from project.yml: ${undeclared.join(', ')}` : 'all five declared');

// ------------------------------------------------------------------- the report

console.log(lines.join('\n'));
console.log('');
console.log(`  ${checks} checks, ${failures.length} failed`);
if (failures.length) {
  console.log('');
  for (const f of failures) console.log(`  FAILED — ${f}`);
  process.exit(1);
}
console.log('  N3, N4, N5, N6, N7, N8 and N9 hold.');