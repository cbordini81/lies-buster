# AGENTS.md

## Project Context

This is a Base44 app repository. Treat it as user-owned application code, keep changes focused on the user's request, and preserve existing project conventions.

Start with `README.md` for local setup, environment variables, and publish workflow.

**Read `PLAYBOOK.md` before any build, fix or report in this repo.** It holds the fifty rules this
project was taught the hard way — the build rules, the evidence rules and the honesty rules. Rule 49
is the full definition of SUPERNOVA, and rule 38 says the playbook itself is never the work.

## Why this app exists (founding principle — do not soften)

The owner's note, kept in `base44/shared/compassion.ts` and sent with every expert opinion as a
binding rule (`compassionRule`): the people who use Lies Buster are fragile, confused, alone and
scared, and yet **so willing to love** — that is why she built it. Every screen, every opinion and
every email must be written with mercy: never tell anyone they were foolish to love, never shame
them for staying or hoping, never treat a person as a case. Be honest about what the words do —
that is the mercy — and leave them steadier than you found them. A change that makes the app colder
than this is a wrong change, whatever else it achieves.

Added 6 Dec 2026 at the owner's instruction ("Estella", from *Great Expectations*): the person who
wrote the message is usually someone taught coldness before tenderness, passing it on — name the
defence without excusing the harm, and never make a monster of them or a fool of the reader. And
every opinion leaves one plainly true, gentle sentence to carry away, because one true word said
kindly can be the whole difference in someone's life.

On the power it carries (owner, 6 Dec 2026): *"HUGE power, and with it comes HUGE responsibility. We
only act for the good, healing and consoling of people. We soothe, help, cuddle, we give a kind
compassion when it's needed the most."* So nothing in this app is ever turned against anyone — not
to expose, mock, punish or shame a person, and never as a weapon dressed as a verdict. The McConaughey voice stays exactly as it is; this is integrated
into the tone rule, never in place of the voice.

**Locked 6 Dec 2026 at the owner's instruction ("lock it on").** The compassion rule as it now
stands in `base44/shared/compassion.ts`, in all three languages, is frozen with the Expert Opinion
settings in `EXPERT_OPINION_PARAMS.md`: no sentence removed, shortened, softened or extended, and no
new instruction added around it in the prompt, unless the owner asks for that exact change. The
voice is not part of this change — it is the same persona as before, untouched.

## Base44 References

- CLI overview: https://docs.base44.com/developers/references/cli/get-started/overview.md
- Agent skills: https://docs.base44.com/developers/backend/overview/skills.md

If your agent supports Agent Skills, install or update Base44 skills before Base44-specific work:

```bash
npx skills add base44/skills
```

## Key Files

- `src/`: frontend application source.
- `src/api/base44Client.js`: frontend Base44 SDK client.
- `vite.config.js`: Vite config and Base44 Vite plugin setup.
- `.env.local`: local-only environment values; never commit secrets.

## Locked Features

- **Expert Opinion settings are frozen** — see `EXPERT_OPINION_PARAMS.md`. Do not change the
  persona/voice level, evidence-quoting rules, length, closing rules, model, gating or input
  caps unless the owner explicitly asks for that specific change. If a related change is
  requested, change only what was asked and update `EXPERT_OPINION_PARAMS.md` in the same turn.
- The deception analyzer marker parameters (1–75) are frozen the same way: a new marker is
  added only when the owner names the exact wording/behaviour to detect.
- **Expert-opinion openings are fixed by deceit band** — see `base44/shared/expertOpenings.ts`.
  Eleven openings (en/it/es) at 0–8, 9–18, 19–29, 30–35, 36–50, 51–65, 66–72, 73–76, 77–81,
  82–84, 85–100. The function chooses the band, fills in the member's and the writer's names, and
  writes the opening above the model's text; the model is told not to greet or restate it, and any
  paragraph that repeats it is stripped, so it shows exactly once. Never collapse them back to one
  shared opening, and never hand the opening back to the model.
