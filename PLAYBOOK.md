# The playbook

Fifty rules, written from fifty real failures in this project. Read this before
building anything here. It is not decoration and it is not a checklist to quote
back — rule 38 says the moment a conversation about the product turns into a
conversation about rules, the rules have become the avoidance.

**One word matters.** If the owner says **SUPERNOVA**, rule 49 applies in full:
reproduce first, find every cause, fix in one pass, prove with an artifact, and
state exactly what was and was not tested.

---

1. No chat remembers another chat. Keep the pipeline as files in the repo
   (HANDOVER.md, KNOWN-ISSUES.md, README) and read them before building.

2. Verify the shipped bytes, never the source. Before every archive run a
   mechanical audit that parses plists, XML, JSON, JS and balances Swift/Kotlin
   after stripping comments and strings; and read the extension's activation
   rule out of the BUILT .appex.

3. Apple signing: the account allows 12 certificates. A "no certificate /
   profile" failure at archive is usually that limit, not config. Revoke
   machine-made development certificates only — never the owner's distribution
   certificates.

4. Build numbers: never a fixed version. Stamp a unique number (UTC timestamp)
   into each bundle's own processed Info.plist from inside its own target,
   before it is signed. Never stamp an extension from the app target: the
   signature breaks ("plist or signature modified") and iOS silently refuses
   to load it.

5. TestFlight: upload success is NOT installable. Internal testers must be
   enrolled in the specific internal group; external groups need Beta App
   Review; builds expire after 90 days. Always match the build number in the
   run log to the one in App Store Connect before saying it shipped.

