#!/usr/bin/env node
// Double-blind audit: the gates are only worth what they catch.
//
// Every suite in this folder reads source and asserts its shape. A suite that
// asserts the wrong thing — or asserts nothing at all, because its reads came
// back empty — still exits 0 and still prints "passed". Green therefore proves
// nothing on its own. This file proves the opposite direction: it takes the real
// tree, puts ONE known fault into it at a time, and requires that a gate goes
// red. A fault that a gate does not notice is a hole, and it is reported as one.
//
// Each mutation is a fault this app has actually shipped, or the exact shape of
// one: an unregistered message handler, the AND-ing activation dictionary, the
// extension that cannot launch its own app, a product id that drifted, a build
// number that repeats, a version typed into a plist, a share cap that stopped
// truncating, the iPhone shell reading the clipboard by itself, the keyboard
// that only looked in the compose box, the detector that went blind, an entity
// whose access rules vanished, a page left unmounted in the router.
//
// Nothing here touches the workspace. The tree is mirrored into a temporary
// directory, mutated there, and thrown away: a gate that crashes mid-run can
// never leave a fault in the code that gets archived.
//
//     node native/ios/tests/mutation-audit.mjs
//
// Exits non-zero if any fault survives, or if the control run is not clean.

import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync, symlinkSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REAL = join(HERE, '..', '..', '..');

const SKIP = new Set(['node_modules', '.git', 'dist', '.next', '.turbo', 'coverage']);

// A gate is either the whole shell pre-flight or one suite.
const SHELL = { kind: 'shell', label: 'check-bridge.sh' };
// The audit that reads the Android shell and the cloud build file by file.
const AUDIT_ALL = { kind: 'node', label: 'audit-all.mjs', suite: 'native/ios/tests/audit-all.mjs' };

