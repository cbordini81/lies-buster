#!/usr/bin/env node
// Mechanical audit of the whole app: every frontend file, every backend
// function, every entity, every workflow.
//
// Nothing here trusts a comment or a variable name. Each file is parsed with a
// real parser (@babel/parser for JavaScript and JSX, the same grammar the build
// uses), and every claim below is read back off the bytes on disk.
//
//     node scripts/audit-app.mjs
//
// Exits non-zero if any check fails, so it can gate a release.

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const APP = path.resolve(import.meta.dirname, '..');
const require = createRequire(path.join(APP, 'package.json'));
const babel = require('@babel/parser');

const SRC = path.join(APP, 'src');
const BASE = path.join(APP, 'base44');

const results = [];
let current = null;

function section(name) {
  current = { name, pass: [], fail: [], warn: [] };
  results.push(current);
  return current;
}
const pass = (m) => current.pass.push(m);
const fail = (m) => current.fail.push(m);
const warn = (m) => current.warn.push(m);
const check = (cond, m) => (cond ? pass(m) : fail(m));

// ---------------------------------------------------------------- parsing ---

const parseCache = new Map();

function parse(file) {
  if (parseCache.has(file)) return parseCache.get(file);
  const code = fs.readFileSync(file, 'utf8');
  const plugins = file.endsWith('.ts') ? ['typescript'] : ['jsx'];
  let ast = null;
  let error = null;
  try {
    ast = babel.parse(code, { sourceType: 'module', plugins, errorRecovery: false });
  } catch (e) {
    error = e.message;
  }
  const entry = { ast, error, code };
  parseCache.set(file, entry);
  return entry;
}

function importsOf(ast) {
  const out = [];
  for (const node of ast.program.body) {
    if (node.type === 'ImportDeclaration') {
      out.push({
        source: node.source.value,
        names: node.specifiers
          .filter((s) => s.importKind !== 'type')
          .map((s) => ({
            local: s.local.name,
            imported:
              s.type === 'ImportDefaultSpecifier'
                ? 'default'
                : s.type === 'ImportNamespaceSpecifier'
                  ? '*'
                  : s.imported.name,
          })),
      });
    } else if (
      (node.type === 'ExportNamedDeclaration' || node.type === 'ExportAllDeclaration') &&
      node.source
    ) {
      out.push({ source: node.source.value, names: [], reexport: true });
    }
  }
  return out;
}

function exportsOf(ast) {
  const set = new Set();
  for (const node of ast.program.body) {
    if (node.type === 'ExportDefaultDeclaration') set.add('default');
    if (node.type === 'ExportAllDeclaration') set.add('*');
    if (node.type === 'ExportNamedDeclaration') {
      const d = node.declaration;
      if (d) {
        if (d.id && d.id.name) set.add(d.id.name);
        if (d.declarations) for (const dd of d.declarations) if (dd.id && dd.id.name) set.add(dd.id.name);
      }
      for (const s of node.specifiers || []) if (s.exported && s.exported.name) set.add(s.exported.name);
    }
  }
  return set;
}

const EXT = ['', '.jsx', '.js', '.ts', '.tsx', '.json', '/index.jsx', '/index.js', '/index.ts'];

function resolveLocal(fromFile, spec) {
  let base = null;
  if (spec.startsWith('@/')) base = path.join(SRC, spec.slice(2));
  else if (spec.startsWith('.')) base = path.resolve(path.dirname(fromFile), spec);
  else return null;
  for (const ext of EXT) {
    const candidate = base + ext;
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  }
  return false;
}

const BUILTINS = new Set(['node:fs', 'node:path', 'node:crypto', 'node:url', 'node:module']);

function isBare(spec) {
  return !spec.startsWith('.') && !spec.startsWith('@/') && !spec.startsWith('/') && !BUILTINS.has(spec);
}