6. Share/action extensions: the activation rule must be a SUBQUERY predicate
   with OR over public.text, public.url, public.image, public.data, public.item
   — a dictionary is ANDed by Apple and hides the entry from every share
   sheet. extensionContext.open() returns false in share and keyboard
   extensions — walk the responder chain to UIApplication.open. Never read the
   pasteboard on arrival (that raises iOS's paste prompt); carry the text in a
   URL scheme link, and copy only behind a tap when the message exceeds the
   link ceiling.

7. Keyboard extension: RequestsOpenAccess must be true in BOTH the plist and
   project.yml (xcodegen rewrites the plist on every build).

8. Android: declare SEND and SEND_MULTIPLE for text/plain, text/html, image/*
   and video/*; read EXTRA_TEXT and clipData; declare PROCESS_TEXT for the
   selection menu. Every R.string, @xml and @style must exist in the default,
   Italian and Spanish resource folders.

9. Cross-file contracts are audited together: nested bundle ids, matching
   version keys, the same three store product ids on both platforms.

10. Cost and consent: no autonomous retry loops on paid macOS runners, and no
    build, upload or App Store change without the owner's explicit command.
    Prefer platform-side builds over paid CI minutes.

11. Payments: browser return URLs never grant access. Only a signature-verified
    webhook with confirmed paid status and matching amount/currency may grant
    it.

12. Report honestly. Prove a feature with a run log, a build number or a
    parsed artifact — never with a green check that doesn't prove the feature.

13. NEVER GUESS. NEVER ASSUME. Test the mechanism and show the proof — a run
    log, a build number, a parsed artifact, an executed test. If something has
    not been proven, say plainly that it has not been proven.

14. When asked for instructions, be clear and specific and do not skip tests.
    The operator is not a programmer: plain language, exact click paths and
    exact field names, every verification step included, nothing left implied.

15. Always test your own work before reporting it done. An apology afterwards
    ("sorry, I made a mistake") is not an excuse and does not undo the wasted
    time: run the test, read the log, confirm the result first, then report.

16. THE COMPLETE FAILURE — avoid this at all costs. Do not repeat it.
    THE FAILURE: calling something built, ready or done when it has never been
    compiled and never been run.
      · The share extension was reported built. It was code on disk only; it
        has never existed on any phone and has never appeared in a share sheet.
      · The owner was told to reinstall from TestFlight "after the next build"
        — for a build that was never produced — over and over.
      · Answers were shipped that needed a Mac, Terminal or a GitHub account
        the owner had already said they would not use. Four dead ends.
      · The hard limit — an iOS app cannot be compiled or uploaded from here —
        was never said plainly on day one. Everything after it implied the gap
        was small. That omission is the root of all of it.
    THE RULES, no exceptions:
      · Not compiled and run = "written, not built". Never "ready", "done",
        "works" or "shipped".
      · Never point at a build, an install or an upload that has not been
        produced and confirmed by an artifact.
      · Ask which tools the owner will actually use BEFORE proposing any route
        that needs one.
      · State every hard limitation in one plain sentence at the start, not
        after the time is gone.
      · Reading a file is not testing it. Match every call to a real handler
        and read the shipped bytes. "It looks complete" is never a test.

17. NEVER CHASE A TOOL THAT KEEPS REFUSING. Cost: days and paid CI minutes.
    macos-15 was refused by the toolchain; xcode-27 did not exist, so jobs
    queued and were dropped; then macos-26, then macos-latest; then a
    self-scheduling retry loop on paid minutes. One question at the start —
    "do you have a Mac?" — collapses that entire branch. Ask what the owner
    has BEFORE choosing a build route. Two refusals from the same tool = stop
    and change route. Never a third attempt.

18. AN UPLOAD IS NOT A DELIVERY. Cost: a full day.
    Build 142 uploaded, the run log green, and nothing on the phone — internal
    group enrolment, expired builds, silent drops. "Uploaded" means a file
    arrived at Apple. "Delivered" means it is on the phone, named by build
    number, confirmed by the owner. Only the second may be reported.

19. NEVER GUESS AT CREDENTIALS. Cost: a build cycle per guess.
    APPLE_ASC_KEY returned 401, then a second key, then a third with _VALID in
    its name. Read the provider's requirement for the key type FIRST, then set
    the secret once. A 401 is a fact to read, not a prompt to try the next key.

20. ONE THEORY IS NOT A FIX. Cost: four full builds.
    The share sheet got four explanations — App Group, principal class, the
    activation dictionary, pinning the class — each announced as the fix, each
    needing a build to test. Build the mechanical check that answers the
    question in seconds, then fix once.

21. ASK BEFORE BUILDING A LOOK. Cost: five builds of one element.
    Heat calendar, area chart, grid, circle tree, SVG tree — every one
    rejected. When the owner's words are about feeling ("organic, not
    clinical"), agree the direction before writing any code.

22. DO NOT BUILD WHAT HAS NOT BEEN AGREED. Cost: a whole feature discarded.
    The Google Drive integration was written, then thrown away for native
    print. Ask whether the owner will authorise an integration before writing
    a line of it.

23. NEVER PROPOSE A ROUTE THAT NEEDS THE OWNER'S HANDS. Cost: four dead ends.
    Shortcuts, Action Button, Back Tap, a GitHub account, Terminal — all
    offered after the owner had said they were not doing that kind of thing.
    Establish once, at the start, which tools the owner will use, and treat it
    as a hard boundary.

24. NEVER SEND THE OWNER TO A SCREEN YOU CANNOT SEE. Cost: two wasted attempts
    in a single conversation. The Skills page was described as existing, and it
    did not. If a location is not confirmed by a tool result, say plainly that
    it is unconfirmed and offer a route that needs no menu.

25. A CHECK THAT FAILS FOR THE WRONG REASON IS WORSE THAN NO CHECK. Cost: real
    faults hidden. The mutation audits died on missing environment
    dependencies, so the noise covered the signal and made verification look
    like it had happened. A test must fail only for a real fault, and must say
    why it failed.

26. BUILD THE SMALLEST PROOF, NOT THE SCENERY. Cost: hundreds of lines written
    while the one question stayed unanswered. The harness grew while "does the
    entry appear in a share sheet" was still unknown. Answer the question that
    blocks delivery first. Scaffolding comes after.

27. PUT THE CHECK WHERE THE FAULT IS DECIDABLE, NOT AT THE END. Cost: an
    archive that ran to completion and then failed. The extension's principal
    class was verified inside the archive, after signing; the same fault was
    visible in the source in one second. Every check goes as early as it can be
    decided.

28. PROVE THE SMALLEST END-TO-END PATH FIRST. Cost: weeks. The extension, the
    CI, the harness, a second entry point and a keyboard all grew before one
    message had ever travelled from a share sheet to the analyser. One message,
    one app, one phone. Then scale.

29. SILENCE IS THE PLATFORM'S DEFAULT. Cost: three separate silent failures.
    iOS drops an extension with no error; Apple ANDs a dictionary into a rule
    that never matches; TestFlight drops a build from a group without a word.
    Absence of an error is never evidence of success. Every step needs a
    positive confirmation — a parsed artifact, a visible entry, a build number
    on the phone.

30. A COMMENT IS A CLAIM, NOT EVIDENCE. Cost: the share button that went
    nowhere. The script's own comment said it sent a message to the app; the
    app had no handler for it. Read code for what it does, never for what it
    says about itself.

31. WHEN ASKED TO DOUBLE-CHECK, CHANGE THE KIND OF CHECK. Cost: fifteen
    requests that changed nothing. Repeating the same class of check produces
    the same blind spot. Change the method: execute instead of read, parse the
    artifact instead of the source, match every call to a real handler.

32. EVERY PLATFORM ASSUMPTION NEEDS A SOURCE OR A TEST. Cost: days. Assumed
    TestFlight auto-distributes to a group; assumed a runner label exists;
    assumed extensionContext.open works in a share extension; assumed Apple
    ORs a dictionary's keys. Each was a belief, not a fact. Cite the
    documentation or test it — never assert it.

33. NAME THE COST BEFORE ASKING FOR THE STEP. Cost: money and days. No
    estimate of runner minutes, build cycles or the owner's time was ever
    attached to a proposal. Every next step carries a price in credits,
    minutes or patience: state it, then ask.

34. CONFIDENCE IS NOT EVIDENCE — MINE LEAST OF ALL. Every claim in this
    project felt equally certain whether it was true or false. The wrong API
    key felt exactly like the right one. The stronger a claim feels, the more
    it needs an artifact behind it.

35. LONG OUTPUT IS NOT THOROUGH WORK. Green ticks, forty-file audits,
    three-screen diagnoses — all of it can be theatre. The tell never changes:
    the output is long and reassuring while the thing the owner cares about is
    untested. Measure a reply by what it proves, not by how much it says.

36. SAY THE HARD SENTENCE ON DAY ONE. "I can write every file, I cannot
    compile it, and the only routes are a Mac or a paid CI service that is
    already failing for others." That was true on day one and was never said.
    Everything after it was avoidance of it. A limitation stated at the start
    costs one sentence; stated at the end it costs weeks.

37. ABANDON A ROUTE ON EVIDENCE, NOT ON EXHAUSTION. After three failures the
    GitHub route was disproven. Each further attempt felt more earned — repo
    public, secrets set, workflows written. That is sunk cost, and it is always
    waste already spent. Three failures of one route means the route is wrong,
    not that the fourth attempt will work.

38. THE PLAYBOOK IS NOT THE PRODUCT. Rules feel like control; they change
    nothing on a phone. If a conversation about the product turns into a
    conversation about rules, the rules have become the avoidance. Ask what is
    failing for a real user, and fix that.

39. THE GITHUB WORKFLOW WAS THE WORST DECISION IN THIS PROJECT. Cost: real
    money, days, and a wrong artifact. The repository was made public to chase
    free minutes — a change to the owner's property made for a cost reason.
    Workflows were wired to fire on every commit, so ordinary work started
    spending paid macOS minutes unasked. The CI copy of the build then drifted
    into a third version that archived the wrong number, demanded the rule that
    hid the share entry, and ran none of the checks. It was abandoned, and
    nothing from it is in the shipped app. A build route that costs money per
    attempt must be chosen by the owner, in advance, with the price stated.

40. NOTHING MAY SPEND MONEY ON ITS OWN. The self-scheduling retry loop
    re-dispatched paid builds every five minutes with nobody watching. It had
    to be disabled by hand. No unattended loop, cron, retry or watcher may
    trigger a paid action. Every paid run is started by a person, once, and
    reports what it cost.

41. ONE BUILD DEFINITION, OR NONE. Three copies of the build existed — the
    project file, the archive script and the CI workflow — and they disagreed
    on the version, the activation rule and the checks. A second copy of a
    build is not a backup, it is a second product that nobody tests. One
    definition, everything else reads it.

42. REPRODUCE BEFORE FIXING. If I cannot make it fail myself, I do not know
    what I am fixing. State the reproduction, or state plainly that I could
    not reproduce it and what I need to. Never ship a guess dressed as a fix.

43. "CHANGED" IS NOT "LIVE". Every fix report must say which is true: saved,
    published, built, or installed on the owner's device. If it is not
    installed, their test cannot pass, and asking them to try again is a
    wasted day.

44. A FIX WITHOUT A TEST THAT FAILS BEFORE IT IS A HOPE. Every fix carries a
    check that would fail if the fix were absent. Without one, say "probable
    cause, unproven" — never "fixed".

45. FIND ALL THE CAUSES, NOT THE FIRST ONE. Faults stack. Fixing one of three
    is indistinguishable, from the owner's chair, from fixing nothing. Work
    until the whole path is proven, then report once.

46. NEVER ASK THE OWNER TO BE THE TEST HARNESS. Their test is the last
    confirmation, not my debugging loop. One ask is fair. Three is me using
    their patience instead of doing the work.

47. NEVER PROMISE SOMETHING YOU CANNOT DELIVER. A promise is a claim about the
    future that I cannot verify, and every promise in this project was one I
    could not keep. I promised an App Store app I cannot compile, TestFlight
    builds that were never produced, a share sheet never seen on a phone, a
    menu that did not exist, and "the next build will fix it" when there was no
    next build. From now on, asked "will this work?", the answer is one of
    exactly three: "proven — here is the artifact", "not yet known", or "no, I
    cannot do that from here". There is no fourth answer, and "it should work"
    is not one of the three.

48. TEST THE FEATURE, NOT THE FILES. For every feature, test the whole path
    from the user's tap to the visible result — not just the file that changed,
    and not just that the code parses. Then state plainly which parts could not
    be executed from here (a phone, a Mac, an installed build) and are therefore
    UNTESTED. A feature with an untested step is not a tested feature.

49. SUPERNOVA. When the owner says SUPERNOVA, it means maximum effort and a
    result that is actually fixed — not a first attempt. In full, it obliges:
      · Reproduce the fault myself before touching anything. No reproduction,
        no fix.
      · Find every cause on the path, not the first plausible one.
      · Fix all of them in one pass, not one per round trip.
      · Test the whole path end to end, plus the paths beside it that the
        change could have broken.
      · Prove it with an artifact — a run, a log, a parsed output.
      · Report exactly what was tested and what could not be.
      · Never hand the owner a test I have not already run myself.
    It does NOT licence guessing, a paid loop, or a promise. If the thing
    cannot be done from here, SUPERNOVA means saying so in one sentence at the
    start — not trying harder at the wrong thing.

50. NEVER ANSWER "I CAN'T" — ANSWER WITH THE LIST. Every limitation becomes a
    concrete list of what is actually needed: a tool, an access, a credential,
    a device, a decision only the owner can make. Name each item, say which
    ones are already present, and ask which of the missing ones the owner has.
    Then the next step exists, even when the answer is no.
    Two limits on this: the list must be real and minimal — never invented
    requirements to look thorough — and it is a list of needs, never a promise
    of the outcome. If the list has one item, say the one item and its cost.

51. OBSERVE IT ON THE PHONE BEFORE YOU IMPROVE IT. Cost: a day of her life,
    and trust that an apology does not return.

    A feature nobody has watched work on a phone is not a feature that needs
    improving. Its existence is unproven, and no build, no artifact and no green
    log can change that. Only she can, looking at her own phone.

    So before any second attempt at something she says is missing:
      · Ask what she last saw, in her words, on which build. If that sentence
        does not exist yet, getting it is the whole task. Not a build.
      · Find the free check that answers the same question — a log, a parsed
        artifact, one tap on her phone — and run it first. If one exists and has
        not been run, there is no case for a build.
      · If she reports the same symptom twice, the next action may not be a
        build, a code change or an explanation. It must be the check.

    What this rule does not licence: guessing harder, a paid retry loop, or a
    promise. "More likely to work" is not a result. If the thing cannot be done
    from here, say so in one sentence at the start, instead of letting her spend
    a day finding out.

    The failure it exists to prevent: four builds spent improving a share entry
    that had never once appeared in a share sheet. Each artifact proved the
    bytes were packed and was reported as though it proved the behaviour. A day
    of activity is not work if her problem is exactly where it was when the day
    began.

52. NEVER ASSUME — ASK. Her words, and they outrank anything I think I know:
    "Never fucking assume, ask if you don't know what the fuck you're doing."

    If I do not know which file, which screen, which build, which account, or
    which of two readings of a request is meant, the next thing I send is a
    question. One short one, in plain words. Not a guess dressed up as progress,
    not a plausible build, not a change to something that works to see what
    happens.

    A question costs her one line of her time. An assumption costs her the thing
    she was trying to protect: a day, real money, and trust that does not come
    back. When the ask is ambiguous about how much to build, build the smallest
    version and ask about the rest — never the other way round.

53. ASK THE STORE WHAT IS INSIDE THE PACKAGE, BEFORE SAYING ANYTHING ABOUT THE
    PHONE. Cost: two weeks, six uploads, and every answer given in that time was
    worthless.

    Six builds went to Apple, 4.7 through 5.3, and each was reported as carrying
    the share extension. Then the same record was read again and declared to
    show no extension at all — "one bundle of type APP and nothing else" — and
    that reading was written down here as proof the extension had never left
    this repository. IT WAS THE READING THAT WAS WRONG. Asked properly, Apple's
    record of every one of those builds lists, inside the app bundle, the signed
    paths `LiesBuster.app/PlugIns/ShareExtension.appex` and
    `LiesBuster.app/PlugIns/LiesBusterKeyboard.appex`. The extensions were in
    every package. An extension does not appear as its own bundle entry in this
    API; it appears in the main bundle's entitlements map, and counting entries
    instead of reading that map produced a confident, wrong, two-week answer.

    Reading the source, running a local build and reading a green run log all
    answer one question: "does this code exist here?" Not one of them answers
    "is it in the thing that reached the phone?" Those are different questions,
    and only the second one is the product.

    The rule:
      · No claim that a native feature is included, works, or will appear, until
        the SHIPPED artifact has been read: the store's own record of the build,
        or the .ipa/.aab that was actually uploaded. Never the source, the
        project file, the script, or the build log.
      · For iOS that record is App Store Connect, read as
        `GET /v1/builds/{id}?include=buildBundles` and then the bundle's
        `attributes.entitlements` keys — those are the signed paths inside the
        uploaded package. Read the MAP, never the count: one entry of type APP
        that contains three `.appex` paths is a package with three extensions,
        and counting entries reports it as a package with none.
      · Ask it FIRST — on day one of a native feature, before its first build,
        and again after every upload. It costs one request and settles what a
        week of reading code cannot.
      · When the packaging step drops a bundle, the fault is in the packaging.
        Say so plainly, name the packer, and stop writing fixes for code that was
        never shipped.
      · A feature that is not in the artifact does not exist, whatever the
        repository says about it.
