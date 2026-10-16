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

// --- overview expansion ----------------------------------------------------
// A warm, card-aware sentence appended to every overview to deepen it and
// tie the drawn cards together with Aunty Jenny's signature encouragement.
// Selected deterministically so a given reading always gets the same line.
const EXPANSION = {
  en: [
    "And here's what I want you to hold onto, love: {c1} and {c2} together are telling me you're closer to the light than you feel, and the hard part is already half-done.",
    "Now don't you go worrying that it's too much for you, dear — {c1} with {c2} beside it tells me you've got more help around you than you can see right now, and that help is real.",
    "If I'm honest, sweetheart, what {c1} and {c2} are saying together is that your heart already knows the way — it's just your worry making you doubt it, and worry is not the truth.",
    "Let me tell you what I see in these cards, love: {c1} leaning into {e1} and {c2} leaning into {e2} — that's not a wall in front of you, that's a door, and you've already got the key.",
    "Here's the part that matters most, dear one: wherever {c1} and {c2} are pointing, they're pointing together, and together is always stronger than alone — you are not walking this by yourself.",
    "And one more thing before we go on, sweetheart: {c1} and {c2} together tell me this is a season of becoming, not a season of breaking, and becoming takes the time it takes — so be gentle with yourself in it."
  ],
  it: [
    "E questo è quello che voglio tu tenga a mente, tesoro: {c1} e {c2} insieme mi dicono che sei più vicino alla luce di quanto senti, e la parte difficile è già fatta a metà.",
    "Ora non andare a preoccuparti che sia troppo per te, caro — {c1} con {c2} accanto mi dice che hai più aiuto attorno di quanto riesci a vedere ora, e quell'aiuto è vero.",
    "Se devo essere sincera, tesoro, quello che {c1} e {c2} dicono insieme è che il tuo cuore conosce già la via — è solo la preoccupazione che ti fa dubitare, e la preoccupazione non è la verità.",
    "Lascia che ti dica cosa vedo in queste carte, amore: {c1} che va verso {e1} e {c2} verso {e2} — non è un muro davanti a te, è una porta, e hai già la chiave.",
    "Ecco la parte che conta di più, caro: ovunque {c1} e {c2} stiano indicando, indicano insieme, e insieme è sempre più forte che da soli — non stai camminando questo da solo.",
    "E un'altra cosa prima di andare avanti, tesoro: {c1} e {c2} insieme mi dicono che questa è una stagione di diventare, non di rompersi, e diventare prende il tempo che prende — quindi sii gentile con te."
  ]
};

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

  let base;
  if (!best || bestScore === 0) {
    base = fillTemplate(FALLBACK[l][seed % FALLBACK[l].length], ctx);
  } else {
    const pool = best[l] || best.en;
    base = fillTemplate(pool[seed % pool.length], ctx);
  }

  // Expand the overview with a warm, card-aware closing line.
  const expPool = EXPANSION[l];
  const expSeed = hashStr("exp|" + (question || "") + "|" + cards.map((c) => c.name).join(","));
  const expansion = fillTemplate(expPool[expSeed % expPool.length], ctx);

  return base + " " + expansion;
}