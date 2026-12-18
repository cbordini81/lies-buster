#!/usr/bin/env node
// Every variable that can make a share fail, checked one at a time.
//
// The two faults found so far — a dictionary activation rule, and a length
// estimate that charged 12 characters for a space — were both invisible to the
// tests that existed at the time. This file exists so the next fault of that
// kind is not invisible: each check below names ONE thing that can go wrong
// between tapping Share in another app and the message sitting in the analyser,
// and reads the shipping file that decides it. Nothing is assumed; a check that
// cannot read its file fails.
//
//     node tests/share-failure-modes.test.mjs
//
// Exits non-zero if any variable sits in the state that breaks a share.

import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const IOS = join(HERE, '..');
const APP = join(IOS, '..', '..');

const read = (p) => readFileSync(p, 'utf8');
const plist = (p) => JSON.parse(execFileSync('python3', ['-c',
  'import plistlib,sys,json;print(json.dumps(plistlib.load(open(sys.argv[1],"rb")), default=str))',
  p], { encoding: 'utf8' }));

const ext = plist(join(IOS, 'ShareExtension-Info.plist'));
const app = plist(join(IOS, 'LiesBuster-Info.plist'));
const yml = read(join(IOS, 'project.yml'));
const pbx = read(join(IOS, 'LiesBuster.xcodeproj/project.pbxproj'));
const controller = read(join(IOS, 'ShareViewController.swift'));
const handoff = read(join(IOS, 'ShareHandoff.swift'));
const shell = read(join(IOS, 'App.swift'));
const home = read(join(APP, 'src/pages/Home.jsx'));
const page = read(join(APP, 'src/lib/shareHandoff.js'));
const router = read(join(APP, 'src/App.jsx'));
const receiver = read(join(APP, 'src/components/ShareIntentReceiver.jsx'));

const ns = ext.NSExtension || {};
const attrs = ns.NSExtensionAttributes || {};
const rule = attrs.NSExtensionActivationRule;

let total = 0;
let failed = 0;

function section(title) {
  console.log(`\n${title}`);
}

function must(condition, variable, detail) {
  total++;
  if (!condition) failed++;
  console.log(`  ${condition ? 'ok  ' : 'FAIL'}  ${variable}${detail ? `   ${detail}` : ''}`);
}

const hits = (text, pattern) => (text.match(pattern) || []).length;

// ============================================================ 1. THE LISTING ==
// Why the entry can be missing from the share sheet entirely.

section('1. The entry appears in the share sheet');

must(typeof rule === 'string', 'the activation rule is a predicate string, not a dictionary',
  typeof rule === 'string' ? `${rule.length} characters` : `it is a ${typeof rule}`);
if (typeof rule === 'string') {
  const opens = (rule.match(/\(/g) || []).length;
  const closes = (rule.match(/\)/g) || []).length;
  must(opens === closes, 'the predicate\'s parentheses balance', `${opens} open, ${closes} close`);
  must(rule.startsWith('SUBQUERY(extensionItems,'), 'it queries extensionItems, the collection iOS evaluates against');
  must(rule.trimEnd().endsWith('.@count > 0'), 'it is a count comparison, which is what iOS reads as true or false');
  must(!/TRUEPREDICATE/.test(rule), 'no TRUEPREDICATE, which Apple refuses on upload');
  must(hits(rule, /UTI-CONFORMS-TO/g) === 5, 'every accepted type is stated by conformance, not by an exact identifier',
    `${hits(rule, /UTI-CONFORMS-TO/g)} of 5`);
  for (const type of ['public.text', 'public.url', 'public.image', 'public.data', 'public.item']) {
    must(rule.includes(`"${type}"`), `a share carrying ${type} matches`);
  }
  must(/\$item\.attributedContentText\.string != nil/.test(rule),
    'a share whose words sit in the item itself matches');
  must(/\$item\.attachments/.test(rule), 'it looks inside attachments, where apps put the payload');
}
must(!Object.keys(attrs).some((k) => k.startsWith('NSExtensionActivationSupports')),
  'no dictionary keys are left beside the rule, since Apple ANDs them');

must(ns.NSExtensionPointIdentifier === 'com.apple.share-services', 'the point identifier is the share-services one',
  String(ns.NSExtensionPointIdentifier));
must(ext.CFBundlePackageType === 'XPC!', 'the extension declares itself an XPC bundle, not an app',
  String(ext.CFBundlePackageType));
must(!('NSExtensionMainStoryboard' in ns), 'no storyboard is named, so the programmatic controller is used');
must(/final class ShareViewController: UIViewController/.test(controller),
  'the class the plist names exists in the source');
