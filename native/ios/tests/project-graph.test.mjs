#!/usr/bin/env node
// The build graph, read out of the project file itself.
//
// Every other check in this folder reads a file's *contents*. This one reads the
// graph Xcode actually builds from: which target compiles which source, which
// target copies which resource, and whether the extension is embedded into the
// app at all. A share sheet can be perfect in every source file and still never
// appear because the .appex was not in the app's PlugIns folder, or because the
// class the plist names was never compiled into the extension.
//
// That is a fault no text search can find and no simulator can explain, so it is
// checked here, structurally, against the checked-in project.
//
//     node tests/project-graph.test.mjs
//
// Exits non-zero on any failure.

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const IOS = join(HERE, '..');
const PROJECT = join(IOS, 'LiesBuster.xcodeproj/project.pbxproj');

let passed = 0;
const failures = [];

function check(name, fn) {
  try {
    const result = fn();
    if (result === false) throw new Error('returned false');
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (e) {
    failures.push(`${name} — ${e.message}`);
    console.log(`  FAIL  ${name}`);
    console.log(`        ${e.message}`);
  }
}

// Xcode's project file is an OpenStep property list: `id = { … };` objects that
// refer to each other by 24-character hex ids. It is parsed here rather than
// grepped, so a reference that points at nothing is a failure and not a hit.
const PY = String.raw`
import re, json, sys
src = open(sys.argv[1]).read()

objs = {}
for m in re.finditer(r'^\s*([0-9A-F]+)\s*(?:/\*[^\n]*\*/)?\s*=\s*\{', src, re.M):
    oid = m.group(1)
    # First definition wins. Xcode writes a target's own id a second time inside
    # PBXProject's TargetAttributes, as a small CreatedOnToolsVersion object, and
    # letting the later one overwrite the target made every target disappear —
    # this parser reported an empty graph and looked like a passing project.
    if oid in objs:
        continue
    i = src.index('{', m.start())
    depth = 0
    for j in range(i, len(src)):
        if src[j] == '{': depth += 1
        elif src[j] == '}':
            depth -= 1
            if depth == 0:
                objs[oid] = src[i:j+1]
                break

def field(body, key):
    m = re.search(r'\b' + key + r'\s*=\s*("([^"]*)"|[^;]+);', body or '')
    if not m:
        return None
    return m.group(2) if m.group(2) is not None else m.group(1).strip()

def block(body, key):
    # A nested dictionary, e.g. buildSettings = { … }.
    m = re.search(r'\b' + key + r'\s*=\s*\{', body or '')
    if not m:
        return ''
    i = m.end() - 1
    depth = 0
    for j in range(i, len(body)):
        if body[j] == '{': depth += 1
        elif body[j] == '}':
            depth -= 1
            if depth == 0:
                return body[i:j+1]
    return ''

def idlist(body, key):
    m = re.search(r'\b' + key + r'\s*=\s*\((.*?)\);', body or '', re.S)
    return re.findall(r'([0-9A-F]{24})', m.group(1)) if m else []

def ref_path(body):
    m = re.search(r'([0-9A-F]{24})', body or '')
    if not m:
        return None
    target = objs.get(m.group(1), '')
    return field(target, 'path') or field(target, 'name')

targets = {}
for oid, body in objs.items():
    if field(body, 'isa') != 'PBXNativeTarget':
        continue
    phases = []
    for pid in idlist(body, 'buildPhases'):
        pb = objs.get(pid, '')
        phases.append({
            'isa': field(pb, 'isa'),
            'dstSubfolderSpec': field(pb, 'dstSubfolderSpec'),
            'files': [
                {'path': ref_path(objs.get(f, '')), 'flags': re.findall(r'CodeSignOnCopy', objs.get(f, ''))}
                for f in idlist(pb, 'files')
            ],
        })
    settings = {}
    # buildConfigurationList is a single reference, not a list, and buildSettings
    # is a nested dictionary — read as a block, or every setting comes back None
    # and the checks below pass on nothing.
    lists = re.search(r'buildConfigurationList\s*=\s*([0-9A-F]{24})', body)
    if lists:
        for cid in idlist(objs.get(lists.group(1), ''), 'buildConfigurations'):
            sb = block(objs.get(cid, ''), 'buildSettings')
            for k in ('INFOPLIST_FILE', 'APPLICATION_EXTENSION_API_ONLY', 'SKIP_INSTALL', 'PRODUCT_BUNDLE_IDENTIFIER', 'PRODUCT_MODULE_NAME', 'TEST_TARGET_NAME'):
                v = field(sb, k)
                if v is not None:
                    settings[k] = v
    prod = re.search(r'productReference\s*=\s*([0-9A-F]{24})', body)
    targets[field(body, 'name')] = {
        'productType': field(body, 'productType'),
        'product': field(objs.get(prod.group(1), ''), 'path') if prod else None,
        'phases': phases,
        'settings': settings,
    }

print(json.dumps(targets))
`;

let graph;
try {
  graph = JSON.parse(execFileSync('python3', ['-c', PY, PROJECT], { encoding: 'utf8' }));
} catch (e) {
  console.error('The project file could not be parsed:', (e.stderr || e.message).toString().split('\n')[0]);
  process.exit(1);
}

const app = graph.LiesBuster;
const ext = graph.ShareExtension;

const filesIn = (target, phase) =>
  (target?.phases || [])
    .filter((p) => p.isa === phase)
    .flatMap((p) => p.files.map((f) => f.path))
    .filter(Boolean);

const phase = (target, isa) => (target?.phases || []).find((p) => p.isa === isa);

console.log('The build graph — what Xcode actually compiles and embeds');
console.log('');

check('both targets exist, as the kinds they must be', () => {
  if (!app) throw new Error('no LiesBuster target');
  if (!ext) throw new Error('no ShareExtension target');
  if (app.productType !== 'com.apple.product-type.application') throw new Error(`app is ${app.productType}`);
  if (ext.productType !== 'com.apple.product-type.app-extension') throw new Error(`extension is ${ext.productType}`);
});

check('the extension compiles the class its plist names', () => {
  const sources = filesIn(ext, 'PBXSourcesBuildPhase');
  if (!sources.includes('ShareViewController.swift')) {
    throw new Error(`the extension compiles ${sources.join(', ') || 'nothing'} — the plist names ShareViewController`);
  }
});

check('the share rule is compiled into both bundles', () => {
  // ShareHandoff.swift decides whether a share is accepted and how the link is
  // built. Compiled into one bundle only, the other keeps a stale copy of the
  // rule and the two disagree in silence.
  for (const [name, target] of [['app', app], ['extension', ext]]) {
    if (!filesIn(target, 'PBXSourcesBuildPhase').includes('ShareHandoff.swift')) {
      throw new Error(`the ${name} does not compile ShareHandoff.swift`);
    }
  }
});

check('the app compiles its shell and not the extension', () => {
  const sources = filesIn(app, 'PBXSourcesBuildPhase');
  if (!sources.includes('App.swift')) throw new Error(`the app compiles ${sources.join(', ')}`);
  if (sources.includes('ShareViewController.swift')) {
    throw new Error('ShareViewController.swift is compiled into the app, where extensionContext does not exist');
  }
});

check('the extension is embedded in the app, re-signed', () => {
  const embed = phase(app, 'PBXCopyFilesBuildPhase');
  if (!embed) throw new Error('the app has no copy-files phase, so no .appex would be in the bundle');
  if (embed.dstSubfolderSpec !== '13') {
    throw new Error(`the copy phase writes to destination ${embed.dstSubfolderSpec}, not PlugIns (13)`);
  }
  const item = embed.files.find((f) => (f.path || '').endsWith('.appex'));
  if (!item) throw new Error(`the copy phase carries ${embed.files.map((f) => f.path).join(', ') || 'nothing'}`);
  if (!item.flags.includes('CodeSignOnCopy')) throw new Error(`${item.path} is copied without CodeSignOnCopy`);
});

check('the app bundles the icon and no second copy of the page bridge', () => {
  const resources = filesIn(app, 'PBXResourcesBuildPhase');
  // The page bridge is a literal inside App.swift, compiled into the binary, so
  // it cannot go missing. A bridge.js shipped as a resource was a second copy
  // nothing ever read, and it had already drifted from the copy that runs (N10).
  if (resources.includes('bridge.js')) throw new Error('a bridge.js is bundled again, and nothing reads it');
  if (!resources.some((r) => r.includes('Assets.xcassets'))) throw new Error('no asset catalog, so no app icon');
});

check('each target reads its own Info.plist', () => {
  if (app.settings.INFOPLIST_FILE !== 'LiesBuster-Info.plist') {
    throw new Error(`the app reads ${app.settings.INFOPLIST_FILE}`);
  }
  if (ext.settings.INFOPLIST_FILE !== 'ShareExtension-Info.plist') {
    throw new Error(`the extension reads ${ext.settings.INFOPLIST_FILE}`);
  }
});

check('the extension is marked extension-only and install-skipped', () => {
  if (ext.settings.APPLICATION_EXTENSION_API_ONLY !== 'YES') {
    throw new Error('the extension is not marked APPLICATION_EXTENSION_API_ONLY');
  }
  if (ext.settings.SKIP_INSTALL !== 'YES') {
    throw new Error('the extension is not SKIP_INSTALL, so it is archived as a product of its own');
  }
});

check('the two bundle ids nest', () => {
  const a = app.settings.PRODUCT_BUNDLE_IDENTIFIER;
  const e = ext.settings.PRODUCT_BUNDLE_IDENTIFIER;
  if (!a || !e) throw new Error(`app ${a}, extension ${e}`);
  if (e !== `${a}.ShareExtension`) throw new Error(`${e} does not belong to ${a}`);
});

check('the extension product is an .appex', () => {
  if (!(ext.product || '').endsWith('.appex')) throw new Error(`product is ${ext.product}`);
});

check('the graph was actually read, not silently empty', () => {
  // A parser that returns nothing makes every check above pass on undefined.
  // This one fails if the graph is empty, and if the two targets are confused.
  if (filesIn(app, 'PBXSourcesBuildPhase').length === 0) throw new Error('the app compiles nothing');
  if (filesIn(ext, 'PBXSourcesBuildPhase').length === 0) throw new Error('the extension compiles nothing');
  if (filesIn(ext, 'PBXSourcesBuildPhase').includes('App.swift')) {
    throw new Error('the extension appears to compile the app shell — the targets are being confused');
  }
});

check('the checked-in project matches what project.yml declares', () => {
  // This is the drift that hid the real fault: project.yml listed
  // ShareHandoff.swift for both targets, the checked-in project listed it for
  // neither, and every file-level check passed because it only ever read the
  // source files. Anyone opening the project without running xcodegen got two
  // targets that could not compile — ShareLink is used in both.
  const yml = readFileSync(join(IOS, 'project.yml'), 'utf8');
  const lines = yml.split('\n');

  function declared(target) {
    const start = lines.findIndex((l) => l === `  ${target}:`);
    if (start === -1) throw new Error(`${target} is not declared in project.yml`);
    for (let i = start + 1; i < lines.length; i++) {
      if (/^ {2}\S/.test(lines[i])) break;
      if (lines[i] !== '    sources:') continue;
      const out = [];
      for (let j = i + 1; j < lines.length && !/^ {4}\S/.test(lines[j]); j++) {
        const m = lines[j].match(/^\s+- path:\s*(.+?)\s*$/);
        if (m) out.push(m[1]);
      }
      return out;
    }
    throw new Error(`${target} declares no sources in project.yml`);
  }

  for (const [name, target] of [['LiesBuster', app], ['ShareExtension', ext]]) {
    const want = declared(name).filter((p) => p.endsWith('.swift')).sort();
    const got = filesIn(target, 'PBXSourcesBuildPhase').filter((p) => p.endsWith('.swift')).sort();
    if (JSON.stringify(want) !== JSON.stringify(got)) {
      throw new Error(`${name}: project.yml declares ${want.join(', ') || 'nothing'}; the project compiles ${got.join(', ') || 'nothing'}`);
    }
    const wantResources = declared(name).filter((p) => !p.endsWith('.swift'));
    const gotResources = filesIn(target, 'PBXResourcesBuildPhase');
    for (const r of wantResources) {
      if (!gotResources.includes(r)) {
        throw new Error(`${name}: ${r} is declared but not copied into the bundle`);
      }
    }
  }
});

check('every target the source declares is in the project', () => {
  // This is the drift that went unnoticed for the longest: project.yml grew the
  // keyboard and the UI-test bundle while the committed project still described
  // two targets. The checks above only ever looked for the app and the
  // extension, so a project missing half its targets passed every one of them —
  // and opening that copy in Xcode archived an app with no keyboard, which the
  // build check then failed to find twenty minutes later.
  const want = [
    ['LiesBuster', 'com.apple.product-type.application'],
    ['ShareExtension', 'com.apple.product-type.app-extension'],
    ['LiesBusterKeyboard', 'com.apple.product-type.app-extension'],
    ['LiesBusterUITests', 'com.apple.product-type.bundle.ui-testing'],
  ];
  for (const [name, kind] of want) {
    const t = graph[name];
    if (!t) {
      throw new Error(`project.yml declares ${name}; the project has ${Object.keys(graph).join(', ') || 'nothing'}`);
    }
    if (t.productType !== kind) throw new Error(`${name} is ${t.productType}, not ${kind}`);
  }
});

check('the keyboard is compiled, embedded and signed', () => {
  const kb = graph.LiesBusterKeyboard;
  const sources = filesIn(kb, 'PBXSourcesBuildPhase');
  if (!sources.some((s) => s.endsWith('KeyboardViewController.swift'))) {
    throw new Error(`the keyboard compiles ${sources.join(', ') || 'nothing'}`);
  }
  // Without this it cannot build the link the app reads, so its "Bust this"
  // would open the app on an empty box.
  if (!sources.includes('ShareHandoff.swift')) {
    throw new Error('the keyboard does not compile ShareHandoff.swift');
  }
  const item = phase(app, 'PBXCopyFilesBuildPhase').files
    .find((f) => (f.path || '').includes('LiesBusterKeyboard'));
  if (!item) throw new Error('the keyboard is not embedded in the app, so it is never installed');
  if (!item.flags.includes('CodeSignOnCopy')) {
    throw new Error('the keyboard is copied without CodeSignOnCopy, so iOS will not register it');
  }
  // The plist names LiesBusterKeyboard.KeyboardViewController; the module has to
  // be that name or iOS finds no such class and drops the keyboard in silence.
  if (kb.settings.PRODUCT_MODULE_NAME !== 'LiesBusterKeyboard') {
    throw new Error(`the module is ${kb.settings.PRODUCT_MODULE_NAME || 'unset'}`);
  }
});

check('the UI test bundle drives the app', () => {
  const t = graph.LiesBusterUITests;
  const sources = filesIn(t, 'PBXSourcesBuildPhase');
  if (!sources.some((s) => s.endsWith('ShareSheetUITests.swift'))) {
    throw new Error(`the test bundle compiles ${sources.join(', ') || 'nothing'}`);
  }
  if (t.settings.TEST_TARGET_NAME !== 'LiesBuster') {
    throw new Error(`TEST_TARGET_NAME is ${t.settings.TEST_TARGET_NAME || 'unset'}, so it drives no app`);
  }
});

// ------------------------------------------------------------------ report --

console.log('');
if (failures.length) {
  console.log(`${passed} passed, ${failures.length} FAILED`);
  for (const f of failures) console.log(`  · ${f}`);
  process.exit(1);
}
console.log(`All ${passed} build-graph checks passed.`);