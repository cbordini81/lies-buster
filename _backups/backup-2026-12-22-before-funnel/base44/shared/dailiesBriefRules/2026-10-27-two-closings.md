# Dailies Brief Rules — the two optimistic closings — 27/10 (third save)

**Flag:** 27/10, third save of the day — **Date:** 2026-10-27
**Status:** snapshot only. This file records how the Dailies brief is written and checked as of this save. Nothing in the app reads it, so editing it changes no behaviour.
**Reader vintage at this date:** `v38` (bumped from `v37`: the brief now carries a second closing message, so briefs already filed today stand and the new ones are written under this rule).
**Files snapshotted:** `base44/functions/dailies/entry.ts`, `base44/functions/dailies/prompt.ts`, `base44/shared/dailyTransits.ts`, `base44/functions/verify-astronomy/entry.ts`
**Supersedes:** nothing. Everything in `2026-10-27.md` and `2026-10-27-combined-rewrite.md` still stands; this adds the two closings.

---

## 1. What was wanted

The brief already carried a general positive tone. What was missing was the specific thing: a real, honest note of what today and the weeks ahead are opening for **love**, and a second one for **work and money** — each one only on the days the sky actually carries it, never invented and never inflated.

Both now exist, and both are read from measured aspects only.

## 2. When each closing is read — from real aspects, and from nothing else

An **easy aspect only**: a conjunction, a sextile or a trine. A hard aspect on the same point (a square, an opposition) is the day pressing there, which is the day's **caution**, not its good news; an optimistic closing built out of one would be the reading lying to the member about their own sky. Those rows are listed in the audit as refused, so a refusal is visible rather than silent.

**Love** — measured on the points that carry closeness, and only from the three bodies that carry it:

| Scan | Body | Target |
|------|------|--------|
| Love | Moon, Venus, Mars | natal Venus, Moon, Mars, Descendant |

**Work and money ahead** — measured on what they are worth to the people who pay them, and on the rooms where more is offered:

| Scan | Body | Target |
|------|------|--------|
| Money / career | every tracked body | natal Venus, natal Jupiter, cusp of the second house, cusp of the tenth house |

Orbs: the aspect's own (conjunction 3°, trine/sextile 2.5°/2°), and a cusp — a point on the ecliptic rather than a body — holds the tighter of its own 3° and the aspect's. Tightest contact leads; at most two are kept. The two cusps exist only where a real birth time set the houses: a chart without one is read from Venus and Jupiter alone and makes **no claim about a room it does not have**.

A **slow** body on either point (Saturn, the node) is the season rather than the day: it is handed over as the runway ahead, with no hour, and never as something happening today — the rule the money note and the season note already follow.

## 3. What each one says

- **Love** — the closing paragraph of the brief, which already carries the heart, now also carries the day's good news about it: what is open, the one small thing to do about it, and the hour it peaks where the day gives one. Said forward, as what is open — **never** a promise that somebody will come, call, write, return or stay, never a claim about what another person feels, and never a sentence about how their heart is doing. The warmth is carried as a real moment (the person, the room, the hour), never as an announcement that warmth is available or that they are capable of it.
- **Work and money ahead** — **two short sentences of their own, set off as the last paragraph on the page**, after the closing on the heart. It opens on what is coming rather than on what is already on their desk today: this is the one place in the brief that looks past the day. Ordinary work and ordinary earning only — the enquiry, the quote, the rate, the paid thing, the room the work is done in — and never a sum, a figure, a raise, a windfall, a guaranteed yes, a financial decision to take (no investment, credit, borrowing, lending or product), and never a general line about effort, stability, patience or the future paying off.
- **On the days the sky opens nothing of the kind**, both rules turn negative and explicit: the brief says nothing at all about the work or the money to come, nothing about things looking up, brighter weeks, the road opening, their standing or their career going well, and nothing about love that the day has not given it. Silence is the honest answer, and it is stated as a rule so it is not left to the writer's instinct.

Both notes reach the writer as **private shorthand** (the field, the soft reading, the target the aspect is measured against, the everyday shape of the moment, the hour). None of it is wording for the page.

## 4. The check on the second closing message

`careerCloseMissing(text, lang)` reads the finished brief back, exactly the way the money sentence is read back — a message the member was owed and never received is invisible to everyone but them:

- the **last paragraph** must carry a word for what they are paid (`MONEY_NOUNS`) or for the work itself (`CAREER_WORDS`), per language; and
- that paragraph must be a **short one** (≤ 70 words), because a last paragraph running as long as the paragraphs of the day is the message fused into the closing on the heart rather than set apart after it.

A missing message is a **hard fault**, alongside the forbidden vocabulary, a heart-state sentence and the missing money note: it is never traded away by a rewrite in the combined pass, and the `CAREER_CLOSE_RETRY` correction rides in the same single request as every other correction.

The love closing has no separate code check: it lives inside the closing paragraph, which is already governed by the heart-state, stock-line, maxim, register and echo checks. Its presence is logged (`loveOutlook`), and the rule asks for it by name.

## 5. Where the extra room came from

The brief's ceiling does not move: about 220 words, never more than 240, enforced at `MAX_WORDS = 245`. The two extra sentences fit inside the same budget, and the length corrections now ask for **at most nine sentences** instead of exactly eight, so a day that carries the second closing is not asked to choose between it and the length.

## 6. The live audit

`verify-astronomy` gained a temporary `outlook` mode (`{ mode: 'outlook', persons: [...] }`). It recomputes every tracked body's own longitude from the ephemeris and measures the separation to each closing's targets with a plain difference, lists every row whether it qualified or not, and sets the independent scan against what the engine's own outlooks reported — including the hard aspects that were correctly refused, and a chart without a birth time coming back with no cusp rows at all.

Run on four charts (three with a birth time, one without), both scans agreed on **all four**: engine contacts and independent contacts identical, love and career both.

## 7. Verified on the day of this save

| Chart | Language | Love closing | Career closing | Words | Rule-breaks left |
|-------|----------|--------------|----------------|-------|------------------|
| Bologna, 05/07/1967 02:22 | English | Venus sextile natal Venus 1.82° | Mars sextile 2nd cusp 0.26° | 245 | 2 (one stock line, one maxim) |
| Rome, 05/05/1980 08:27 | Italian | Venus sextile natal Mars 1.63° | NorthNode trine natal Venus 0.14° | 210 | 0 |
| Madrid, 18/03/1992 19:05 | Spanish | none — sky opens nothing | NorthNode trine natal TenthCusp 1.73° | 204 | 0 |
| Brisbane, 02/11/1990 (no time) | English | none | none | 240 | 2 |

The Brisbane chart is the important one: no birth time, so no cusp rows and no invented opening — the brief said nothing about the money ahead, which is what the negative rule is for. In the three charts where the sky carried it, the second message reached the page as the last paragraph and the audit agreed on the aspects behind it.