function packageOf(spec) {
  return spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
}

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir).sort()) {
    if (name === 'node_modules' || name === '.git') continue;
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

// ------------------------------------------------------- 1. every file parses --

const srcFiles = walk(SRC).filter((f) => /\.(jsx?|tsx?)$/.test(f));
const baseFiles = walk(BASE).filter((f) => /\.(jsx?|tsx?)$/.test(f));

section(`1. Every source file parses (${srcFiles.length + baseFiles.length} files)`);
{
  let bad = 0;
  for (const file of [...srcFiles, ...baseFiles]) {
    const { error } = parse(file);
    if (error) {
      bad++;
      fail(`${path.relative(APP, file)} — ${error.split('\n')[0]}`);
    }
  }
  if (bad === 0) pass(`${srcFiles.length} frontend + ${baseFiles.length} backend files, 0 syntax errors`);
}

// -------------------------------------------- 2. every import resolves to a file --

section('2. Every import resolves (file exists, package installed)');
{
  const missing = [];
  for (const file of [...srcFiles, ...baseFiles]) {
    const { ast } = parse(file);
    if (!ast) continue;
    for (const imp of importsOf(ast)) {
      // Deno-style specifiers are resolved by the function runtime, not by
      // node_modules: npm:, jsr:, base44:runtime.
      if (
        imp.source.startsWith('node:') ||
        imp.source.startsWith('npm:') ||
        imp.source.startsWith('jsr:') ||
        imp.source.startsWith('base44:') ||
        BUILTINS.has(imp.source)
      ) {
        continue;
      }
      if (isBare(imp.source)) {
        const pkg = packageOf(imp.source);
        if (!fs.existsSync(path.join(APP, 'node_modules', pkg, 'package.json'))) {
          missing.push(`${path.relative(APP, file)} → ${imp.source} (package not installed)`);
        }
        continue;
      }
      const resolved = resolveLocal(file, imp.source);
      if (resolved === false) missing.push(`${path.relative(APP, file)} → ${imp.source} (no such file)`);
    }
  }
  if (missing.length === 0) pass('every @/, relative and package import points at something real');
  else missing.slice(0, 25).forEach(fail);
  if (missing.length > 25) fail(`…and ${missing.length - 25} more`);
}

// ------------------------------------- 3. every imported name is actually exported --

section('3. Every named import is actually exported by its file');
{
  const broken = [];
  for (const file of srcFiles) {
    const { ast } = parse(file);
    if (!ast) continue;
    for (const imp of importsOf(ast)) {
      const resolved = resolveLocal(file, imp.source);
      if (!resolved) continue;
      if (!/\.(jsx?|tsx?)$/.test(resolved)) continue;
      const target = parse(resolved);
      if (!target.ast) continue;
      const exported = exportsOf(target.ast);
      if (exported.has('*')) continue;
      for (const { imported: name } of imp.names) {
        if (name === '*') continue;
        if (!exported.has(name)) {
          broken.push(
            `${path.relative(APP, file)} imports { ${name} } from ${path.relative(APP, resolved)} — not exported`,
          );
        }
      }
    }
  }
  if (broken.length === 0) pass('no import asks a file for something it does not export');
  else broken.slice(0, 25).forEach(fail);
}

// ------------------------------------------------------- 4. every icon exists --

section('4. Every lucide icon exists in the installed package');
{
  let lucide = null;
  try {
    lucide = await import(path.join(APP, 'node_modules/lucide-react/dist/esm/lucide-react.js'));
  } catch (e) {
    // A check that could not run has proved nothing, and "skipped" is how a gate
    // stops meaning anything: every icon in the app could be missing and this
    // section would still print green. If the package cannot be read here, the
    // audit says so and the build stops.
    fail('the icon package could not be loaded here — the icon check could not run');
  }
  if (lucide) {
    const used = new Map();
    for (const file of srcFiles) {
      const { ast } = parse(file);
      if (!ast) continue;
      for (const imp of importsOf(ast)) {
        if (imp.source !== 'lucide-react') continue;
        for (const { imported: name } of imp.names) {
          if (name === '*' || name === 'default') continue;
          if (!used.has(name)) used.set(name, []);
          used.get(name).push(path.relative(APP, file));
        }
      }
    }
    const missing = [...used.entries()].filter(([name]) => typeof lucide[name] === 'undefined');
    check(
      missing.length === 0,
      `${used.size} distinct icons used across the app, all present in the package`,
    );
    for (const [name, files] of missing) fail(`icon "${name}" does not exist (${files[0]})`);
  }
}

// --------------------------------------------------- 5. routes point at pages --

section('5. Every route in App.jsx points at a real page');
{
  const appFile = path.join(SRC, 'App.jsx');
  const { ast } = parse(appFile);
  if (!ast) {
    fail('App.jsx does not parse');
  } else {
    const importMap = new Map();
    for (const imp of importsOf(ast)) {
      const resolved = resolveLocal(appFile, imp.source);
      if (!resolved) continue;
      // Keyed by the name the file uses locally, which is what JSX refers to.
      if (imp.names[0]) importMap.set(imp.names[0].local, resolved);
    }
    // Pages are loaded lazily: const Login = lazyWithRetry(() => import('@/pages/Login')).
    // That is a dynamic import, not an ImportDeclaration, so it is mapped by the
    // name it is assigned to.
    const dynamicSource = (node) => {
      let found = null;
      const walkNode = (n) => {
        if (!n || typeof n !== 'object' || found) return;
        if (n.type === 'CallExpression' && n.callee.type === 'Import' && n.arguments[0] && n.arguments[0].value) {
          found = n.arguments[0].value;
          return;
        }
        for (const k of Object.keys(n)) {
          if (k === 'loc' || k === 'start' || k === 'end') continue;
          const v = n[k];
          if (Array.isArray(v)) v.forEach(walkNode);
          else if (v && typeof v === 'object' && v.type) walkNode(v);
        }
      };
      walkNode(node);
      return found;
    };

    let routes = 0;
    let bad = 0;
    const visit = (node) => {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'VariableDeclarator' && node.id && node.id.type === 'Identifier') {
        const source = dynamicSource(node.init);
        if (source) {
          const resolved = resolveLocal(appFile, source);
          if (resolved) importMap.set(node.id.name, resolved);
        }
      }
      if (node.type === 'JSXElement' && node.openingElement.name.name === 'Routes') {
        for (const child of node.children) {
          // A comment inside <Routes> parses as an empty expression; it is not
          // a component and React Router never sees it.
          const empty =
            child.type === 'JSXExpressionContainer' && child.expression.type === 'JSXEmptyExpression';
          if (child.type === 'JSXExpressionContainer' && !empty) {
            fail('App.jsx has a non-<Route> expression directly inside <Routes>');
            bad++;
          }
          if (child.type === 'JSXElement' && child.openingElement.name.name !== 'Route') {
            fail(`App.jsx has <${child.openingElement.name.name}> directly inside <Routes>`);
            bad++;
          }
        }
      }
      if (node.type === 'JSXElement' && node.openingElement.name.name === 'Route') {
        routes++;
        const attrs = node.openingElement.attributes;
        const elementAttr = attrs.find((a) => a.name && a.name.name === 'element');
        if (elementAttr && elementAttr.value && elementAttr.value.expression) {
          const expr = elementAttr.value.expression;
          const name =
            expr.type === 'JSXElement' ? expr.openingElement.name.name : expr.openingElement ? null : null;
          if (name && importMap.has(name)) {
            const file = importMap.get(name);
            const target = parse(file);
            const exported = target.ast ? exportsOf(target.ast) : new Set();
            if (!exported.has('default')) {
              fail(`route element <${name}> — ${path.relative(APP, file)} has no default export`);
              bad++;
            }
          } else if (name && !importMap.has(name)) {
            fail(`route element <${name}> is not imported in App.jsx`);
            bad++;
          }
        }
      }
      for (const key of Object.keys(node)) {
        if (key === 'loc' || key === 'start' || key === 'end') continue;
        const value = node[key];
        if (Array.isArray(value)) value.forEach(visit);
        else if (value && typeof value === 'object' && value.type) visit(value);
      }
    };
    visit(ast.program);
    check(routes > 0 && bad === 0, `${routes} routes, every element imported, every page default-exported`);
  }
}

