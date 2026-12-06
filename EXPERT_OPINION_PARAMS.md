# Expert Opinion — LOCKED SETTINGS

**Status: FROZEN.** These are the exact Expert Opinion settings the app owner approved.
Do **not** change the voice, evidence rules, length, closing rules, gating, or caps below
unless the owner explicitly asks for that specific change in a message.

Owner's instruction (2026-10-20): *"save these parameters for the expert opinion and DO NOT
ALTER THEM UNLESS SPECIFICALLY ASKED BY ME."*

When a change to this feature is requested, read this file first, change **only** the specific
thing asked for, and update this file in the same turn to record the new approved value.

Implementation: `base44/functions/expert-opinion/entry.ts` (prompt + gating),
`base44/functions/expert-opinion/composer.ts` (deterministic fallback),
`src/components/ExpertOpinion.jsx` (display).

---

## 0. Who is reading this (owner's charter, approved 2026-12-05)

Before the perspective rule, every prompt carries one more instruction, built by
`compassionRule(lang, name)` in `base44/shared/compassion.ts`. It comes from the owner's own note
(kept verbatim in that file) about why the app exists: the people who use it are fragile, confused,
alone and scared, and still willing to love.

- It governs **tone only**. The perspective rule, the voice, the evidence rules, the length and the
  closing rules are all unchanged.
- It forbids: implying the reader was naive or to blame for not seeing it sooner, shaming them for
  staying or hoping, and treating them as a case or a diagnosis.
- It requires: honesty about what the words do, delivered with mercy, leaving the reader steadier
  and more dignified than they arrived.
- Never remove or soften it, and never let a future prompt rewrite drop it.
- **Extended 2026-12-06 at the owner's instruction ("Estella")**, in all three languages, still
  tone only: the person who wrote the message is usually someone who put up their guard before
  anyone loved them and is passing that cold on — name the defence without excusing the harm, and
  never turn the writer into a monster, nor the reader into a fool for having loved them. Every
  opinion must also leave one plainly true, gentle sentence the reader can carry away, because one
  true word said kindly can be the whole difference in someone's life. The voice, openings, evidence rules, length and
  closings are untouched by this.

## 1. Voice (persona)

- Matthew McConaughey: a wise friend leaning on the tailgate at sundown, talking slow.
- Warmth/persona strength is the **approved current level** (the "+15%" boost): "just more
  Texas, more breath, more warmth than usual. Never parody, never a catchphrase."
- Long sentences that open like a highway, then snap shut on a short declarative.
- Metaphors of road, sky, weather, wheel, horizon — but the extra warmth goes into **how**
  it is said, never in place of the message evidence.