// The name iOS looks the class up by. Either form resolves: the module-qualified
// one, or the bare name the class pins itself with @objc(...). A bare name is
// only safe when that attribute is present — without it the class's ObjC name
// depends on the product module, and a module rename would leave iOS with
// nothing to launch, silently.
const principal = String(ns.NSExtensionPrincipalClass);
must(/ShareViewController$/.test(principal),
  'the principal class names that controller', principal);
must(principal.startsWith('ShareExtension.') || /@objc\(ShareViewController\)/.test(controller),
  'it resolves without depending on the module name', principal);
must(/^\s{2}ShareExtension:/m.test(yml), 'project.yml declares the extension as its own target');
must(/type:\s*app-extension/.test(yml), 'that target is an app extension');
must(/embed:\s*true/.test(yml) && /codeSign:\s*true/.test(yml), 'project.yml embeds it and re-signs it');
must(/Embed (?:App|Foundation) Extensions \*\/ = \{isa = PBXBuildFile;[^}]*CodeSignOnCopy/s.test(pbx),
  'the generated project copies it into PlugIns and signs it');
must(/ShareExtension-Info\.plist/.test(pbx), 'the extension plist is in the build');

const appId = (yml.match(/LiesBuster:\s*\n(?:.*\n)*?\s*PRODUCT_BUNDLE_IDENTIFIER:\s*(\S+)/) || [])[1];
const extId = (yml.match(/ShareExtension:\s*\n(?:.*\n)*?\s*PRODUCT_BUNDLE_IDENTIFIER:\s*(\S+)/) || [])[1];
must(!!appId && extId === `${appId}.ShareExtension`, 'the extension id is nested inside the app id',
  `${appId} / ${extId}`);
const targets = [...yml.matchAll(/deploymentTarget:\s*\n\s*iOS:\s*"([\d.]+)"/g)].map((m) => m[1]);
must(targets.length === 1,
  'one deployment target covers the app and the extension alike, so the extension can never be the newer of the two',
  targets.join(' / ') || 'none declared');
must(Number(targets[0]) >= 13,
  'and it is a version the link hand-over and the responder chain support', String(targets[0]));
must(!/IPHONEOS_DEPLOYMENT_TARGET/.test(yml),
  'no target overrides it, which is how the two drift apart');

must(!JSON.stringify(plist(join(IOS, 'ShareExtension.entitlements'))).includes('application-groups'),
  'the extension asks for no App Group, which would silently disable it without a matching profile');
must(!/UIApplication\.shared/.test(controller),
  'the extension never touches UIApplication.shared, which is unavailable in an extension');
must(!/@main/.test(controller), 'the extension has no @main entry point, which would make it an app');
must(String(ext.CFBundleDisplayName || '').length > 0, 'the entry has a name to show in the sheet',
  String(ext.CFBundleDisplayName));
must(ext.CFBundleShortVersionString === '$(MARKETING_VERSION)' && ext.CFBundleVersion === '$(CURRENT_PROJECT_VERSION)',
  'the extension takes its version from the build, so it can never drift from the app');

// The scene life cycle is mandatory under the iOS 27 SDK: an app built with it
// that declares no scene manifest does not launch at all (TN3187). This used to
// assert the opposite, because the app ran in the older non-scene mode until it
// was rebuilt with that SDK. Both link handlers are asserted further down,
// since which one iOS calls now depends on how the app was launched.
const sceneManifest = app.UIApplicationSceneManifest || {};
const sceneConfigs = (sceneManifest.UISceneConfigurations || {}).UIWindowSceneSessionRoleApplication || [];
must(sceneConfigs.length === 1,
  'the app declares the scene configuration the iOS 27 SDK requires, or it will not launch',
  String(sceneConfigs.length));
// Spelled out in full, never as $(PRODUCT_MODULE_NAME): a build variable that
// resolves to nothing is written into the plist as its own literal text, iOS
// then cannot load the class, the scene is created with no delegate, no window
// is ever made, and the app shows the black launch image forever. Build 4.7
// shipped that and was black on the phone.
must(sceneConfigs[0] && sceneConfigs[0].UISceneDelegateClassName === 'LiesBuster.AppDelegate',
  'and names the class that actually makes the window, written out in full',
  sceneConfigs[0] && sceneConfigs[0].UISceneDelegateClassName);
must(sceneManifest.UIApplicationSupportsMultipleScenes === false,
  'one scene only, which is all a single web view needs');
