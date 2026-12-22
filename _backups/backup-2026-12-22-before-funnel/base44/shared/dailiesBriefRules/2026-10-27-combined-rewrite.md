# Dailies Brief Rules — single combined rewrite — 27/10 (later)

**Flag:** 27/10, second save the same day — **Date:** 2026-10-27
**Status:** snapshot only. This file records how the Dailies brief is written and checked as of this save. Nothing in the app reads it, so editing it changes no behaviour.
**Reader vintage at this date:** `v32` (unchanged — the rules did not change, only the way a draft is repaired, so briefs already filed today stand).
**Files snapshotted:** `base44/functions/dailies/entry.ts`, `base44/functions/dailies/prompt.ts`
**Supersedes:** the checks table in `2026-10-27.md` (section 5). Everything else in that file still stands.

---

## 1. What changed

The corrections used to be sent one at a time, each pass waiting for the one before it to land: up to ten further AI calls for a single morning's brief, minutes of waiting for the member, and a fresh chance with every pass of trading one problem for another.

Now the finished brief is read back **once**, against every rule at the same moment, and one request carries all the corrections it needs. A second pass runs only when the first left something on the page.

Nothing about the rules changed: the same list of forbidden vocabulary, registers, stock lines, heart-state sentences, closing maxims and echoes is enforced, in the member's own language.

## 2. How a repair works now

1. The brief is cast once from the day's notes.
2. It is read back for **all** checks at once — wrong language, forbidden vocabulary, clinical register, stock phrasing, a sentence reporting on the heart, a closing maxim, echoes of another reading, and length.
3. A draft with nothing left to correct is filed and the work stops.
4. Otherwise the applicable corrections are joined into **one** instruction, and the brief is cast again. Two passes at most.
5. A rewrite is **kept only when it genuinely improves**: it must carry strictly fewer rule-breaks than the draft it replaces (or the same number when the draft it replaces was in the wrong language), repeat no more of another reading than that draft did, and run no longer. A rewrite that came back worse is dropped and the draft already in hand stands.

The language leads the instruction, because every other check is read in the member's own language.

## 3. The length correction, in its two forms

Length is the one correction that is not interchangeable, and mixing the two forms was what let an unrepaired draft through:

- **Length alone is wrong → the draft is handed back to be cut** (`LENGTH_CUT`). This is the form that lands: a writer shown a finished draft and told to take the padding out cuts real words, where a writer asked to compose a shorter brief reproduces the long one.
- **Length wrong alongside other corrections → the length is asked for in the same voice as the rest** (`LENGTH_RETRY`): a rewrite at the right length. The cut form is never mixed in, because it would contradict the other instructions — telling the writer to cut the sentences it has just been told to write again.

## 4. The checks (unchanged)

Per language, and only the member's own language is ever checked against a brief:

- **Forbidden vocabulary** — astrology and mood-industry words (`energ*`, `vibes`, `vibrations`, `aura`, `universe`, `cosmos`/`cosmic`, `celestial`, `planet*`, `star*`, `zodiac*`, `horoscope*`, `astrolog*`, `transit*`, `retrograde`, `natal`, and equivalents). Exempt: the plain "sign"/"signo"/"segno" and Italian "natale".
- **Clinical / corporate register** — performance-review, coaching and therapy language (`capacity`, `communicat*`, `validat*`, `optimi*`/`optimal`, `leverage`, `mindset`, `align*`, `bandwidth`, `priorit*`, `self-care`, `resilien*`, `empower*`, `authentic*`, `journey`, `abundance`, `manifest*`, `navigate`, `unpack`, `lean into`, `hold space`, `tune in`, `show up for yourself`, and equivalents).
- **Stock phrasing** — the app's house style, caught as an exact phrase and on its stems.
- **Heart-state sentences** — caught by shape: anything reporting how their heart is, rather than showing it in the room.
- **Closing maxim** — read only in the last sentence.
- **Echoes** — six or more consecutive words shared with another brief filed for the same morning, or with one this member already received.
- **Length** — about 220 words, never more than 240 in the brief's own promise; the ceiling enforced in code is `MAX_WORDS = 245`.

Register, tone, structure, the notes handed to the writer, the filing key and the access gates are all as recorded in `2026-10-27.md`.

## 5. What a brief costs now

**One to three AI calls per brief**, the same AI call the function already used:

- one call for the brief itself;
- plus one more when a single rewrite repairs everything, which is the usual case;
- plus one more only when something is still left on the page.

A brief already filed for that member, that day, that language and that chart costs **nothing** — it is returned from the file without any AI call at all.

## 6. Verified on the day of this save

| Chart | Language | Calls | Rewrites kept | Words | Rule-breaks left |
|-------|----------|-------|---------------|-------|------------------|
| Rome, 05/05/1980 08:27 | Italian | 3 | 1 | 201 | 1 (a stock line) |
| Madrid, 14/03/1992 19:05 | Spanish | 2 | 1 | 173 | 0 |

In both runs the single combined instruction repaired the draft: the Italian one lost a forbidden word, a stock line, three echoes and 57 words in one pass; the Spanish one lost a clinical word and 76 words in one pass and came back clean. The second pass in the Italian run could not improve on the draft and was correctly dropped rather than accepted.