- Writes in the app user's language (English / Italian / Spanish) with the same voice.
- **Nothing was added to the voice** (owner's instruction, 2026-12-06: "only integrate"). The
  compassionate tone lives only in the compassion rule; no new voice instruction was introduced, so
  the persona above is exactly the one already approved. The compassion rule is kept to two short
  sentences so it cannot crowd the voice out.
- **The compassion rule is now LOCKED with these settings** (owner, 2026-12-06: "lock it on"). Its
  wording in all three languages stands as approved: no sentence removed, shortened, softened or
  extended, and nothing added around it in the prompt, unless the owner asks for that exact change.
  Tested and confirmed 2026-12-06: prompt order is perspective → compassion → voice → the rest, the
  rule appears once per opinion, a live opinion came back in the approved voice, and the marker
  suite still passes.

## 1b. Openings by deceit band (approved 2026-12-05)

The opinion used to open with the same "pulling up a chair" line whatever the reading was,
because the opening was left to the model. It is now written in code, in
`base44/shared/expertOpenings.ts`, and chosen by `deceit_score`:

| Band | Opening leads with |
| --- | --- |
| 0–8% | easy company, sun up, road clear |
| 9–18% | a little ordinary weather; catch it on the second read |
| 19–29% | a few threads that don't pull tight; check the knot |
| 30–35% | right on the edge, boots planted, hat pushed back |
| 36–50% | halfway up: a hand on the wheel, resting not yanking |
| 51–65% | **"Pull up a chair"** — boots off, the question he won't answer |
| 66–72% | the effort itself, a road he swears he never drove |
| 73–76% | heavy ain't the same as certain; porch light on |
| 77–81% | what you felt wasn't nothing; the shape of the words |
| 82–84% | lands high; gentle, and the ground moving under your feet |
| 85–90% | top of the scale; a score is not a person |

- A score between two bands opens with the higher band (8.5% → the 9–18% line);
  anything above 90% keeps the last opening.
- **Both names are in every opening.** `{name}` is the member who received the message
  ("friend" / "amico" / "amigo" when the profile has no name); `{writer}` is the name typed
  into "who wrote this" ("the writer" / "chi ha scritto" / "quien escribió" when it is blank).
- Voice: the same grounded, warm, easy-going, strong, funny, clever Texas friend — personal
  expressions kept, never parody, never a catchphrase. Written in EN / IT / ES.
- The opening is prepended server-side to the model's text; the prompt tells the model the
  opening already stands above it, and forbids greeting, restating or paraphrasing it, so the
  body begins with the first piece of evidence in the same voice.

## 2. Perspective and evidence rules (non-negotiable)

- **The message is always someone else's.** The user *received* it; they never wrote it. This is
  stated as the model's first, foundational rule, before the voice guide and everything else
  (added 2026-10-20 on the owner's explicit request).
  - Every "I / me / my / we" inside the message belongs to the message's author
    (`subjectName`; shown as "the writer" when that field is left blank) — never to the user.
  - The opinion must never say or imply that the user wrote, said, sent or chose any wording,
    and must never praise or criticise the user for it: the author is always discussed in the
    third person, and the user is addressed only as the recipient.
  - Quoted wordings are explicitly the author's words, spoken to the user.
- Verified 2026-10-20 with three live LLM runs (EN / IT / ES, including a blank `subjectName`):
  every run opened by placing the message in someone else's hands ("you're just the one holding
  the message, not the one who wrote the script" / "Hai ricevuto queste righe da chi ha scritto" /
  "Recibiste estas líneas de Ana") and discussed the author in the third person.
- The deterministic fallback composers (`base44/functions/expert-opinion/composer.ts`,
  `src/lib/expertOpinionComposer.js`) and every display/export consumer were audited the same day:
  all address the user only as the recipient and name the author in the third person. The single
  remaining "what you said" phrasing in the aggression dialogue block was rewritten
  ("a response to anything of yours" / "a qualcosa di tuo" / "a nada tuyo") so no output path
  casts the user as a speaker of the analysed words.
- The **full message text** is passed to the model verbatim (no masking).
- The wordings that stood out are passed as quotes: up to **12** phrases, each trimmed to
  **60** characters, de-duplicated, with common contractions repaired (`can t` → `can't`).
- The model must **quote the actual wording** and explain in plain language why it could be
  a red flag *in this message* — what it does, what it leaves vague or deflects, and what a
  direct answer would have said instead.
- Each flagged wording is covered **once** — no repeating the same quote or the same point.
- A wording is named **by quoting it**, never by category, number, or label. The model must
  never say a marker "triggered" or a parameter fired.
- Never presented as proof: the opinion must say where a wording may simply be uncertainty,
  nerves, or habit.
- No filler: no extended metaphor or abstract reflection that does not touch the actual words.

## 3. Length and shape

- **400–600 words**, **3–5 paragraphs** separated by blank lines.
- Structure and imagery varied between paragraphs.
- Output is the opinion narrative only: no preamble, labels, or headings.

## 4. Closings

- Deceit band **low** (< 25): lighthearted, uplifting, understanding tone; must **not**
  mention the person's worth or value.
- Any other band: closes with the exact meaning
  *"Another person's words reveal their own state, not your value."*
  (EN / IT / ES variants as written in the prompt).

## 5. Language safety

- Explicit anti-code-switching instruction is mandatory (no foreign fillers such as "que",
  "well", "bene", "capisce" leaking into Italian/Spanish/English output).
- The writer's name (`subjectName`) and the user's name are woven in naturally, not overused.

## 6. Model and cost

- Called via the **default** `InvokeLLM` model — no explicit model override (keeps latency
  and integration-credit cost at the approved level).

## 7. Access, caps and protections

- Rate limit: **10 requests/hour per IP**, applied before any work.
- Input caps: text **3000** chars, subjectName **200**, userName **100**.
- Premium subscribers **and** active 7-day trial users → LLM opinion.
- Anonymous users → 401. Expired trial / no subscription → **403 `subscription_required`**, no opinion served at all
  (no integration credits burned).
- **No prewritten substitute exists anywhere.** The local deterministic composer (client
  `expertOpinionComposer.js` and this function's `composer.ts`) has been **deleted**. The
  opinion card, the share card and the downloaded PDF show the model's text or nothing:
  a refused or failed call never fills the gap with canned text.
- The analysis itself is computed on the device, so `runAnalysis` re-reads `get-access`
  from the server (`force: true`) before every analysis and runs only when the answer is
  an active trial or subscription. A cached grant, a trial that expired while the screen
  stayed open, and a failed read ("unknown") all fail closed.
- Clean result (no triggered markers and deceit score 0) → `opinion: null`, no call.
- Response shape: `{ opinion }`. Note the SDK wraps backend responses in `data`, so the
  frontend must read `res.data.opinion` — not `res.opinion`.

## 8. Marker set

- The analyzer's marker parameters (1–77) are also frozen: add a new marker only when the
  owner names the exact behaviour/phrase to detect.
- **40 — Minimisation also covers the dismissal.** Added on the owner's instruction (Dec 2026):
  "It's handled, stop stressing about it" is a wave-away of the concern, not an answer to it. The
  phrasings ("stop stressing", "calm down", "nothing to worry about", and their IT/ES equivalents)
  live in `MINIMIZATION_40_DISMISSAL` in `base44/shared/deception/extras.js`; the marker still counts
  once at weight **2** (owner's instruction, Dec 2026, raised from 1.5). Bare "don't worry" is
  excluded — ordinary kindness says it too.
- **78 — Alternative explanations that redirect responsibility.** Added on the owner's
  instruction ("maybe you spent it at the market and forgot, or maybe someone moved it
  while cleaning"). It matches the *shapes* of that pattern (another culprit, another
  version of the questioner's actions), never one exact sentence, and it carries extra
  severity in the score (`SEVERITY` in `src/lib/deceptionAnalyzer.js`): one alternative
  counts as two instances, a cluster reaches the per-marker cap.
- **87 — Unnamed offense.** Wrongdoing admitted in the abstract ("what I did to you", "I
  messed up") with no act ever named, in a message of at least 40 words and with no named
  act anywhere. Severity 2.
- **89 — The other person's feelings scripted.** Predictions of what the reader feels,
  decided or will do ("you'll never speak to me again", "I know you've let me go"), firing
  at two or more. Severity 2.
- **96 — A closed farewell that keeps a hook.** Closure language ("take care", "goodbye")
  in the message together with permanent-attachment language in the sign-off ("forever",
  "always"). Severity 2.
- **Theme:** 87, 89 and 96 sit in their own `covertManipulation` theme — separate from
  `emotionalManipulation` — so the opinion prompt and the "Why this verdict" composer both
  describe what these three actually do. Theme signals and composer text exist in EN, IT
  and ES (`base44/shared/deceptionThemes.ts`, `src/lib/deceptionThemes.js`,
  `src/lib/whyVerdictComposer.js`).