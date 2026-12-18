#!/usr/bin/env node
// Does the iOS build promise anything iOS cannot do?
//
// The shell loads the same web bundle the website does, so every string in
// src/ can reach an iPhone. Anything that describes an Android-only affordance
// and is not behind an Android check is a broken promise shipped to the App
// Store. This reads the real files and says where, in the order they appear.
//
//   node scripts/audit-ios-promises.mjs
//
// Exit 1 when it finds one. Exit 0 only when every hit is behind a gate.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const SRC = join(ROOT, "src");
const SHELL = join(ROOT, "native/ios/App.swift");

// Affordances that exist only on Android. `bust this` is the label of the
// accessibility chip that floats over another app's selection — iOS has no
// equivalent, so any copy offering it to an iPhone is a promise we cannot keep.
// It is legitimate in exactly two places, both of them ours: the keyboard's own
// button (a string inside native/ios/Keyboard, never in this tree) and the name
// of the Shortcut behind the Action Button. In the web bundle it means the chip.
// A rule carries its own exclusion, so a CSS class named `candy-chip` and a
// lucide `Globe` icon are not reported as broken promises. An audit that cries
// wolf is worse than none: the one real fault hides in the noise.
const ANDROID_ONLY = [
  { id: "chip", re: /(?<!-)\bchip\b/i, skip: /className|^\s*\.|candy-chip/, what: "the accessibility pill over another app" },
  { id: "bust-this", re: /\bbust this\b/i, what: "the Android chip's label" },
  { id: "accessibility", re: /accessibility\s+(service|switch|setting|permission)/i, what: "the Android accessibility switch" },
  { id: "select-then-bust", re: /(select|highlight)[^.\n]{0,60}\bbust\b/i, what: "a selection-menu entry" },
  { id: "longpress-bust", re: /long[-\s]?press[^.\n]{0,80}\bbust\b/i, what: "a long-press entry in another app" },
  { id: "over-any-message", re: /over (any|a) message/i, what: "an overlay on another app's screen" },
];

// Affordances that exist only on iOS. A claim of these inside an Android-gated
// block is the mirror-image fault.
const IOS_ONLY = [
  { id: "action-button", re: /action button/i, skip: /^\s*\{\s*\/\*/, what: "the iPhone side button" },
  { id: "back-tap", re: /back tap/i, what: "iOS Back Tap" },
  { id: "globe", re: /\bglobe\b/i, skip: /import |<Globe|Globe [A-Z]?className/, what: "the iOS keyboard switch" },
  { id: "full-access", re: /full access/i, skip: /community|board/i, what: "the iOS keyboard permission" },
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) walk(path, out);
    else if (/\.(jsx?|tsx?)$/.test(name)) out.push(path);
  }
  return out;
}

// Which platform the line sits under. Walks back for the nearest branch
// condition and reports what it was. Not a parser: a heuristic, and labelled as
// one, because a false "guarded" would hide exactly the fault this looks for.
const GUARDS = [
  { id: "android", re: /\bandroid\b/i },
  { id: "ios", re: /\b(iPhone|ios)\b/i },
  { id: "not-android", re: /!\s*android|!\s*isAndroid/i },
  { id: "native", re: /isNativeMobileApp|isNativeApp/ },
];

function guardFor(lines, index) {
  for (let i = index; i >= Math.max(0, index - 120); i -= 1) {
    const line = lines[i];
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) continue;
    for (const g of GUARDS) {
      if (g.re.test(line)) return { id: g.id, line: i + 1, text: line.trim().slice(0, 90) };
    }
  }
  return null;
}

const files = walk(SRC);
const findings = [];