const MUTATIONS = [
  // --- the share path ------------------------------------------------------
  {
    id: 'handler-unregistered',
    label: 'the page posts to lbShare, nothing registers it',
    file: 'native/ios/App.swift',
    find: '        controller.add(self, name: "lbShare")\n',
    replace: '',
    gate: SHELL,
  },
  {
    id: 'bridge-global-missing',
    label: 'the page waits for window.LiesBusterShare, the shell never defines it',
    file: 'native/ios/App.swift',
    find: 'window.LiesBusterShare = {',
    replace: 'window.LiesBusterShareMissing = {',
    gate: SHELL,
  },
  {
    id: 'activation-dictionary',
    label: 'the activation rule loses its root type',
    file: 'native/ios/ShareExtension-Info.plist',
    find: '"public.item"',
    replace: '"public.folder"',
    gate: SHELL,
  },
  {
    id: 'attributed-text-dropped',
    label: 'a share whose words are in the item itself is refused',
    file: 'native/ios/ShareExtension-Info.plist',
    find: '$item.attributedContentText.string != nil',
    replace: 'false',
    gate: SHELL,
  },
  {
    id: 'extension-cannot-open-app',
    label: 'the extension loses the responder chain it launches through',
    file: 'native/ios/ShareViewController.swift',
    find: 'current as? UIApplication',
    replace: 'current as? UIResponder',
    gate: SHELL,
  },
  {
    id: 'scheme-mismatch',
    label: 'the extension opens a scheme the app does not declare',
    file: 'native/ios/ShareHandoff.swift',
    find: '"liesbuster://share"',
    replace: '"liesbusterapp://share"',
    gate: SHELL,
  },
  {
    id: 'extension-id-typo',
    label: 'the extension id no longer belongs to the app',
    file: 'native/ios/project.yml',
    find: '.ShareExtension',
    replace: '.ShareExention',
    gate: SHELL,
  },
  {
    id: 'clipboard-read-on-launch',
    label: 'the iPhone shell reads the board by itself (N1)',
    file: 'native/ios/App.swift',
    append: '\nprivate func __mutationProbe() { _ = UIPasteboard.general.string }\n',
    gate: SHELL,
  },
  // --- money and version ---------------------------------------------------
  {
    id: 'product-id-drift',
    label: 'the app asks for a product the store does not have',
    file: 'native/ios/App.swift',
    find: '"com.liesbuster.premium.yearly"',
    replace: '"com.liesbuster.premium.annual"',
    gate: SHELL,
  },
  {
    id: 'version-hardcoded',
    label: 'a version typed into the plist by hand',
    file: 'native/ios/LiesBuster-Info.plist',
    find: '<string>$(MARKETING_VERSION)</string>',
    replace: '<string>5.2</string>',
    gate: SHELL,
  },
  {
    id: 'build-number-repeats',
    label: 'the build number rounded to the minute, so two builds can share one',
    file: 'native/ios/archive-and-upload.sh',
    find: 'BUILD_NUMBER="$(date +%Y%m%d%H%M%S)"',
    replace: 'BUILD_NUMBER="$(date +%Y%m%d%H%M)"',
    gate: SHELL,
  },
  {
    id: 'workflow-own-version',
    label: 'the CI workflow archives a version of its own',
    file: 'native/ios/ios-workflow.yml',
    find: "MARKETING_VERSION=\"$(sed -n 's/^ *MARKETING_VERSION: \"\\([^\"]*\\)\".*/\\1/p' project.yml | head -n 1)\"",
    replace: 'MARKETING_VERSION="5.1"',
    gate: SHELL,
  },
  {
    id: 'fastlane-shadowed',
    label: 'fastlane called by bare name, so an older copy on PATH runs',
    file: 'native/ios/ios-workflow.yml',
    find: 'FL_BIN="$(brew --prefix fastlane)/bin"',
    replace: 'FL_BIN=""',
    gate: SHELL,
  },
  // --- the page side -------------------------------------------------------
  {
    id: 'share-cap-removed',
    label: 'an oversized share stops being truncated',
    file: 'src/lib/shareHandoff.js',
    find: 'const MAX_CHARS = 20000;',
    replace: 'const MAX_CHARS = 1000000;',
    gate: { kind: 'node', label: 'mechanical-check.mjs', suite: 'native/ios/tests/mechanical-check.mjs' },
  },
  {
    id: 'detector-blind',
    label: 'the store build is no longer recognised as native',
    file: 'src/lib/nativeApp.js',
    find: 'if (window.LiesBusterStore) return true;',
    replace: 'if (window.LiesBusterStore) return false;',
    gate: { kind: 'node', label: 'native-app.test.mjs', suite: 'native/ios/tests/native-app.test.mjs' },
  },
  {
    id: 'keyboard-compose-only',
    label: 'the keyboard only looks in the compose box (N14)',
    file: 'native/ios/Keyboard/KeyboardViewController.swift',
    find: `        if let copied = copiedMessage() {
            say("Reading the message you copied.")
            hand(copied)
            return
        }
`,
    replace: '',
    gate: { kind: 'node', label: 'keyboard-and-dismiss.test.mjs', suite: 'native/ios/tests/keyboard-and-dismiss.test.mjs' },
  },
  // --- data and routing ----------------------------------------------------
  {
    id: 'entity-rls-stripped',
    label: 'an entity loses one of its access rules',
    file: 'base44/entities/Community.jsonc',
    find: '"read": {',
    replace: '"reed": {',
    gate: { kind: 'node', label: 'audit-app.mjs', suite: 'scripts/audit-app.mjs' },
  },
  {
    id: 'page-unmounted',
    label: 'a page stays imported but is no longer reachable',
    file: 'src/App.jsx',
    find: '      <Route path="/faq" element={<Faq />} />\n',
    replace: '',
    gate: { kind: 'node', label: 'audit-app.mjs', suite: 'scripts/audit-app.mjs' },
  },
  {
    id: 'import-points-nowhere',
    label: 'an import points at a file that does not exist',
    file: 'src/components/ReturnPasteOffer.jsx',
    find: '"@/lib/shareHandoff"',
    replace: '"@/lib/shareHandoffNope"',
    gate: { kind: 'node', label: 'audit-app.mjs', suite: 'scripts/audit-app.mjs' },
  },
  {
    id: 'import-name-missing',
    label: 'a file is asked for a name it never exports',
    file: 'src/components/ReturnPasteOffer.jsx',
    find: 'import { onClipboardText, takeClipboardText } from',
    replace: 'import { onClipboardText, notAThing } from',
    gate: { kind: 'node', label: 'audit-app.mjs', suite: 'scripts/audit-app.mjs' },
  },
  {
    id: 'translation-key-missing',
    label: 'the code asks for a string no language defines',
    file: 'src/components/AdminAccessGrant.jsx',
    find: 't("admin.grantsTitle")',
    replace: 't("admin.grantsTitleNope")',
    gate: { kind: 'node', label: 'audit-copy-and-links.mjs', suite: 'scripts/audit-copy-and-links.mjs' },
  },
  // --- the shell's own build wiring ---------------------------------------
  {
    id: 'project-target-drift',
    label: 'the committed Xcode project loses a target project.yml declares',
    file: 'native/ios/LiesBuster.xcodeproj/project.pbxproj',
    find: 'name = LiesBusterKeyboard;',
    replace: 'name = LiesBusterKeyboardX;',
    gate: SHELL,
  },
  {
    id: 'preflight-skipped',
    label: 'the CI workflow archives without running the pre-flight',
    file: 'native/ios/ios-workflow.yml',
    find: '          bash check-bridge.sh\n',
    replace: '',
    gate: SHELL,
  },
  // --- the Android launch --------------------------------------------------
  // Every fault below is one this app shipped: the app closing the instant its
  // icon is tapped, and a share that arrived as nothing. The gate is the audit
  // that reads the shell, so a launch check that stops noticing is reported
  // here rather than discovered on a phone.
  {
    id: 'android-webview-unguarded',
    label: 'the page view is built with nothing around it (crashes on launch)',
    file: 'native/android/app/src/main/java/com/liesbuster/app/MainActivity.kt',
    find: `        val view = try {
            WebView(this)
        } catch (e: Throwable) {
            Log.e(TAG, "The web view could not be built", e)
            showShellUnavailable()
            return
        }
`,
    replace: '        val view = WebView(this)\n',
    gate: AUDIT_ALL,
  },
  {
    id: 'android-lateinit-view',
    label: 'the page view is lateinit again, so a late hand-off throws',
    file: 'native/android/app/src/main/java/com/liesbuster/app/MainActivity.kt',
    find: 'private var webView: WebView? = null',
    replace: 'private lateinit var webView: WebView',
    gate: AUDIT_ALL,
  },
  {
    id: 'android-back-override',
    label: 'back goes through the override Android 16 never calls',
    file: 'native/android/app/src/main/java/com/liesbuster/app/MainActivity.kt',
    find: '    override fun onDestroy() {',
    replace: '    override fun onBackPressed() {\n        super.onBackPressed()\n    }\n\n    override fun onDestroy() {',
    gate: AUDIT_ALL,
  },
  {
    id: 'android-share-as-string',
    label: 'styled share text is read as a plain String, so it arrives as nothing',
    file: 'native/android/app/src/main/java/com/liesbuster/app/MainActivity.kt',
    find: 'intent.getCharSequenceExtra(Intent.EXTRA_TEXT)?.toString()',
    replace: 'intent.getStringExtra(Intent.EXTRA_TEXT)',
    gate: AUDIT_ALL,
  },
  {
    id: 'android-no-test-apk',
    label: 'the cloud build stops producing the installable test APK',
    file: 'native/android/build-in-cloud.sh',
    find: 'gradle --no-daemon assembleDebug -q',
    replace: 'gradle --no-daemon assemble -q',
    gate: AUDIT_ALL,
  },
];