- **Marker detection rules verified with the owner (Dec 2026) — keep all of them:**
  - **67 narrative edit**: a self-correction counts once it lands after the first sentence. Leading
    filler (`well`, `okay`, `so`, `look`, `listen`, `no`, `um`, `uh`, `hmm`, `right`) is stepped over
    before the sentence is tested, because "Well, not exactly with Mark" is the normal shape of a
    retraction. A correction in the opening words does not count on its own.
  - **64 conversation control** also covers challenging why the question exists ("why do you need
    every detail", "why does it matter", "what difference does it make"). That is separate from 72,
    which objects to being asked *again*.
  - **40 minimisation** also covers shrinking the event to a non-event ("nothing planned", "nothing
    was going on", "that's all it was"), not only "nothing happened".
  - **59 responsibility avoidance** also covers accident framing ("we just ran into each other",
    "it wasn't planned"), where nobody chose anything.
  - **7 heavy topic**: "ill" counts only when the raw text says the word. The tokenizer strips the
    apostrophe, so `I'll` arrives as `ill` — testing the token list alone marked every message
    saying "I'll …" as an illness mention. Never put `ill` back in `TOPIC_WORDS_7`.
  - One phrase may count for **one** marker only. When a phrase is added to an `extras` list, check it
    is not already caught by a base list, or the same words are scored twice.
  - Phrase lists are matched on **folded text** (lowercased, accents and apostrophes stripped), so an
    entry written with a contraction only catches the contraction. Every marker's own canonical example
    must exist in both spellings: "after everything I've done" *and* "after everything I have done".
  - **97 unrequested exact precision** (added Dec 2026 at the owner's request): an exact figure offered
    unasked as proof — "ten minutes at most", "dieci minuti al massimo", "diez minutos como mucho".
    Matched by two patterns (`PRECISION_97_BEFORE` / `PRECISION_97_AFTER`) so the qualifier can sit on
    either side of the quantity, with the numbers spelled out in all three languages. Weight 1.5.
  - **38 vouching reassurance**: the character-reference promises ("you know I would tell you if
    something was going on", "sai che te lo direi", "sabes que te lo diria") live in
    `REASSURANCE_38_VOUCH` and fire on **one** occurrence, unlike the oath forms, which still need two
    or an opening-line oath. They are deliberately not spread into `REASSURANCE_38`, so the same
    sentence is never counted twice.
  - **Weights set by the owner (Dec 2026), locked in `score.js` and asserted in `markerAudit.mjs`:**
    marker **38 = 1.2**, marker **31 (deflection) = 0.7**, marker **40 = 2 and counted once**,
    marker **97 = 1.5**. Changing any of these needs the owner's explicit instruction, and the same
    turn must update `WEIGHTS` in `markerAudit.mjs` so the suite keeps asserting the new number.
    The suite also holds marker 40's single count: a message carrying several of its phrasings must
    still count 1.
  - **40 also covers waving the whole evening away** ("that was the night", "nothing interesting") via
    `MINIMIZATION_40_EXTRA2`.
  - **40 also catches the wave-away that tells the questioner to stop feeling it** — "stop stressing
    about it", "calm down", "nothing to worry about" — via `MINIMIZATION_40_DISMISSAL`, in EN, IT and
    ES. Owner's instruction (Dec 2026): "It's handled, stop stressing about it" is a dismissal of the
    concern, not an answer to it. Bare "don't worry" / "non preoccuparti" / "no te preocupes" is left
    out on purpose: ordinary kindness says it too. The marker weighs **2** (owner's instruction,
    Dec 2026, raised from 1.5), so one wave-away is worth a little over eight points of deceit.
  - **40 counts once, always** (owner's instruction, Dec 2026). The phrase lists exist to recognise the
    different ways an event gets waved away, not to count the same wave-away several times: "that was the
    night, nothing interesting" is one attempt to shrink the evening. `count` is pinned to 1 whenever any
    phrase fires, so the weight (1.5) is added once per message. `matches` still lists every phrase found,
    so the owner can see what was caught.
  - **Three false positives removed by the owner (Dec 2026) — keep them out:**
    - **16 accusatory words** no longer counts a word another marker has already claimed. When an oath
      from `REASSURANCE_38` is present, its words are struck from marker 16, so "I swear" is filed once
      as excessive reassurance (38) and never again as an accusatory word in the opening.
    - **25 freudian slips** counts a two-word group only when it is a fragment. A group whose second
      word is a verb (`VERBS_25`, or any past tense) is a whole sentence — "Nothing happened." is not a
      slip — while "The car." and "Not my problem." still are.
    - **60 strategic ambiguity** does not fire on a vague word pinned to a number: "around seven" and
      "about 8:30" give a checkable hour, so they are precision, not ambiguity. Vagueness pinned to a
      day, a place or a name still fires, and two vague words still fire on their own.
    - Together these took the app's own sample message from 82% to 70%. The suite's samples for 16, 25
      and 60 are unchanged and still fire.
- **Marker regression suite — run after every engine change:**
  `node base44/shared/deception/markerAudit.mjs` must print
  `PASS — 90 markers fire, 31 language checks, 8 clean messages stay low, all weights locked.`
  It holds one crafted message per marker, the Italian and Spanish canonical phrasings, eight ordinary
  messages that must stay under 12%, and the owner's approved weight for every marker (the `WEIGHTS`
  table, the 4.18 scale and the 90% ceiling). A marker that stops firing there has stopped working in
  the app; a weight that changes there was changed without approval. Never edit the suite's own numbers
  to make it pass — fix the rule, or ask the owner first.
- **The suite also runs on every publish.** The "Marker Suite on Publish" workflow (app_publish
  trigger) calls the `marker-audit` function, which imports `markerAudit.mjs` and reports its
  `audit` export: on a failure the run is marked Failed and the owner is emailed the exact failures.
  A publish itself cannot be blocked from app code, so this reports rather than vetoes.

- **The welcome email copy is locked** (owner's instruction, Dec 2026) —
  sent by `welcomeLetter()` in `base44/shared/entitlement.ts`, called by `sendWelcomeOnce` from
  `grantAccess`, so it always follows the access it announces and never runs ahead of it. It is
  deliberately **not** the designed template: Gmail files branded HTML with images and buttons from a
  young domain under Updates, where members never look. It goes out as a lightly styled letter
  (serif face, generous spacing, no images, no buttons) with `category: 'transactional'`, so it
  carries no unsubscribe footer. The app **analyses** messages; the copy never calls a result a
  "reading". Keep
  the order: greeting, what the app is, what the member now has, Astro open today as the welcome
  gift, then how they pay, then the sign-off. Keep the Matthew McConaughey voice, no em-dashes,
  and the first-name greeting taken from the member's own display
  name or full name (never a fixed name for everyone, "Honey" only when they have neither — and a
  name that is only the email's own prefix, which sign-up fills in for some accounts, counts as
  having neither). The
  pricing block states the 7-day pass as one payment that never renews, and the monthly and yearly as
  opening with the same free seven days where the first charge only lands when those days end. Prices
  in it are USD and must match `src/lib/pricing.js`.
- **Testing the welcome email:** mail sent from a *test* backend-function run is captured by the
  platform and never delivered, so a letter that "did not arrive" from a test harness proves nothing.
  To check real delivery, send from a real execution (`exec_tool` with `SendEmail`, or an actual
  grant) and then confirm it in the mailbox with the Gmail connector: the message id, its
  `Delivered-To` header and an SPF pass are the proof. Delivery to `support@liesbuster.com` goes
  through SendGrid to Google's mailbox, and lands in the Primary tab.
- **Text selection in the message box is locked** (owner's instruction, Dec 2026): a double click
  picks the word at the click and a third click the whole message — on the desktop box
  (`src/components/analyze/AnalyzeDesktop.jsx`) and the phone box (`src/pages/Home.jsx`) alike. It is
  done in the app rather than left to the browser, because a framed shell can swallow the native
  gesture and leave the field holding a bare caret. Two pieces hold it up and both stay: the field
  carries `select-text` (`src/index.css` also grants `user-select: text` to every input, textarea
  and contenteditable, overriding the control rule above it that says `none`); and `onMouseUp` on
  the field calls `selectUnderCaret(el, e.detail)` from `src/lib/textSelection.js` — detail 2 takes
  the word at the caret, detail 3 the whole message, a single click is left alone, and a selection
  the browser did make is never overridden. Never move that call back to `onDoubleClick`: the second
  gesture is the one a framed shell swallows.
  **Nothing may ever be drawn over the field to make this work.** A version that laid the text out
  in an invisible copy of the box to find the character under the pointer put a full-size element at
  the top of the stack above the box, and the owner could then neither click into it nor paste
  anything at all — the worst outcome of the whole episode. `textSelection.js` stays free of
  `document.createElement`, `appendChild` and any fixed overlay; if selection ever needs more than
  the caret and the click count, find another way. Verified with a real double click on the live
  box: the word is selected, the box keeps focus, the textarea is the element under the pointer,
  nothing is added to the page, and typing still lands. The owner has asked for this more than once,
  so do not "tidy" any of it away.

## SUPERNOVA — owner's keyword

When the owner writes **SUPERNOVA**, it means: go all in, do the whole job end to end, efficiently,
and test it all — cross every barrier to get there. No negotiating, no clarifying questions, no
half-finished work, no asking permission mid-run. Work the root cause, verify the result end to end,
and report back in one line when it is done. It is a standing instruction, not a one-off mood.

The obligations behind the word are written out in `PLAYBOOK.md` rule 49 — that list is the
authority, so it stays in one place and cannot drift from this summary.

## The observation gate — enforced, not advisory

No iOS build may start unless `bash native/ios/require-observation.sh` passes;
`archive-and-upload.sh` runs it first, so a run cannot skip it. A feature marked
`UNOBSERVED` in `native/ios/OBSERVATION.md` that already carries a build number
refuses the next build outright. Clear it with the phone's own answer written on
that line — never with another build, never by deleting the line. This is
PLAYBOOK rule 51 and it has no waiver.

## Working Notes

- **Build beside, never over** (owner's instruction, Dec 2026). When new work is added, the working
  thing next to it stays exactly as it is. Never rewrite a whole file to insert a section, never
  replace a working flow with a new one to make room for a feature, and never "tidy" something the
  owner approved. If a change genuinely cannot land without altering or removing something that
  already works, say so in one plain line *before* doing it and let the owner decide — do not decide
  for them and report afterwards. Confusion is a defect too: a change the owner cannot follow is a
  change worth splitting into smaller ones.
- Use `base44 dev` as the default local development command when you need the local Base44 backend. It can run the backend and frontend together.
- When docs or code mention the frontend being started automatically, that usually means the Base44 project config includes `site.serveCommand`, for example `"serveCommand": "npm run dev"` in `base44/config.jsonc`.
- Use `npm run dev` only for frontend-only work against the hosted Base44 backend.
- Prefer the existing Base44 CLI workflow over adding new npm scripts for Base44-specific tasks.
- Reuse the existing SDK client and Vite plugin patterns before adding new Base44 integration paths.
- Run the relevant checks from `package.json` before finishing code changes.

## App Store preview videos — proven workflow

Hard-won in this repo. Follow it instead of re-deriving it.

### Apple's constraints (verified against App Store Connect)

- Duration 15–30 s. A preview shorter than 15 s is rejected.
- Accepted Mac frame size: **1920×1080**. iPhone 6.9" uses 886×1920. Landscape ≠ phone size.
- H.264 (High profile, level 4.0), `yuv420p`, **progressive**, constant frame rate (24 fps), with an
  audio track or none — Apple accepts both.
- Max **3 previews per preview slot**; poster frame is set with `previewFrameTimeCode`.
- App Preview / Preview assets can only be created while the version is editable
  (`PREPARE_FOR_SUBMISSION`). On a version already `WAITING_FOR_REVIEW` / `READY_FOR_REVIEW`,
  creating a preview set or preview fails at Apple's side — no amount of retrying helps.
- macOS version 1.0 = `0f2ec852-af31-4386-b4d2-087ae71d4e1a` (editable). iOS 1.0 is locked.
- The Mac DESKTOP slot currently holds three files: two `COMPLETE` (keep them) and one Apple marked
  `FAILED` (`82a2c63a8_lies-buster-freedom-1920x1080 (3).mp4`). That failed file must be deleted
  before any new preview can be added — never delete a `COMPLETE` one.

### Uploading through the API

Sign an ES256 JWT (`APPLE_KEY_ID`, `APPLE_ISSUER_ID`, key `APPLE_P8_KEY_VALID`) and then:
`POST /v1/appPreviews` (fileName + fileSize + `appPreviewSet` relationship) → `PUT` every
`uploadOperations` chunk with its own headers → `PATCH /v1/appPreviews/{id}` with
`{uploaded: true, sourceFileChecksum: <md5 hex>, previewFrameTimeCode: "00:00:09:00"}` → poll
`assetDeliveryState` until `COMPLETE` or `FAILED`, and read `assetDeliveryState.errors` for Apple's
actual reason. Use the API for state checks; the dashboard shows the previews but not the reason.

### Capture → compose → encode → verify

1. `mac-preview-capture` captures the live app at a true 1920×1080
   (`Emulation.setDeviceMetricsOverride`), returns public frame URLs plus private checkpoints.
2. Dismiss the first-visit card by setting `localStorage.lb_intro_dismissed = 1` and reloading; the
   card is plain markup with no dialog role to target.
3. Type with the native `HTMLTextAreaElement` value setter + an `input` event, so React state updates.
4. Click the form's own **Analyze** button — never the nav tab of the same name.
5. Wait for the results by their own text (`linguistic reading` / `Download report`), not a generic word.
6. Frame the result by scrolling to the **ASSESSMENT** heading (`/^(assessment|valutazione|evaluación)$/`).
   Matching broad result text leaves the input form filling the frame.
7. Compose captions only in a bottom band with a black gradient, so no live UI is ever covered.
   Captions are SVG overlays via `sharp`; DejaVu Sans / Liberation Sans exist in the sandbox.
8. Encode per beat (`-c:v libx264 -profile:v high -level 4.0 -crf 15 -pix_fmt yuv420p -r 24`), join with
   `xfade:transition=fade:duration=0.5`, add `fade` in/out, then **verify**: `ffmpeg -i` must print
   `h264 (High)`, `1920x1080`, `progressive`, the exact duration — and a pixel comparison must show the
   caption band changed while every row above it is unchanged.
9. Upload the result with `UploadPublicFile` (stored publicly — anyone with the link can open it) and
   hand the owner the URL straight away; they want the file, not a status report.

App Store copy must keep the pricing/subscription line: "Login required to save. Subscription unlocks
all features." Closing line of the freedom campaign: "See the truth. Take your power back."