for (const file of files) {
  const text = readFileSync(file, "utf8");
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
    for (const rule of ANDROID_ONLY) {
      if (rule.skip && rule.skip.test(line)) continue;
      if (!rule.re.test(line)) continue;
      const guard = guardFor(lines, i);
      // A promise is safe only when the branch it sits in is Android-only.
      const safe = guard && (guard.id === "android");
      findings.push({
        kind: "android-only",
        rule: rule.id,
        what: rule.what,
        file: relative(ROOT, file),
        line: i + 1,
        guard,
        safe,
        text: line.trim().slice(0, 140),
      });
    }
    for (const rule of IOS_ONLY) {
      if (rule.skip && rule.skip.test(line)) continue;
      if (!rule.re.test(line)) continue;
      const guard = guardFor(lines, i);
      const safe = !guard || guard.id !== "android";
      findings.push({
        kind: "ios-only",
        rule: rule.id,
        what: rule.what,
        file: relative(ROOT, file),
        line: i + 1,
        guard,
        safe,
        text: line.trim().slice(0, 140),
      });
    }
  });
}

// ---- the other direction: does the page call a bridge the shell never sets? ----
const shellSrc = readFileSync(SHELL, "utf8");
const provided = new Set([...shellSrc.matchAll(/window\.(LiesBuster[A-Za-z]+)\s*=/g)].map((m) => m[1]));
const called = new Map();
for (const file of files) {
  const text = readFileSync(file, "utf8");
  text.split("\n").forEach((line, i) => {
    for (const m of line.matchAll(/window\.(LiesBuster[A-Za-z]+)/g)) {
      const name = m[1];
      if (!called.has(name)) called.set(name, []);
      called.get(name).push(`${relative(ROOT, file)}:${i + 1}`);
    }
  });
}

const broken = findings.filter((f) => !f.safe);

console.log("Lies Buster — iOS promise audit");
console.log(`${files.length} files under src/, ${findings.length} platform-specific lines\n`);

for (const kind of ["android-only", "ios-only"]) {
  const rows = findings.filter((f) => f.kind === kind);
  const bad = rows.filter((f) => !f.safe);
  console.log(`${kind === "android-only" ? "Android-only affordances" : "iOS-only affordances"}: ${rows.length} found, ${bad.length} unguarded`);
  for (const f of rows) {
    const where = `${f.file}:${f.line}`;
    const gate = f.guard ? `${f.guard.id} @${f.guard.line}` : "NO GATE";
    console.log(`  ${f.safe ? "ok  " : "FAIL"}  ${where.padEnd(46)} [${f.rule}] ${gate}`);
    console.log(`        ${f.text}`);
  }
  console.log("");
}

// One bridge is the Android shell's own, and its absence on an iPhone is the
// point rather than a fault: the chip it reports cannot exist on iOS. It is
// listed here by name, and the Android activity is read to prove the methods it
// answers really are there — so the exception is checked, not excused.
const ANDROID_SHELL = join(ROOT, "native/android/app/src/main/java/com/liesbuster/app/MainActivity.kt");
const ANDROID_BRIDGES = new Set(["LiesBusterNative"]);
const androidShell = readFileSync(ANDROID_SHELL, "utf8");

console.log(`Bridges: the iOS shell provides ${[...provided].join(", ") || "none"}`);
for (const [name, sites] of [...called].sort()) {
  if (ANDROID_BRIDGES.has(name)) {
    // The methods the page actually asks for must be declared on the Android
    // side, or the exception would be hiding a real dead call.
    const asked = [...new Set(sites.map((s) => {
      const [rel, at] = s.split(":");
      const line = readFileSync(join(ROOT, rel), "utf8").split("\n")[Number(at) - 1] || "";
      return (line.match(/\.(\w+)\?\.?\(/) || [])[1];
    }).filter(Boolean))];
    const missing = asked.filter((m) => !new RegExp(`fun ${m}\\(`).test(androidShell));
    console.log(`  ${missing.length ? "FAIL" : "ok  "}  ${name.padEnd(24)} called at ${sites.length} site(s) — the Android shell's own${missing.length ? `, MISSING ${missing.join(", ")}` : ` (${asked.join(", ") || "no method"} declared there)`}`);
    continue;
  }
  const ok = provided.has(name);
  console.log(`  ${ok ? "ok  " : "FAIL"}  ${name.padEnd(24)} called at ${sites.length} site(s)${ok ? "" : " — NOT PROVIDED BY THE SHELL"}`);
}
console.log("");

if (broken.length) {
  console.log(`${broken.length} line(s) promise something the other platform cannot do.`);
  process.exit(1);
}
console.log("Every platform-specific claim sits behind a gate for the platform it describes.");