// The whole-app audit needs the web app's packages, and a fresh download of this
// repository has none. Without them its control is red for that reason alone, and
// the five faults it is the gate for would each read as a hole that is not there.
// They are named and skipped — never counted as caught, never counted as a pass.
const HAS_MODULES = existsSync(join(REAL, 'node_modules'));
const SKIPPED = HAS_MODULES ? [] : MUTATIONS.filter((m) => m.gate.suite === 'scripts/audit-app.mjs');
const RUNNING = MUTATIONS.filter((m) => !SKIPPED.includes(m));

// ------------------------------------------------------------------ mirror --

const sandbox = mkdtempSync(join(tmpdir(), 'lb-mut-'));
const MIRROR = join(sandbox, 'app');
cpSync(REAL, MIRROR, {
  recursive: true,
  filter: (src) => !SKIP.has(src.split('/').pop()),
});
// The app audit imports lucide from the installed package; link it rather than
// copying 200 MB of it.
if (existsSync(join(REAL, 'node_modules'))) {
  symlinkSync(join(REAL, 'node_modules'), join(MIRROR, 'node_modules'), 'dir');
}

function runGate(gate) {
  // LB_MUTATION_AUDIT stops the mirrored pre-flight from running this file again.
  //
  // LB_SKIP_SWIFT stands the Swift stage down here on purpose. This panel is
  // about whether the *other* gates can fail, and it must give the same verdict
  // on a machine with a Swift toolchain and one without. The Swift stage has its
  // own runner (run-swift-checks.sh) and its own job in CI, so nothing it would
  // catch is being waved through by this.
  const env = { ...process.env, LB_MUTATION_AUDIT: '1', LB_SKIP_SWIFT: '1' };
  const cmd = gate.kind === 'shell' ? 'bash' : 'node';
  const args = gate.kind === 'shell' ? ['native/ios/check-bridge.sh'] : [gate.suite];
  try {
    const out = execFileSync(cmd, args, { cwd: MIRROR, encoding: 'utf8', timeout: 240000, env, stdio: 'pipe' });
    return { red: false, out };
  } catch (e) {
    return { red: true, out: `${e.stdout || ''}${e.stderr || ''}` };
  }
}

