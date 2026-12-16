#!/usr/bin/env node
// Double-blind audit, part two: the web app the shell wraps.
//
// The shell panel proves the native gates can fail. This one proves the app's
// can — that the audits which read every frontend file, every backend function,
// every entity and every workflow are actually wired into the build, and that
// each of them goes red when the fault it exists for is present.
//
// It is a separate file for a reason. The two halves fail for different reasons
// and are read by different people: the shell panel is about a share sheet on a
// phone, this one is about a page, an import, an entity or a handler. Keeping
// them apart also means a fault in one can never hide a fault in the other, and
// each stays small enough to read in one sitting.
//
// Every mutation below is a fault this app has shipped or the exact shape of one:
// a build that archived without ever auditing the app, a suite left on disk but
// taken out of the run, a require() in an ESM file, a file that stopped parsing,
// a backend function with no exported handler, a workflow that no longer parses.
//
// Nothing here touches the workspace: the tree is mirrored into a temporary
// directory, mutated there, and thrown away.
//
//     node native/ios/tests/mutation-audit-app.mjs
//
// Exits non-zero if any fault survives, or if a control run is not clean.

import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync, symlinkSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REAL = join(HERE, '..', '..', '..');

const SKIP = new Set(['node_modules', '.git', 'dist', '.next', '.turbo', 'coverage']);

const SHELL = { kind: 'shell', label: 'check-bridge.sh' };
const APP = { kind: 'node', label: 'audit-app.mjs', suite: 'scripts/audit-app.mjs' };
const COPY = { kind: 'node', label: 'audit-copy-and-links.mjs', suite: 'scripts/audit-copy-and-links.mjs' };

const MUTATIONS = [
  // --- is the app audited at all before a build? -------------------------
  {
    id: 'app-audit-not-run',
    label: 'the pre-flight stops auditing the web app',
    file: 'native/ios/check-bridge.sh',
    find: '  if node ../../scripts/audit-app.mjs > "$APP_LOG" 2>&1; then',
    replace: '  if node ../../scripts/audit-copy-and-links.mjs > "$APP_LOG" 2>&1; then',
    gate: SHELL,
  },
  {
    id: 'suite-unwired',
    label: 'a suite stays on disk but is taken out of the run',
    file: 'native/ios/check-bridge.sh',
    find: 'tests/keyboard-and-dismiss.test.mjs ',
    replace: '',
    gate: SHELL,
  },
  {
    id: 'archive-ignores-preflight',
    label: 'the archive no longer stops when the pre-flight fails',
    file: 'native/ios/archive-and-upload.sh',
    find: 'set -euo pipefail\n',
    replace: 'set -uo pipefail\n',
    gate: SHELL,
  },
  // --- a file that cannot be what the build needs ------------------------
  {
    id: 'syntax-error',
    label: 'a source file no longer parses',
    file: 'src/lib/utils.js',
    append: '\nfunction broken( {\n',
    gate: APP,
  },
  {
    id: 'require-in-esm',
    label: 'a require() lands in an ESM file',
    file: 'src/lib/utils.js',
    append: '\nconst fs = require("fs");\n',
    gate: APP,
  },
  {
    id: 'function-no-handler',
    label: 'a backend function loses its default-exported handler',
    file: 'base44/functions/public-stats/entry.ts',
    find: 'export default async function (req) {',
    replace: 'export async function handler(req) {',
    gate: APP,
  },
  {
    id: 'workflow-bad-json',
    label: 'a workflow definition no longer parses',
    file: 'base44/workflows/Homepage Crawl Check.jsonc',
    append: '\n{{{\n',
    gate: APP,
  },
  {
    id: 'copy-link-dead',
    label: 'a link in the app points at a route that does not exist',
    file: 'src/components/LegalLinks.jsx',
    find: '"/privacy"',
    replace: '"/privacy-policy"',
    gate: COPY,
  },
  // --- the five conditions that used to only warn ------------------------
  {
    id: 'enum-colours-mismatch',
    label: 'an enum loses one of its badge colours',
    file: 'base44/entities/Notification.jsonc',
    find: '      "enumColors": [\n        "blue",\n        "purple"\n      ],',
    replace: '      "enumColors": [\n        "blue"\n      ],',
    gate: APP,
  },
  {
    id: 'unknown-secret',
    label: 'a function reads a secret nobody ever configured',
    file: 'base44/functions/public-stats/entry.ts',
    append: '\nconst __probe = Deno.env.get("NOT_A_REAL_SECRET");\n',
    gate: APP,
  },
  {
    id: 'page-orphaned',
    label: 'a page file stays on disk and nothing imports it',
    file: 'src/App.jsx',
    find: "lazyWithRetry(() => import('@/pages/Faq'))",
    replace: "lazyWithRetry(() => import('@/pages/Features'))",
    gate: APP,
  },
  {
    id: 'create-page-url-nav',
    label: 'navigation built from a page name instead of a route',
    file: 'src/components/LegalLinks.jsx',
    append: '\nexport const __probe = () => createPageUrl("Home");\n',
    gate: APP,
  },
];

