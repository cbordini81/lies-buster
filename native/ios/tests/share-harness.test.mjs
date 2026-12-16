#!/usr/bin/env node
// The share harness, checked.
//
// ShareHarness is the app whose only job is to open the share sheet, so a machine
// can ask iOS whether Lies Buster appears in it. Nothing read it before this file,
// which is the wrong way round: every question the simulator run answers depends
// on the harness being built the way the test expects. If the test taps a button
// the harness never names, or launches an id the project never gives it, the run
// fails and reads exactly like the app missing from the sheet — the one conclusion
// nobody should be able to reach by accident.
//
// So the contract between the three files is pinned here, in both directions:
//
//   ShareHarness/HarnessApp.swift  names the button, reads the words
//   ShareSheetUITests.swift        taps that name, sends those words
//   project.yml                    gives it the id, and keeps it out of the archive
//
// Each predicate below is a pure function of the source text, so the negative
// controls at the end run the same predicate over a doctored copy and prove it
// can fail. A check that cannot fail is decoration.
//
//     node tests/share-harness.test.mjs
//
// Exits non-zero on any failure, and the pre-flight that runs before an archive
// runs it.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const IOS = join(HERE, '..');
const read = (p) => readFileSync(join(IOS, p), 'utf8');

const harness = read('ShareHarness/HarnessApp.swift');
const uiTest = read('ShareSheetUITests.swift');
const project = read('project.yml');
const runner = read('run-share-sheet-test.sh');

const failures = [];
const notes = [];

function ok(cond, label, detail = '') {
  if (cond) notes.push({ label, detail });
  else failures.push({ label, detail });
  return !!cond;
}

// ------------------------------------------------------------- predicates ----

// The same controller UIKit presents everywhere: not a custom sheet, or the run
// would be asking iOS about something iOS does not use.
const presentsSheet = (s) => /UIActivityViewController\(activityItems:\s*\[/.test(s);

// The words the test hands in, read from the environment at the same key.
const readsShareText = (s) => /environment\["HARNESS_TEXT"\]/.test(s);
const launchEnvKey = (s) => {
  const m = s.match(/launchEnvironment\["([A-Z_]+)"\]/);
  return m ? m[1] : null;
};

// The button: named in the harness, tapped by identifier in the test.
const buttonIdentifier = (s) => {
  const m = s.match(/accessibilityIdentifier = "([A-Za-z0-9_]+)"/);
  return m ? m[1] : null;
};
const tappedIdentifier = (s) => {
  const m = s.match(/harness\.buttons\["([A-Za-z0-9_]+)"\]/);
  return m ? m[1] : null;
};

// A bundle id the test falls back to, and one the runner falls back to.
const envDefault = (s, key) => {
  const m = s.match(new RegExp(`env\\("${key}", "([^"]+)"\\)`));
  return m ? m[1] : null;
};

// --------------------------------------------------------------- yaml bits ----

const TARGETS = project.slice(0, project.indexOf('\nschemes:'));
const SCHEMES = project.slice(project.indexOf('\nschemes:'));

// One target or scheme block, by its 2-space key, ending at the next one.
function block(region, name) {
  const start = region.indexOf(`\n  ${name}:\n`);
  if (start === -1) return null;
  const lines = region.slice(start + 1).split('\n');
  const out = [lines[0]];
  for (let i = 1; i < lines.length; i++) {
    if (/^  [A-Za-z][A-Za-z0-9_]*:\s*$/.test(lines[i])) break;
    out.push(lines[i]);
  }
  return out.join('\n');
}

const harnessTarget = block(TARGETS, 'ShareHarness');
const appTarget = block(TARGETS, 'LiesBuster');
const archiveScheme = block(SCHEMES, 'LiesBuster');
const testScheme = block(SCHEMES, 'ShareSheetUI');

const ymlId = harnessTarget && (harnessTarget.match(/PRODUCT_BUNDLE_IDENTIFIER:\s*(\S+)/) || [])[1];
const testId = envDefault(uiTest, 'HARNESS_APP_ID');
const runnerId = (runner.match(/HARNESS_ID="(com\.liesbuster\.[a-z]+)"/) || [])[1];

// ------------------------------------------------------------------ checks ----

ok(presentsSheet(harness), 'it presents the same UIActivityViewController iOS presents');

ok(readsShareText(harness) && launchEnvKey(uiTest) === 'HARNESS_TEXT',
  'the words travel from the test into the sheet', 'HARNESS_TEXT at both ends');

const named = buttonIdentifier(harness);
const tapped = tappedIdentifier(uiTest);
ok(!!named && named === tapped,
  'the test taps the button by the id the harness actually sets', `${named} = ${tapped}`);

ok(!!harnessTarget, 'project.yml declares the harness target');
ok(!!ymlId && ymlId === testId && ymlId === runnerId,
  'one bundle id for the harness, in the project, the test and the runner',
  `${ymlId} / ${testId} / ${runnerId}`);

ok(!!appTarget && !/ShareHarness/.test(appTarget),
  'the app target neither compiles nor depends on the harness');

ok(!!archiveScheme && !/ShareHarness/.test(archiveScheme),
  'the archiving scheme cannot build the harness');

ok(!!testScheme && /ShareHarness: all/.test(testScheme),
  'the test-only scheme does build it');
ok(!!testScheme && !/^    archive:/m.test(testScheme),
  'the test-only scheme has no archive action, so it can never be uploaded');

ok(/popoverPresentationController\?\.sourceView/.test(harness),
  'the sheet is anchored, so it opens on iPad instead of raising');

ok(/@main/.test(harness) && /UIApplicationDelegate/.test(harness),
  'it is a real app the simulator can launch');

ok(/HARNESS_TEXT"\]\s*\n\s*\?\?\s*"[^"]+"/.test(harness),
  'a default message exists, so the sheet is never opened empty');

ok(/TEST_RUNNER_SHARE_TEXT=/.test(runner) && /env\("SHARE_TEXT"/.test(uiTest),
  'the runner hands over the same words the test reads',
  'TEST_RUNNER_SHARE_TEXT becomes SHARE_TEXT');

// -------------------------------------------------------- negative controls ----

ok(buttonIdentifier(harness.replace(/accessibilityIdentifier = "[A-Za-z0-9_]+"/, '')) === null
  && tapped !== null,
  'negative control: without the id, the test has nothing to tap');

ok(presentsSheet(harness.replace(/UIActivityViewController/g, 'UIViewController')) === false,
  'negative control: a plain view controller is not the sheet');

ok(readsShareText(harness.replace('HARNESS_TEXT', 'OTHER_TEXT')) === false,
  'negative control: a different environment key breaks the handoff');

ok(/ShareHarness/.test(harnessTarget || '') === true
  && /ShareHarness/.test(appTarget || '') === false,
  'negative control: the same matcher finds the name where it belongs and not where it does not');

// ------------------------------------------------------------------ report ----

console.log('The share harness, and the test that drives it');
console.log('');
for (const note of notes) {
  console.log(`  ok   ${note.label}${note.detail ? ` — ${note.detail}` : ''}`);
}
console.log('');
console.log(`${notes.length + failures.length} checks · ${failures.length} failed`);

if (failures.length) {
  console.log('');
  for (const f of failures) console.log(`  FAIL ${f.label}${f.detail ? ` — ${f.detail}` : ''}`);
  console.log('');
  console.log('The harness and the test disagree. A simulator run would fail and blame the app.');
  process.exit(1);
}

console.log('The harness opens the sheet the test expects, and never reaches an archive.');