// ---------------------------------------------------------- 6. no build breakers --

section('6. The build breakers: ESM only, no JSX in .js, no wrong cn import');
{
  let requireCalls = 0;
  let moduleExports = 0;
  let jsxInJs = 0;
  let wrongCn = 0;
  let createPageUrl = 0;

  for (const file of srcFiles) {
    const { ast, code } = parse(file);
    if (!ast) continue;
    if (/\brequire\s*\(/.test(code)) {
      requireCalls++;
      fail(`${path.relative(APP, file)} uses require()`);
    }
    if (/module\.exports/.test(code)) {
      moduleExports++;
      fail(`${path.relative(APP, file)} uses module.exports`);
    }
    if (file.endsWith('.js') && /<[A-Za-z][^>]*>/.test(code) && /\breturn\s*\(?\s*</.test(code)) {
      jsxInJs++;
      fail(`${path.relative(APP, file)} looks like it contains JSX in a .js file`);
    }
    if (/from\s+['"]@\/utils['"]/.test(code) && /\bcn\b/.test(code)) {
      wrongCn++;
      fail(`${path.relative(APP, file)} imports cn from @/utils (must be @/lib/utils)`);
    }
    // src/utils/index.ts is the helper's own module: it is where createPageUrl
    // is defined, not a place where navigation is built.
    if (/\bcreatePageUrl\s*\(/.test(code) && !file.endsWith('utils/index.ts')) {
      createPageUrl++;
      // Navigation built from a page name is a string the link audit cannot see:
      // it checks every literal path against the router, and createPageUrl hides
      // its destination inside a helper call. A renamed route then 404s silently.
      fail(`${path.relative(APP, file)} uses createPageUrl — navigation must be <Link to="/route">, which the link audit can verify`);
    }
  }
  if (!requireCalls && !moduleExports && !jsxInJs && !wrongCn) {
    pass(`${srcFiles.length} files: no require, no module.exports, no JSX in .js, cn from @/lib/utils`);
  }
  if (createPageUrl === 0) pass('no createPageUrl — navigation uses <Link>');
}

// ------------------------------------- 7. entity reads treat a page as a page --

section('7. Entity reads with options are read as a page (.items)');
{
  const offenders = [];
  for (const file of srcFiles) {
    const { ast } = parse(file);
    if (!ast) continue;
    const visit = (node, parent) => {
      if (!node || typeof node !== 'object') return;
      // base44.entities.X.filter(...) or .list(...) immediately followed by .map/.length/.filter/.forEach
      if (
        node.type === 'CallExpression' &&
        node.callee.type === 'MemberExpression' &&
        ['filter', 'list'].includes(node.callee.property.name) &&
        node.callee.object.type === 'MemberExpression' &&
        node.callee.object.object.type === 'MemberExpression' &&
        node.callee.object.object.object &&
        node.callee.object.object.object.name === 'base44' &&
        node.arguments.length >= 2
      ) {
        if (parent && parent.type === 'MemberExpression' && ['map', 'length', 'forEach', 'filter', 'reduce'].includes(parent.property.name)) {
          offenders.push(path.relative(APP, file));
        }
      }
      for (const key of Object.keys(node)) {
        if (key === 'loc' || key === 'start' || key === 'end') continue;
        const value = node[key];
        if (Array.isArray(value)) value.forEach((v) => visit(v, node));
        else if (value && typeof value === 'object' && value.type) visit(value, node);
      }
    };
    visit(ast.program, null);
  }
  const unique = [...new Set(offenders)];
  check(
    unique.length === 0,
    'no paged entity read is mapped, counted or filtered without .items',
  );
  unique.slice(0, 10).forEach((f) => fail(`${f} treats a page as an array`));
}

// ------------------------------------------------------------- 8. entities --

section('8. Every entity schema is valid and carries its access rules');
{
  const dir = path.join(BASE, 'entities');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.jsonc'));
  let bad = 0;

  const stripJsonc = (text) =>
    text
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('\n')
      .filter((line) => !/^\s*\/\//.test(line))
      .join('\n');

  for (const name of files) {
    const file = path.join(dir, name);
    let schema;
    try {
      schema = JSON.parse(stripJsonc(fs.readFileSync(file, 'utf8')));
    } catch (e) {
      bad++;
      fail(`${name} — not valid JSON: ${e.message.slice(0, 80)}`);
      continue;
    }
    if (!schema.properties || Object.keys(schema.properties).length === 0) {
      bad++;
      fail(`${name} declares no fields`);
      continue;
    }
    const rls = schema.rls || {};
    // User is the platform's built-in entity: its access rules are managed by
    // the platform, and adding custom ones is never done.
    if (name === 'User.jsonc') {
      pass('User is the built-in entity: access managed by the platform, not by a rule here');
      continue;
    }
    const ops = ['read', 'create', 'update', 'delete'];
    const missing = ops.filter((op) => !(op in rls));
    if (missing.length) {
      bad++;
      fail(`${name} has no ${missing.join(', ')} rule — that data is open`);
    }
    for (const [field, def] of Object.entries(schema.properties)) {
      if (def.enum && (!Array.isArray(def.enumColors) || def.enumColors.length !== def.enum.length)) {
        fail(
          `${name}.${field} enum has ${def.enum.length} options but ${(def.enumColors || []).length} colours — the option without one renders uncoloured`,
        );
      }
    }
  }
  if (bad === 0) pass(`${files.length} entities: valid JSON, fields declared, all four access rules present`);
}

// -------------------------------------------------------- 9. backend functions --

const KNOWN_SECRETS = new Set([
  'GOOGLE_API_KEY', 'GRANDRANKER_SECRET_2', 'HOLO_SIGNING_SECRET', 'HOLO_WEBHOOK_SECRET',
  'GRANDRANKER_SECRET', 'GOOGLE_PLAY_SERVICE_ACCOUNT', 'google-play-billing', 'APPLE_TEAM_ID',
  'APPLE_ASC_KEY', 'APPLE_ASC_KEY_ID', 'GOOGLE_PLAY_SERVICE_ACCOUNT_JSON', 'APPLE_P8_KEY_VALID',
  'SUPPORT_INBOUND_KEY', 'ROUNDTRIP_PROBE', 'APPLE_P8_KEY', 'APPLE_BUNDLE_ID', 'APPLE_PRIVATE_KEY',
  'APPLE_KEY_ID', 'APPLE_ISSUER_ID', 'PAYPAL_WEBHOOK_ID', 'PAYPAL_CLIENT_SECRET', 'PAYPAL_CLIENT_ID',
  'STRIPE_WEBHOOK_SECRET', 'STRIPE_TEST_PUBLISHABLE_KEY', 'STRIPE_TEST_SECRET_KEY', 'STRIPE_SECRET_KEY',
  'STRIPE_PUBLISHABLE_KEY',
]);

section('9. Every backend function is well formed');
{
  const dir = path.join(BASE, 'functions');
  const names = fs.readdirSync(dir).filter((n) => fs.statSync(path.join(dir, n)).isDirectory());
  let bad = 0;
  const empty = [];
  const unknownEnv = new Set();

  for (const name of names) {
    const entry = path.join(dir, name, 'entry.ts');
    if (!fs.existsSync(entry)) {
      // An empty directory is leftover scaffolding, not a broken function.
      if (fs.readdirSync(path.join(dir, name)).length === 0) {
        empty.push(name);
        continue;
      }
      bad++;
      fail(`${name} has files but no entry.ts`);
      continue;
    }
    const { ast, code, error } = parse(entry);
    if (error) {
      bad++;
      fail(`${name}/entry.ts does not parse — ${error.split('\n')[0]}`);
      continue;
    }
    // The platform's contract: a default-exported handler, not a Deno.serve call.
    if (!/export\s+default\s+(async\s+)?function/.test(code)) {
      bad++;
      fail(`${name}/entry.ts has no default-exported handler`);
    }
    for (const imp of importsOf(ast)) {
      if (imp.source.startsWith('npm:') || imp.source.startsWith('jsr:') || imp.source.startsWith('node:')) continue;
      if (isBare(imp.source)) continue;
      const resolved = resolveLocal(entry, imp.source);
      if (resolved === false) {
        bad++;
        fail(`${name}/entry.ts imports ${imp.source} — no such file`);
      }
    }
    for (const m of code.matchAll(/Deno\.env\.get\(\s*["']([A-Za-z0-9_]+)["']\s*\)/g)) {
      const key = m[1];
      if (key.startsWith('BASE44_') || KNOWN_SECRETS.has(key)) continue;
      unknownEnv.add(`${name} → ${key}`);
    }
  }
  if (bad === 0) {
    pass(
      `${names.length - empty.length} functions: entry.ts present, parses, default handler exported, imports resolve`,
    );
  }
  if (empty.length) warn(`${empty.length} empty directories left in base44/functions: ${empty.join(', ')}`);
  // A function reading a secret that was never configured does not throw: it
  // gets undefined and fails later, at runtime, on a real request — the feature
  // simply stops working with nothing in the build to say why.
  if (unknownEnv.size) for (const u of [...unknownEnv].slice(0, 15)) fail(`reads an env var that is not in the secret list, so it is undefined at runtime: ${u}`);
  else pass('every secret a function reads is configured');
}

// --------------------------------------------------------- 10. shared modules --

section('10. Every shared module is parseable and imported correctly');
{
  const dir = path.join(BASE, 'shared');
  const files = walk(dir).filter((f) => /\.(ts|js|mjs)$/.test(f));
  let bad = 0;
  for (const file of files) {
    const { ast, error } = parse(file);
    if (error) {
      bad++;
      fail(`${path.relative(APP, file)} — ${error.split('\n')[0]}`);
      continue;
    }
    for (const imp of importsOf(ast)) {
      if (imp.source.startsWith('npm:') || imp.source.startsWith('node:')) continue;
      const resolved = resolveLocal(file, imp.source);
      if (resolved === false) {
        bad++;
        fail(`${path.relative(APP, file)} imports ${imp.source} — no such file`);
      }
    }
  }
  if (bad === 0) pass(`${files.length} shared modules parse and their imports resolve`);
}

// -------------------------------------------------------------- 11. workflows --

section('11. Every workflow definition is valid');
{
  const dir = path.join(BASE, 'workflows');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.jsonc')) : [];
  const stripJsonc = (text) =>
    text
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('\n')
      .filter((line) => !/^\s*\/\//.test(line))
      .join('\n');
  let bad = 0;
  for (const name of files) {
    try {
      const def = JSON.parse(stripJsonc(fs.readFileSync(path.join(dir, name), 'utf8')));
      if (!def || typeof def !== 'object' || Object.keys(def).length === 0) {
        bad++;
        fail(`${name} is empty`);
      }
    } catch (e) {
      bad++;
      fail(`${name} — not valid JSON: ${e.message.slice(0, 80)}`);
    }
  }
  if (bad === 0) pass(`${files.length} workflows parse`);
}

// ------------------------------------------------------------ 12. reachability --

section('12. Every page is reachable from the router');
{
  const appFile = path.join(SRC, 'App.jsx');
  const code = fs.readFileSync(appFile, 'utf8');
  const pages = fs
    .readdirSync(path.join(SRC, 'pages'))
    .filter((f) => f.endsWith('.jsx'))
    .map((f) => f.replace(/\.jsx$/, ''));
  const unreachable = pages.filter((p) => !new RegExp(`['"]@/pages/${p}['"]`).test(code));
  // A page the router does not import cannot be reached by anyone: whatever it
  // does, it does for nobody. To the person looking for that screen it is a
  // feature that does not exist, so this fails rather than noting it.
  pass(`${pages.length - unreachable.length} of ${pages.length} pages are imported by App.jsx`);
  for (const p of unreachable) fail(`page ${p}.jsx is not imported by App.jsx — nothing can reach it`);

  // Imported is not the same as reachable. Deleting one <Route> line leaves the
  // import in place, the page compiling and every check above still green, while
  // the page has no address at all — a working screen gone from the app with
  // nothing said. Every imported page must be mounted by a route.
  const bound = [
    ...code.matchAll(/import\s+([A-Za-z0-9_]+)\s+from\s+['"]@\/pages\/([A-Za-z0-9_]+)['"]/g),
    ...code.matchAll(/const\s+([A-Za-z0-9_]+)\s*=\s*lazyWithRetry\(\s*\(\)\s*=>\s*import\(\s*['"]@\/pages\/([A-Za-z0-9_]+)['"]/g),
  ].map((m) => ({ component: m[1], page: m[2] }));
  const unmounted = bound.filter(({ component }) => !new RegExp(`<${component}[\\s/>]`).test(code));
  if (unmounted.length === 0) {
    pass(`${bound.length} imported pages are each mounted by a route`);
  } else {
    for (const { component, page } of unmounted) {
      fail(`page ${page}.jsx is imported as ${component} but no <Route> mounts it`);
    }
  }
}

// ---------------------------------------------------------- 13. translations --

section('13. Every language says everything English says');
{
  const load = async (lang) => {
    const mod = await import(pathToFileURL(path.join(SRC, `lib/i18n/${lang}.js`)).href);
    return mod.default || mod;
  };
  const en = await load('en');
  const enKeys = Object.keys(en);
  // The one thing a translation file cannot be checked for by parsing is
  // whether it is complete: a key it lacks does not throw, it falls back to
  // English, so an Italian or Spanish member meets an English sentence in the
  // middle of their own language and nothing anywhere reports it. Every key is
  // therefore counted against English here.
  for (const lang of ['it', 'es']) {
    const cat = await load(lang);
    const missing = enKeys.filter((k) => !(k in cat));
    const extra = Object.keys(cat).filter((k) => !(k in en));
    check(
      missing.length === 0,
      `${lang}: ${Object.keys(cat).length} strings, every one of English's ${enKeys.length} keys present` +
        (missing.length ? ` — missing: ${missing.join(', ')}` : '')
    );
    if (extra.length) warn(`${lang} has ${extra.length} key(s) English does not: ${extra.slice(0, 6).join(', ')}`);
  }
}

// ------------------------------------------------------------------- report ---

console.log('');
console.log('WHOLE-APP MECHANICAL AUDIT');
console.log(`node ${process.version}`);
console.log('');

let assertions = 0;
let failures = 0;
let advisories = 0;
for (const r of results) {
  assertions += r.pass.length + r.fail.length;
  failures += r.fail.length;
  advisories += r.warn.length;
  const bad = r.fail.length > 0;
  console.log(`${bad ? 'FAIL' : 'PASS'}  ${r.name}`);
  for (const m of r.pass) console.log(`        · ${m}`);
  for (const m of r.warn) console.log(`        ! ${m}`);
  for (const m of r.fail) console.log(`        ✗ ${m}`);
}

console.log('');
console.log(
  `${results.length} sections, ${assertions} assertions, ${failures} failed, ${advisories} advisory`,
);
if (failures > 0) {
  console.log('');
  console.log('The app does not pass its own audit.');
  process.exit(1);
}
console.log('The whole app passes.');