// ------------------------------------------------------------------ mirror --

const sandbox = mkdtempSync(join(tmpdir(), 'lb-mut-app-'));
const MIRROR = join(sandbox, 'app');
cpSync(REAL, MIRROR, {
  recursive: true,
  filter: (src) => !SKIP.has(src.split('/').pop()),
});
if (existsSync(join(REAL, 'node_modules'))) {
  symlinkSync(join(REAL, 'node_modules'), join(MIRROR, 'node_modules'), 'dir');
}

function runGate(gate) {
  // LB_MUTATION_AUDIT stops the mirrored pre-flight from running the panels again.
  //
  // LB_SKIP_SWIFT stands the Swift stage down here on purpose: this panel is
  // about whether the app audits can fail, and it must reach the same verdict on
  // a machine that has a Swift toolchain and one that does not. The Swift stage
  // is executed by run-swift-checks.sh and by its own CI job, not waved through
  // by this.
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
  const line =
    lines.find((l) => /^(FAIL|✗)|FAILED/.test(l)) ||
    lines.find((l) => /is not|does not|cannot|missing|differs|no longer|never run/.test(l));
  return (line || '').slice(0, 96);
}

const results = [];
let harnessError = 0;

// The control: with nothing mutated, every gate must be green. A gate already
// red would make every mutation below look caught.
const controls = new Map();
for (const gate of [SHELL, APP, COPY]) {
  controls.set(gate.label, runGate(gate));
}
for (const [label, r] of controls) {
  if (r.red) {
    harnessError++;
    console.log(`  CONTROL FAILED  ${label} is red on unmutated code — nothing below is meaningful`);
  }
}

for (const m of MUTATIONS) {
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
console.log('Double-blind audit, part two — the app, one real fault at a time');
console.log('');
for (const r of results) {
  const mark = r.status === 'caught' ? '  caught  ' : r.status === 'SURVIVED' ? '  MISSED  ' : '  broken  ';
  console.log(`${mark}${r.label}`);
  console.log(`           → ${r.gate.label}: ${r.detail}`);
}

console.log('');
console.log(`  faults injected           ${results.length}`);
console.log(`  caught by a gate          ${caught.length}`);
console.log(`  survived (holes)          ${survived.length}`);
console.log(`  stale or broken           ${broken.length}`);

if (survived.length || broken.length || harnessError) {
  console.log('');
  for (const r of survived) console.log(`  ✗ NOT CAUGHT: ${r.label} — no gate noticed`);
  for (const r of broken) console.log(`  ✗ BROKEN MUTATION: ${r.id} — ${r.detail}`);
  console.log('');
  console.log('  The app audits do not cover this tree. Do not archive.');
  process.exit(1);
}

console.log('');
console.log('  Every app fault was caught. The app audits can fail, so their green means something.');