function firstFaultLine(output) {
  const lines = output.split('\n').map((l) => l.trim()).filter(Boolean);
  // The gate's own FAIL line is the evidence; a phrase search only fills in when
  // a suite states its failure in its own words.
  // The gate's own failure line first, wherever it sits in the output. A note
  // printed earlier can carry a word like "differs", and reporting that as the
  // evidence names the wrong check — which is how a launch mutation came back
  // quoting a bridge comparison instead of the assertion that caught it.
  const line =
    lines.find((l) => /^(FAIL|✗)|FAILED/.test(l)) ||
    lines.find((l) => /^✗/.test(l)) ||
    lines.find((l) => /is not|does not|cannot|missing|differs|no longer/.test(l));
  return (line || '').slice(0, 96);
}

const results = [];
let harnessError = 0;

// The control: with nothing mutated, every gate must be green. A gate that is
// already red would make every mutation below look caught.
const controls = new Map();
for (const gate of [SHELL, ...RUNNING.map((m) => m.gate)]) {
  const key = gate.label;
  if (controls.has(key)) continue;
  controls.set(key, runGate(gate));
}
for (const [label, r] of controls) {
  if (r.red) {
    harnessError++;
    console.log(`  CONTROL FAILED  ${label} is red on unmutated code — nothing below is meaningful`);
  }
}

for (const m of RUNNING) {
  const path = join(MIRROR, m.file);
  if (!existsSync(path)) {
    harnessError++;
    results.push({ ...m, status: 'missing-file', detail: `${m.file} does not exist` });
    continue;
  }
  const original = readFileSync(path, 'utf8');

  let mutated;
  if (m.append) {
    mutated = original + m.append;
  } else {
    const occurrences = original.split(m.find).length - 1;
    if (occurrences !== 1) {
      // A find string that no longer matches is a stale mutation: it would sit
      // green forever and quietly prove nothing.
      harnessError++;
      results.push({ ...m, status: 'stale', detail: `${occurrences} matches for the fault site` });
      continue;
    }
    mutated = original.replace(m.find, m.replace);
  }

  writeFileSync(path, mutated);
  let r;
  try {
    r = runGate(m.gate);
  } finally {
    writeFileSync(path, original);
  }

  results.push({
    ...m,
    status: r.red ? 'caught' : 'SURVIVED',
    detail: r.red ? firstFaultLine(r.out) : 'every gate stayed green',
  });
}

rmSync(sandbox, { recursive: true, force: true });

// ----------------------------------------------------------------- verdict --

const caught = results.filter((r) => r.status === 'caught');
const survived = results.filter((r) => r.status === 'SURVIVED');
const broken = results.filter((r) => r.status === 'stale' || r.status === 'missing-file');

console.log('');
console.log('Double-blind audit — one real fault at a time, against the real gates');
console.log('');
for (const r of results) {
  const mark = r.status === 'caught' ? '  caught  ' : r.status === 'SURVIVED' ? '  MISSED  ' : '  broken  ';
  console.log(`${mark}${r.label}`);
  console.log(`           → ${r.gate.label}: ${r.detail}`);
}

console.log('');
console.log(`  faults injected           ${results.length}`);
if (SKIPPED.length) {
  console.log(`  skipped, no packages      ${SKIPPED.length} — the whole-app audit cannot run without node_modules`);
}
console.log(`  caught by a gate          ${caught.length}`);
console.log(`  survived (holes)          ${survived.length}`);
console.log(`  stale or broken           ${broken.length}`);
console.log(`  control runs red          ${harnessError && !survived.length && !broken.length ? harnessError : 0}`);

if (survived.length || broken.length || harnessError) {
  console.log('');
  for (const r of survived) console.log(`  ✗ NOT CAUGHT: ${r.label} — no gate noticed`);
  for (const r of broken) console.log(`  ✗ BROKEN MUTATION: ${r.id} — ${r.detail}`);
  console.log('');
  console.log('  The gates do not cover this tree. Do not archive.');
  process.exit(1);
}

console.log('');
console.log('  Every fault was caught. The gates can fail, so their green means something.');