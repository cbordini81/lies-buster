#!/usr/bin/env node
// Two classes of fault that no other suite in this repository looks for, and
// both of them are visible to a customer the moment they happen:
//
//   1. a t("…") key that the dictionary does not define — the screen renders the
//      key itself, so a button reads "analyze.analyzeBtn";
//   2. a link or navigate() to a path the router has no route for — a tap that
//      lands on the not-found page, or on a blank screen.
//
// Neither is a syntax error, so the build is happy. Neither is covered by the
// language-parity check, which compares the dictionaries with each other and
// never with the code that reads them.
//
//   node scripts/audit-copy-and-links.mjs

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const APP = join(HERE, '..');
const SRC = join(APP, 'src');

const SKIP_DIRS = new Set(['node_modules', '.git', 'build', 'dist', 'native']);

function walk(dir, out = []) {
  for (const name of readdirSync(dir).sort()) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const files = walk(SRC).filter((f) => ['.js', '.jsx'].includes(extname(f)));
const rel = (p) => p.slice(APP.length + 1);

let failed = 0;
const problems = [];

function report(kind, where, detail) {
  failed += 1;
  problems.push(`${kind}  ${where}  ${detail}`);
}

// ───────────────────────────────────────── 1. every t("key") is defined ───────

const en = readFileSync(join(SRC, 'lib/i18n/en.js'), 'utf8');
// Any indentation, including none. Two keys in the dictionary sit at column 0,
// and a parser that demanded whitespace before them counted 521 of 523 — a
// check that silently ignores part of the thing it is checking against.
const defined = new Set([...en.matchAll(/^\s*"([^"]+)":/gm)].map((m) => m[1]));

const used = new Map(); // key → first file that asked for it
for (const file of files) {
  if (file.includes(`lib${process.platform === 'win32' ? '\\' : '/'}i18n`)) continue;
  const source = readFileSync(file, 'utf8');
  for (const [, key] of source.matchAll(/\bt\(\s*["']([^"']+)["']/g)) {
    if (!used.has(key)) used.set(key, rel(file));
  }
}

const missing = [...used].filter(([key]) => !defined.has(key));

// ───────────────────────────────────── 2. every internal link has a route ─────

const app = readFileSync(join(SRC, 'App.jsx'), 'utf8');
const routes = [...app.matchAll(/path="([^"]+)"/g)].map((m) => m[1]);

// A route with a parameter or a wildcard answers everything under its prefix.
//
// The catch-all is not one of them. path="*" is the not-found screen at the
// bottom of the router, and its prefix is the empty string — which every path
// starts with. Taken as a prefix it made hasRoute() true for every link in the
// app, so this check could not fail for any path at all, on any build, while the
// line below it promised that every link lands on a route. It is excluded here,
// and a prefix of nothing is never allowed back in.
const prefixes = routes
  .filter((r) => r !== '*' && (r.includes(':') || r.includes('*')))
  .map((r) => r.slice(0, r.search(/[:*]/)))
  .filter((prefix) => prefix.length > 1);

function hasRoute(path) {
  // A path built from a value — `/analyze${search}` — is checked as the part
  // that is actually fixed: everything from the first interpolation on is a
  // query string or an id the route already covers with a parameter.
  const clean = path.split('?')[0].split('#')[0].split('${')[0];
  if (clean === '/') return routes.includes('/');
  if (routes.includes(clean)) return true;
  return prefixes.some((prefix) => clean === prefix.slice(0, -1) || clean.startsWith(prefix));
}

const links = [];
for (const file of files) {
  const source = readFileSync(file, 'utf8');
  // Every way this app actually writes an internal destination. The first
  // version of this check read only `<Link to="/x">`, and that is not how most
  // of the app's links are written: a footer's links live in a data array as
  // { to: "/privacy", label: … }, so a path that pointed at no route at all sat
  // inside a list the check never looked at, while the line below it promised
  // that every link lands on a route. Each form is matched here, and a form that
  // is added to the app later must be added here too — the mutation panel fails
  // the build if one of them stops being read.
  const patterns = [
    /\bto=\{?\s*["'](\/[^"']*)["']/g,        // <Link to="/x">, to={'/x'}
    /\bto:\s*["'](\/[^"']*)["']/g,           // { to: "/x", label: … } — a link held in data
    /\bhref=\{?\s*["'](\/[^"']*)["']/g,      // <a href="/x">
    /\bnavigate\(\s*["'`](\/[^"'`]*)["'`]/g, // navigate("/x"), navigate(`/x`)
  ];
  for (const re of patterns) {
    for (const [, path] of source.matchAll(re)) links.push([path, rel(file)]);
  }
}

// A path built from a value — "/blog/" + slug — is checked as its prefix only.
const dangling = links.filter(([path]) => !hasRoute(path));

// ───────────────────────────────────────────────────────────────── report ────

for (const [key, where] of missing) report('MISSING KEY ', where, `t("${key}") is not in en.js`);
for (const [path, where] of dangling) report('NO ROUTE    ', where, `"${path}" matches no route in App.jsx`);

console.log('');
console.log('Copy and links — the dictionary against the code, the links against the router');
console.log('');
console.log(`  ${files.length} source files read`);
console.log(`  ${used.size} t("…") keys used, ${defined.size} defined in en.js`);
console.log(`  ${links.length} internal links and navigations, ${routes.length} routes`);
console.log('');

if (problems.length) {
  for (const line of problems) console.log(`  ✗ ${line}`);
  console.log('');
  console.log(`${failed} problem(s). Each one is on a customer's screen.`);
  process.exit(1);
}

console.log('  Every key the code asks for exists, and every link lands on a route.');