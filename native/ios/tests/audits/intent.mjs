// The App Intent audit — "Check a message" on the Action Button, Back Tap, the Lock
// Screen, Siri and in Shortcuts.
//
// It was the fourth way into the app and the only one iOS lets a person bind to a
// physical gesture, and it was the one that could not be reached: the intent
// existed and nothing on the phone could be bound to it, because there was no
// AppShortcutsProvider (N11). Every assertion below reads the bytes on disk.
//
// The harness is handed in rather than imported, so these checks report through
// the same counters as every other section of audit-all.mjs.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export default function auditIntent({ IOS, projectYml, pbx, start, check, stripCode }) {
  start('(cross-file) iOS App Intent', 'swift + yml');
  const intentSource = readFileSync(join(IOS, 'BustIntent.swift'), 'utf8');
  const intentCode = stripCode(intentSource, { single: false });

  check(/struct BustMessageIntent: AppIntent/.test(intentCode), 'it is an App Intent');
  check(/@available\(iOS 16\.0, \*\)/.test(intentSource),
    'guarded to iOS 16, so the iOS 15 deployment target still builds');
  check(/openAppWhenRun: Bool = true/.test(intentCode), 'it brings the app forward to show the reading');
  // The words, when the intent is spoken to or filled in by a Shortcut.
  // Read off the source, not the stripped code: the parameter's name is a string
  // literal, and stripping removes exactly that.
  check(/@Parameter\(title: "Message"/.test(intentSource), 'it takes a message as a parameter');
  // The gesture people actually have: long-press, Copy, run this.
  check(/UIPasteboard\.general\.string/.test(intentCode), 'it reads what the person copied');
  check(/ShareLink\.overLimit/.test(intentCode), 'it asks ShareLink whether the message is over the limit');
  check(/ShareLink\.url\(for:/.test(intentCode), 'it builds the same link the share sheet and keyboard build');
  check(/throw BustIntentError\.nothingToRead/.test(intentCode) && /throw BustIntentError\.tooLong/.test(intentCode),
    'both failures are reported instead of doing nothing');
  // Every Siri phrase must contain the app name, or iOS ignores it.
  const phrases = [...intentSource.matchAll(/"([^"]*\\\(\.applicationName\)[^"]*)"/g)].map((m) => m[1]);
  check(phrases.length >= 3, `${phrases.length} Siri phrases, each naming the app`);
  check(/struct LiesBusterShortcuts: AppShortcutsProvider/.test(intentCode), 'it is published to Shortcuts and Siri');
  // The wording has to be a plain instruction. "Bust this" was the brand's verb:
  // no verb Siri knows, and "this" referring to nothing once it is spoken, so the
  // phrase could not be matched. Held here so the working wording cannot quietly
  // go back to the one that did not.
  check(/static var title: LocalizedStringResource = "Check a message"/.test(intentSource),
    'it is listed as "Check a message"');
  check(/shortTitle: "Check message"/.test(intentSource), 'it lists as "Check message"');
  check(phrases.every((p) => !/bust this/i.test(p)), 'no phrase is the one Siri could not match');
  // The rule the whole app is built on.
  check(!/deceptionAnalyze|Analysis\.create|URLSession|fetch\(/.test(intentCode),
    'it never analyses and never reaches the network');
  check(/path: BustIntent\.swift/.test(projectYml), 'project.yml compiles it into the app');

  // The provider is what makes the intent reachable at all. Without one the
  // intent exists and nothing on the phone can be bound to it: no Action Button
  // entry, no Back Tap, no Lock Screen control, no Siri phrase. That was the
  // whole of N11, and it failed in silence — the intent compiled, the app ran,
  // and the gesture the file was written for was absent from every list.
  const provider = (intentSource.match(/struct LiesBusterShortcuts: AppShortcutsProvider \{[\s\S]*?\n\}/) || [])[0] || '';
  check(provider.length > 0, 'the shortcut provider exists, so the gesture can be bound');
  check(/intent: BustMessageIntent\(\)/.test(provider),
    'it publishes BustMessageIntent, not some other intent');
  check(/static var appShortcuts: \[AppShortcut\]/.test(provider),
    'it publishes appShortcuts, the property iOS reads');
  // The app still deploys to iOS 15 and AppShortcutsProvider is iOS 16.
  // Unguarded, the app fails to compile for the older target — which is how the
  // first build that ever reached the compiler died.
  check(/@available\(iOS 16\.0, \*\)\s*\nstruct LiesBusterShortcuts: AppShortcutsProvider/.test(intentSource),
    'the provider is availability-guarded, so the iOS 15 target still builds');

  // The file has to be a compiled source of the app in both places. Listed in
  // only one of them is a shortcut that exists on the machine that generated the
  // project and in no build made from the other. The app target's sources block
  // is taken whole, from `sources:` to the next key of the target, because
  // comments sit between its entries.
  const appTarget = (projectYml.match(/\n {2}LiesBuster:\n([\s\S]*?)\n {2}ShareExtension:/) || [])[1] || '';
  const appSources = (appTarget.match(/\n {4}sources:\n([\s\S]*?)\n {4}\w/) || [])[1] || '';
  check(/BustIntent\.swift/.test(appSources), 'project.yml lists it as a source of the app target');
  check(/BustIntent\.swift in Sources/.test(pbx), 'the checked-in project compiles it');
}