const schemes = (app.CFBundleURLTypes || []).flatMap((t) => t.CFBundleURLSchemes || []);
must(schemes.includes('liesbuster'), 'the app registers the scheme the extension opens', schemes.join(', '));
must(schemes.every((s) => s === s.toLowerCase()), 'the scheme is lowercase everywhere, so no case comparison can fail');
must(/static let scheme = "liesbuster"/.test(handoff), 'the extension builds the same scheme');
must(/static let base = "liesbuster:\/\/share"/.test(handoff), 'and the same host');

// ============================================================= 2. THE READ ====
// Why the sheet can open and show nothing.

section('2. The message is read out of the share');

must(/conforms\(to: \.plainText\)/.test(controller),
  'text is matched by conformance, so public.utf8-plain-text is found too');
must(/conforms\(to: \.url\)/.test(controller), 'a shared link is read as a link');
must(/\$0 != UTType\.fileURL\.identifier/.test(controller),
  'a file URL is not read as a link, which would hand over a path instead of words');
must(/provider\.loadItem/.test(controller), 'the first way in is loadItem');
must(/provider\.loadDataRepresentation/.test(controller),
  'the second way in covers a provider that serves only bytes');
must(/read\(providers, at: index \+ 1,( caption: caption,)? done: done\)/.test(controller),
  'every attachment is tried, not only the first');
must(/attributedContentText\?\.string/.test(controller),
  'the caption an app attaches beside a photo or link is the last resort');
must(/as\? NSAttributedString/.test(controller), 'an attributed string is read, not dropped');
must(/String\(data: data, encoding: \.utf8\)/.test(controller), 'bytes are decoded as UTF-8');
must(/trimmingCharacters\(in: \.whitespacesAndNewlines\)\.isEmpty/.test(controller),
  'a share of only spaces counts as no text');
must(/This item has no text to read/.test(controller),
  'a share with no text says so instead of opening an empty box');
must(/asyncAfter\(deadline: \.now\(\) \+ 6\)/.test(controller),
  'a provider that never answers is timed out at six seconds instead of hanging for ever');

// ========================================================== 3. THE FINISH ====
// Why the sheet can sit there, or crash, or close and lose the message.

section('3. The sheet closes exactly once, and never silently');

must(/guard !hasFinished else \{ return \}/.test(controller),
  'completeRequest is guarded, because a second call raises');
must(/hasFinished = true/.test(controller), 'the guard is actually set');
must(/cancelRequest\(withError:/.test(controller), 'Cancel cancels the request rather than leaking it');
must(/application\.open\(url, options: \[:\]\)/.test(controller),
  'the app is launched through UIApplication.open, not extensionContext.open');
must(!/extensionContext\?\.open\(/.test(controller),
  'extensionContext.open is never called, since it returns false in a share extension');
must(/while let current = responder/.test(controller), 'the responder chain is walked to reach that UIApplication');
must(/asyncAfter\(deadline: \.now\(\) \+ 5\)/.test(controller),
  'an open call that never answers is timed out instead of saying "Opening…" for ever');
must(/could not be opened/.test(controller),
  'a failed launch says so and keeps the text on screen instead of closing on it');
must(!/UIPasteboard\.general\.string\s*(?!\s*=)/.test(controller),
  'the extension never reads the clipboard: a share is handed over, not read back');
must(/ShareLink\.overLimit/.test(controller),
  'a message the link cannot carry is asked about, not opened onto an empty box');
must(/ShareReading\.request\(/.test(controller),
  'the sheet asks the teaser for the reading, and the teaser writes nothing');
must(!/deceptionAnalyze|InvokeLLM|Analysis\.create/.test(controller),
  'the extension never runs the analyser: the allowance, the record and the opinion live in the app');
must(/self\.autoOpenIfReady\(\)\n\s*\}\n\s*\}\n\s*\}\.resume\(\)/.test(controller),
  'no answer hands the message to the app instead of leaving the sheet a spinner');

// ============================================================ 4. THE SIZE ====
// Why a message can be refused, truncated, or corrupted on the way.

section('4. The message fits what has to carry it');

const maxText = Number((handoff.match(/static let maxText = (\d+)/) || [])[1]);
const maxLink = Number((handoff.match(/static let maxLink = (\d+)/) || [])[1]);
must(maxText === 20000, 'the character ceiling matches the page\'s own limit', String(maxText));
must(/maxLength=\{?\s*20000\s*\}?/.test(home),
  'the analyser\'s box accepts exactly that many characters, so nothing is cut on arrival');
must(maxLink === 8000, 'the link ceiling is declared', String(maxLink));

