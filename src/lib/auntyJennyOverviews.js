// Aunty Jenny's overview catalogue selector — a warm, loving-grandma,
// card-aware library of overview responses for the Tarot feature (Marseille
// deck). Selected by matching whole-word topic triggers in the user's
// question, then weaving in the drawn cards' names and essences. No LLM call;
// fully local and deterministic.
//
// Voice: compassionate, uplifting, warm-hearted. Calls the seeker "dear
// one," "love," "sweetheart"; references tea, comfort, and unconditional
// belief in them. Never harsh, never shaming, never claiming certainty.
// Health/children topics avoid medical conclusions and gently encourage
// professional care.
//
// The topic groups live in four focused files for maintainability:
//   groupsA — relationships, family, money, work, school, moving
//   groupsB — travel, conflict, emotions, healing, dreams, soulmate, spiritual
//   groupsC — light/dark, addiction, motivation, self-worth, change, grief,
//             trust, boundaries, connection, communication, timing, life,
//             decisions, self
//   groupsD — the five dedicated deeper groups (family matters, children,
//             university studies, friends dynamics, financial issues) + fallback
//
// The dedicated groups (D) are placed FIRST in the combined array so they win
// ties over the broader family / school / friendship / money groups when the
// question is specifically about those deeper angles.

import { GROUPS_A } from "@/lib/auntyJenny/groupsA";
import { GROUPS_B } from "@/lib/auntyJenny/groupsB";
import { GROUPS_C } from "@/lib/auntyJenny/groupsC";
import { GROUPS_D, FALLBACK } from "@/lib/auntyJenny/groupsD";

const GROUPS = [...GROUPS_D, ...GROUPS_A, ...GROUPS_B, ...GROUPS_C];

// --- helpers ---------------------------------------------------------------

function normalize(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-zà-öò-ù0-9\s'-]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesWholeWord(normalized, trigger) {
  const t = trigger.trim().toLowerCase();
  if (!t) return false;
  const re = new RegExp("(?<![a-z0-9])" + escapeRegex(t) + "(?![a-z0-9])", "i");
  return re.test(normalized);
}

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function buildCtx(cards, lang) {
  const names = cards.map((c) => c.name || "this card");
  const essences = cards.map((c) => c.essence || "the heart of the matter");
  const pad = (arr) => {
    while (arr.length < 3) arr.push(arr[arr.length - 1] || "this card");
    return arr;
  };
  const n = pad([...names]);
  const e = pad([...essences]);
  return { c1: n[0], c2: n[1], c3: n[2], e1: e[0], e2: e[1], e3: e[2] };
}

function fillTemplate(tpl, ctx) {
  return tpl
    .replace(/{c1}/g, ctx.c1)
    .replace(/{c2}/g, ctx.c2)
    .replace(/{c3}/g, ctx.c3)
    .replace(/{e1}/g, ctx.e1)
    .replace(/{e2}/g, ctx.e2)
    .replace(/{e3}/g, ctx.e3);
}

// --- selection -------------------------------------------------------------

export function selectAuntyJennyOverview(question, cards, lang) {
  const l = lang === "it" ? "it" : "en";
  const q = normalize(question);

  let best = null;
  let bestScore = 0;
  for (const group of GROUPS) {
    let score = 0;
    for (const trig of group.triggers) {
      if (matchesWholeWord(q, trig)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      best = group;
    }
  }

  const ctx = buildCtx(cards, l);
  const seed = hashStr((question || "") + "|" + cards.map((c) => c.name).join(","));

  if (!best || bestScore === 0) {
    const pool = FALLBACK[l];
    return fillTemplate(pool[seed % pool.length], ctx);
  }

  const pool = best[l] || best.en;
  return fillTemplate(pool[seed % pool.length], ctx);
}