const safeRanges = (() => {
  const line = handoff.match(/case\s+([\d.,\s]+):\s*return true/);
  return line ? [...line[1].matchAll(/(\d+)\.\.\.(\d+)/g)].map((m) => [+m[1], +m[2]]) : [];
})();
must(safeRanges.length === 3, 'the safe set is exactly three ranges, so punctuation is always escaped',
  safeRanges.map(([a, b]) => `${a}...${b}`).join(' '));
must(safeRanges.every(([a, b]) => a >= 48 && b <= 122), 'nothing outside ASCII letters and digits is left unescaped');

const isSafe = (cp) => safeRanges.some(([a, b]) => cp >= a && cp <= b);
const encode = (text) => [...text].map((c) => {
  if (isSafe(c.codePointAt(0))) return c;
  return [...Buffer.from(c, 'utf8')].map((b) => '%' + b.toString(16).toUpperCase().padStart(2, '0')).join('');
}).join('');

const rows = [...handoff.matchAll(/case\s+(0x[0-9A-Fa-f]+|\d+)\.\.<(0x[0-9A-Fa-f]+|\d+):\s*total \+= ([0-9* ]+)/g)]
  .map((m) => ({ from: Number(m[1]), to: Number(m[2]), cost: m[3].split('*').map((s) => Number(s.trim())).reduce((a, b) => a * b, 1) }));
const fallback = Number((handoff.match(/default:\s*total \+= ([0-9* ]+)/) || [])[1]?.split('*').map((s) => Number(s.trim())).reduce((a, b) => a * b, 1));
const estimate = (text) => [...text].reduce((sum, c) => {
  const cp = c.codePointAt(0);
  if (isSafe(cp)) return sum + 1;
  const row = rows.find((r) => cp >= r.from && cp < r.to);
  return sum + (row ? row.cost : fallback);
}, 0);

must(rows.length === 3 && fallback === 12, 'the cost table covers ASCII, two, three and four byte characters',
  rows.map((r) => `${r.from}..<${r.to}=${r.cost}`).join(' ') + ` default=${fallback}`);

// Every character that has ever broken a hand-over, one at a time.
for (const [label, sample] of [
  ['a space', 'a b'],
  ['a plus sign', 'a+b'],
  ['a hash', 'a#b'],
  ['an ampersand', 'a&b'],
  ['a question mark', 'a?b'],
  ['an equals sign', 'a=b'],
  ['a percent sign', 'a%b'],
  ['a newline', 'a\nb'],
  ['a carriage return', 'a\r\nb'],
  ['a quote', 'he said "no"'],
  ['an apostrophe', 'don\'t'],
  ['an em dash', 'a — b'],
  ['an accent', 'André'],
  ['a CJK character', '日本語'],
  ['an emoji', '😤'],
  ['a right-to-left character', 'שלום'],
]) {
  const link = `liesbuster://share?text=${encode(sample)}`;
  const back = new URL(link).searchParams.get('text');
  must(back === sample, `${label} survives the link unchanged`, JSON.stringify(back));
  must(estimate(sample) === encode(sample).length, `${label} is counted at its real cost`,
    `${estimate(sample)} of ${encode(sample).length}`);
}

// ============================================================ 5. THE SHELL ===
// Why the app can open and show an empty box.

section('5. The app receives the link and fills the box');

must(/func application\(_ app: UIApplication,\s*\n?\s*open url: URL/.test(shell),
  'the app answers the delegate link handler');
must(/func scene\(_ scene: UIScene, openURLContexts/.test(shell),
  'it also answers the scene handler, for a build that ever adds a scene manifest');
must(/launchOptions\?\[\.url\]/.test(shell), 'a cold launch carries the link too');
must(/url\.scheme == "liesbuster"/.test(shell), 'the handler checks the scheme before reading anything');
must(/ShareLink\.text\(from:/.test(shell), 'the message is read back with the same parser the extension used');
must(/attempt < 100/.test(shell), 'the hand-over keeps retrying while the page loads', '100 attempts');
must(/asyncAfter\(deadline: \.now\(\) \+ 0\.4\)/.test(shell),
  'and waits between attempts, so a slow first paint still lands', 'about 40 seconds');
must(/getElementById\('message-text'\)/.test(shell), 'it looks for the analyser\'s own box by id');
must(/Object\.getOwnPropertyDescriptor\(proto, 'value'\)\.set/.test(shell),
  'it fills the box through the native setter, which is what React listens to');
must(/dispatchEvent\(new Event\('input'/.test(shell), 'and dispatches the input event React needs');
must(/location\.assign\('\/analyze' \+ location\.search\)/.test(shell),
  'it moves to the analyser keeping the query string, so the build keeps its own flag');
must(!/\.click\(\)|\.submit\(/.test(shell), 'a share never presses Analyze by itself');
must(/window\.__lbSharedText/.test(shell), 'the page\'s own handoff is tried first');
must(/didFailProvisionalNavigation|fallbackURL/.test(shell),
  'an unreachable domain falls back instead of showing a blank screen');

// ============================================================= 6. THE PAGE ===
// Why the app can open on the analyser with the message missing.

section('6. The page accepts the message');

must(/id="message-text"/.test(home), 'the analyser\'s box carries the id the shell looks for');
must(/const shared = takeSharedText\(\);/.test(home), 'the analyser takes the staged message');
must(/setText\(shared\);/.test(home), 'and puts it in the box');
must(/applyShared\(\);\s*\n\s*return onSharedText\(applyShared\);/.test(home),
  'it runs on mount and again for every later share');
must(/window\.__lbSharedText = function/.test(page), 'the page exposes the handoff the shell calls');
must(/const MAX_CHARS = 20000/.test(page), 'the page accepts the same characters the extension hands over');
must(/slice\(0, MAX_CHARS\)/.test(page), 'an oversized message is cut, not thrown away');
must(/pending = ""/.test(page) && /return text;/.test(page), 'the staged text is handed over once and then forgotten');
// A share lands on the receipt now: the reading starts by itself, and the answer
// can be sent back into the chat it came from.
must(/navigate\("\/share"/.test(receiver), 'an arriving share moves the app to the receipt');
must(/<Route path="\/analyze" element=\{<Home \/>\} \/>/.test(router), 'the /analyze route exists in the router');
must(/<ShareIntentReceiver \/>/.test(router), 'the receiver is mounted for every screen');
must(/window\.LiesBusterShare/.test(read(join(APP, 'src/components/sharing/AnalysisShareButtons.jsx'))),
  'the page can share out through the shell when it is there');

// ============================================================ 7. THE BUILD ===
// Why a correct share can still not reach a phone.

section('7. The build carries all of it');

const declared = (yml.match(/MARKETING_VERSION:\s*"([^"]+)"/) || [])[1];
must(!!declared, 'project.yml declares one marketing version', String(declared));
const pbxVersions = [...new Set([...pbx.matchAll(/MARKETING_VERSION = ([^;]+);/g)].map((m) => m[1].trim()))];
must(pbxVersions.length === 1 && pbxVersions[0] === declared,
  'the checked-in project builds that same version', pbxVersions.join(' / '));
// The script used to carry its own copy of the number, and that copy is how 4.3
// came to be archived beside a project.yml at 4.5. It reads project.yml now, so
// what is held is the mechanism: it takes the declared version, and carries no
// copy of its own that could drift from it.
const archiveScript = read(join(IOS, 'archive-and-upload.sh'));
must(/MARKETING_VERSION:.*project\.yml/.test(archiveScript) &&
  !/MARKETING_VERSION="[0-9]/.test(archiveScript),
  'the archive script takes that version from project.yml, with no copy of its own');

const exportOptions = plist(join(IOS, 'ExportOptions.plist'));
must(['app-store', 'app-store-connect'].includes(exportOptions.method), 'the export is an App Store one',
  String(exportOptions.method));
must(exportOptions.signingStyle === 'automatic', 'signing is automatic', String(exportOptions.signingStyle));
must(!exportOptions.teamID, 'no team id is committed to the file');
must(read(join(IOS, 'Assets.xcassets/AppIcon.appiconset/Contents.json')).includes('AppIcon-1024.png'),
  'the 1024 icon the store requires is in the catalogue');

const preflight = read(join(IOS, 'check-bridge.sh'));
for (const suite of ['share-coverage', 'project-graph', 'share-flow', 'share-e2e', 'end-to-end-transcript', 'audit-all']) {
  must(preflight.includes(`tests/${suite}.test.mjs`) || preflight.includes(`tests/${suite}.mjs`),
    `the pre-flight runs ${suite}`);
}
must(/bash check-bridge\.sh/.test(read(join(IOS, 'archive-and-upload.sh'))),
  'the archive runs the pre-flight before it builds');

// ============================================================== THE REPORT ===

console.log('');
console.log('─'.repeat(78));
console.log(`${total} variables checked, ${failed} in the state that breaks a share.`);
if (failed > 0) process.exit(1);
console.log('');
console.log('One variable is outside every file above, and no test can reach it: after a');
console.log('new build is installed, iOS keeps the old extension list until the app has');
console.log('been opened once. The first share after an update can show the previous');
console.log('build\'s entry. Opening the app once clears it.');
process.exit(0);