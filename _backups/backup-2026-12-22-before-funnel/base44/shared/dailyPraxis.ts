// dailyPraxis.ts — the practical layer of the Dailies reading.
//
// A transit only becomes usable advice when it is translated out of astrology
// and into a life: what to watch, what to do, what to postpone. These tables do
// that translation once, in plain behavioural terms, so the daily brief is
// grounded in something real before the model is asked to write it up.
//
// The reading the member reads never names a planet, a sign or an aspect — so
// everything here is deliberately written as ordinary language. The model sees
// these notes plus the transit picture; only the notes survive into the text.

// What one body's passage through a day actually feels like, and what it asks for.
export const BODY_PRAXIS: Record<string, { field: string; do: string; watch: string; hard: string; soft: string }> = {
  Sun: {
    field: "your own vitality, your focus and how visible you allow yourself to be",
    do: "put your name on the thing you have been keeping quiet about, and do it in daylight",
    watch: "a swollen sense of being right, and pressing your will onto someone who only needed a moment",
    hard: "hold the boundary without raising your voice — pick the one fight you can win cleanly, or pick none",
    soft: "good for being seen: make the ask, take the credit, start the thing",
  },
  Moon: {
    field: "your mood, your body's appetite and the comfort of your own four walls",
    do: "shrink the day to a size you can carry: eat properly, drink water, an early night, one small kindness to yourself",
    watch: "mistaking a passing feeling for a verdict on your whole life, and deciding anything permanent while the mood is loud",
    hard: "feelings rise fast and out of proportion — wait an hour before replying to anything that stings",
    soft: "soft, sociable, restorative: food, home, family, the people who settle you",
  },
  Mercury: {
    field: "words, paperwork, travel and the small decisions that steer a week",
    do: "make the call, send the message, confirm the appointment, write the one paragraph that unblocks everything else",
    watch: "saying it faster than you have checked it, and reading a short reply in the harshest possible tone",
    hard: "a word said now gets remembered — rewrite the message you drafted while irritated and read it back before sending",
    soft: "clear thinking is available: the explanation, the negotiation, the honest conversation land well today",
  },
  Venus: {
    field: "money, affection, taste, and what you decide you are worth",
    do: "say the warm thing out loud, buy the one thing already on your list, ask for the price you actually want",
    watch: "paying to quiet a mood, and agreeing to something to hold the calm that you will regret by the weekend",
    hard: "a relationship or a budget is asking to be put into plain words today, kindly and to their face, rather than carried politely for another week",
    soft: "ease in love, money and beauty: a good day to give, to ask, to celebrate, to make things look right",
  },
  Mars: {
    field: "drive, courage, temper and heat",
    do: "put the day's extra pace into your body — walk, train, lift, or march through the tedious task and finish it",
    watch: "haste and friction: the wheel (speed, distance, the phone), the stove, iron, kettle and hot water, sharp tools, stairs, a rushed repair",
    hard: "tempers shorten quickly — do not pick the fight, do not answer the bait, and slow down at every tool and every wheel",
    soft: "clean, confident action: start the hard task, keep the appointment, make the physical effort pay",
  },
  Jupiter: {
    field: "what is being offered to you more generously than you asked for — the door that is already a little open, the help that has been on the table for a while",
    do: "take the offer that is actually in front of you, at the size it is: the introduction, the second conversation, the thing you were about to talk yourself out of",
    watch: "overreach — the plan that grows faster than the ground under it, and the yes given to three things when one was enough",
    hard: "the stretch is bigger than the step: cut the plan down to the one piece that can genuinely be delivered, and deliver that before promising the rest",
    soft: "the door is open: say yes while the yes is still cheap, and ask for the thing you assumed was too much",
  },
  Saturn: {
    field: "duty, limits, and the things that have to hold for years rather than for a day",
    do: "do the responsible thing first and properly — the form, the payment, the appointment, the promise you would rather postpone — and let the rest of the day follow it",
    watch: "carrying what is not actually yours to carry, and calling the weight of it discipline",
    hard: "the load has been heavier than it looks for weeks: name the one thing that genuinely has to be done today, do that, and put the rest down without guilt",
    soft: "quiet solidity: what is built now holds, so make the commitment, keep it, and let it be unglamorous",
  },
  NorthNode: {
    field: "the direction they are growing in, where they are still a beginner, and the old comfortable habit they are outgrowing",
    do: "take the new step once — the room where they know the least, the question they are embarrassed not to know the answer to, the thing they have never done before",
    watch: "the familiar retreat: the usual conversation, the usual place, the old role that asks nothing of them",
    hard: "the pull back into the old habit is strong and it is not evidence that leaving it was wrong: keep the step small and take it anyway",
    soft: "the new room opens more easily than they expect: say yes to it while the yes is still cheap",
  },
  Fast: {
    field: "speed itself: how quickly you move through the day and whether the hurry is serving you",
    do: "use the acceleration on purpose — one task done at a run, deliberately, then stop",
    watch: "rushing past a detail you will have to come back for: locks, keys, wallet, the last email, the last item on the shelf, the last kilometre home",
    hard: "the day rewards slowing down more than speeding up — leave earlier, drive to the limit, read it twice before it goes out",
    soft: "quick, light, productive: the errand, the favour, the small thing finished in one go",
  },
};

// What the shape of a contact does to the matter it touches.
export const ASPECT_TONE: Record<string, string> = {
  conjunction: "intensifies and resets it: whatever this touches is loud and immediate, and wants to be named and channelled today",
  sextile: "opens a door you still have to walk through: a small real opportunity that needs one step from you",
  square: "brings useful friction: something rigid needs loosening — change one habit, hold one boundary, and neither flee nor provoke",
  trine: "flows without effort: good for consolidating, formalising and turning what already works into something that lasts",
  opposition: "shows up in the other person more than inside you: negotiate, listen to the mirror, look for the middle ground",
};

// The life the contacted natal point belongs to.
export const TARGET_FIELD: Record<string, string> = {
  Sun: "your vitality, your will and your direction",
  Moon: "your feelings, your home and your body's needs",
  Mercury: "your thinking, your words and your travelling",
  Venus: "your love, your money and your pleasure",
  Mars: "your drive, your temper and your courage",
  Jupiter: "your appetite for more, and what you believe is possible",
  Saturn: "your duty, your limits and what you have built to last",
  Uranus: "your freedom and the part of you that will not be managed",
  Neptune: "your dreams, your ideals and the place you keep your faith",
  Pluto: "your power and the things you cannot be casual about",
  NorthNode: "the direction you are growing toward",
  SouthNode: "the old comfortable habit you are outgrowing",
  Lilith: "the instinct you were taught to keep quiet",
  Chiron: "the old sore spot and the gift it grew into",
  Ascendant: "your body, your first impression and how you begin things",
  Descendant: "the partner, the ally, and what they mirror back to you",
  Midheaven: "your work, your reputation and how you are seen in public",
  IC: "the home, the family and the ground beneath your feet",
  Vertex: "a quiet, fateful layer of your life that rarely announces itself",
};

// Where the passage lands: the setting the day's business takes place in.
export const HOUSE_FIELD: Record<number, string> = {
  1: "yourself: the body, how they look and the way they are met",
  2: "money, possessions, income and self-worth",
  3: "words, siblings, neighbours, short journeys and everyday learning",
  4: "home, family, the private base and what you come back to",
  5: "pleasure, romance, children, creativity and play",
  6: "work, routine, health, service and the everyday maintenance",
  7: "partnership, contracts, negotiation and the other person",
  8: "shared money, debts, intimacy and what is not said out loud",
  9: "travel, study, belief and the bigger picture",
  10: "career, reputation, ambition and public standing",
  11: "friends, groups, networks and the future you are building",
  12: "rest, retreat, the subconscious and what needs to be let go",
};

// A retrograde passage repeats a step: the same ground walked twice. What that
// asks for in daily life.
export const RETROGRADE_NOTE: Record<string, string> = {
  Mercury: "words already spoken are coming back around: re-read, re-check, re-confirm, and expect one delay that costs nothing if you plan for it",
  Venus: "an old affection or an old price comes back around: give it a careful second look today, and settle nothing about money or love that you would not settle tomorrow",
  Mars: "the drive turns inward and the engine sputters: do not force progress, do not corner anyone, and give the frustration somewhere physical to go",
  Fast: "the pace drops and doubles back, so one step will have to be done twice: leave room for it and do not berate yourself for it",
  // Jupiter doubles back for about four months at a time: the offer is being
  // re-examined rather than withdrawn, and the second look is the whole point.
  Jupiter: "an offer or a belief is being re-examined rather than withdrawn: go back over the chance you turned down or the promise you made too quickly, and take the second look before committing again",
  // Saturn is doubling back over the chart for months at a time: this is the one
  // passage where the revisiting is the whole point rather than a delay.
  Saturn: "a duty or a structure is being reworked rather than replaced: revisit the commitment, redo the paperwork properly, renegotiate the terms you agreed to when you were tired, and do not tear down what only needs repairing",
};

// The love life, read from the three bodies that carry it and from nothing else:
// the Moon (how close you can let someone stand today), Venus (warmth, affection
// and what the two of you are worth to each other) and Mars (desire, pursuit, and
// the heat that can turn into a quarrel). A day that finds none of the three on
// the heart says so plainly rather than inventing a romance, or its absence.
export const LOVE_PRAXIS: Record<string, { field: string; do: string; watch: string; hard: string; soft: string }> = {
  Moon: {
    field: "closeness — how near you can let someone stand today, and what you need from them",
    do: "say the affectionate thing, make the plan, and give the evening or the hour to the person you love",
    watch: "a mood read as a verdict: a small thing landing as rejection, or testing someone instead of asking them",
    hard: "feelings sit close to the skin in love — ask plainly for what you need, and decide nothing about the relationship while the mood is loud",
    soft: "tender and sociable: the company of the people you love restores you today, so take it",
  },
  Venus: {
    field: "warmth and worth — affection, generosity, pleasure, and what you and someone else are worth to each other",
    do: "give the warmth out loud, plan something beautiful for two, and ask for the affection you actually want",
    watch: "smoothing a feeling over with a purchase, or agreeing to something in love that will sit badly with you by next week",
    hard: "the thing between you wants saying out loud, kindly and without an accusation, rather than carried politely for another week",
    soft: "an easy day for the heart: give, receive, celebrate, and make the closeness look and feel right",
  },
  Mars: {
    field: "desire and pursuit — wanting someone, making the first move, and the heat that can turn into a quarrel",
    do: "be direct about wanting: make the move, plan the evening, and put the charge into the body rather than into words",
    watch: "desire and temper sharing one flame: the argument that starts as passion, and the message sent at midnight",
    hard: "heat and love are in the same room today — take the physical route, do not reopen the argument, and do not chase a reply",
    soft: "clean, confident pursuit: reach out first, ask for the evening, be open about what you want",
  },
};

// The sixth house is the body and its upkeep: the meals, the sleep, the water,
// the vitamins put off since spring, the appointment that keeps sliding down the
// list. When a hard contact lands on its cusp the day is asking something of the
// body, and the brief says what in ordinary terms — drawn from which body is
// making the contact, because that is what decides what is actually worth doing.
// This is upkeep, never medicine: nothing here diagnoses, doses or treats, and
// nothing here suggests the member is ill or has been neglecting themselves.
export const SIXTH_HOUSE_CARE: Record<string, { area: string; do: string; watch: string }> = {
  Sun: {
    area: "the body's own fire and how much of it there is to spend today",
    do: "get daylight on your skin — ten minutes outside at midday, and the vitamin D you have been meaning to take",
    watch: "spending yourself flat and calling it discipline: a late night now costs more than it usually does",
  },
  Moon: {
    area: "the body's fluids, appetite and sleep",
    do: "water through the day rather than all at once, a warm proper meal instead of skipping one, and an earlier night than usual",
    watch: "eating standing up, and taking a flat mood as permission to skip the things that steady you",
  },
  Mercury: {
    area: "the head, the nerves and how much is being asked of both",
    do: "the B vitamins you keep meaning to take, a proper breakfast, and a break from the screen with your eyes on something far away",
    watch: "the fourth coffee, and the racing head at midnight that comes of taking the phone to bed",
  },
  Venus: {
    area: "appetite, and where the comfort is coming from today",
    do: "eat something that is really food rather than what is nearest, and let the treat be the one you actually chose",
    watch: "the sweet thing reached for when the day goes flat, and the second helping that is standing in for something else",
  },
  Mars: {
    area: "the body's heat: inflammation, strain and the muscles being asked to work",
    do: "vitamin C and a good deal of water, a proper warm-up before the effort, and a physical place for the day's extra pace to go",
    watch: "pushing through a twinge, and doing the work in a hurried body instead of a warm one",
  },
  Fast: {
    area: "the pace the body is being asked to hold today",
    do: "protect at least one meal — sit down to it — and keep water beside you while you are moving fast",
    watch: "the day eaten on the move: the skipped lunch is what makes the evening feel like too much",
  },
};

// The upkeep that belongs to any hard contact to the sixth house, whichever body
// makes it: the ordinary things genuinely worth doing on a day the body is being
// asked for something. Plain maintenance, the sort a friend mentions in passing.
export const SIXTH_HOUSE_UPKEEPS = [
  "top up the B, C and D vitamins you have been meaning to take, drink more water than usual, and make sure one of today's meals is a real one",
  "eat sitting down rather than standing up, keep water within reach all day, and get to bed half an hour earlier than usual",
  "take the B, C and D vitamins you keep postponing, put something green on the plate, and take the ten minutes outside you have been promising yourself since the weekend",
  "eat something warm at a table rather than whatever is nearest, keep water beside you all day, and take the vitamins you keep meaning to take",
  "get the ten minutes of daylight and the B, C and D vitamins in, and make the evening meal a proper one rather than a series of snacks",
  "put the water bottle where you will see it, take the vitamins with the first meal rather than the last, and stop eating at the desk",
  "take the vitamins with breakfast rather than in the evening, keep the water topped up, and give the body twenty minutes of movement rather than none",
  "eat before the day gets loud rather than after, drink more water than the weather suggests, and get back the half hour of sleep the week has taken",
];

// The points a person keeps their belief in themselves in. A hard contact to one
// of them is the day pressing on the member's trust in their own worth and their
// own judgement — the one thing a brief like this must never leave them short of.
// So the brief says plainly, once, that they can believe in themselves, and earns
// it with what the day is actually giving them rather than with praise.
export const SELF_BELIEF_FIELD: Record<string, string> = {
  Sun: "their own worth, and the right to be sure of what they are and what they are doing",
  Moon: "their steadiness, and the trust they keep in themselves on a day that feels low",
  Ascendant: "how they meet the day, walk in and hold their own ground",
  Mars: "their nerve to act, and their right to want what they want",
  Saturn: "their own authority: their experience, and the right to take charge of their own life",
};

// How the brief is asked to steady them, worded three ways: the day's own point
// stays the same, but two members pressed on the same point are never handed the
// same sentence to write from.
export const SELF_BELIEF_MOVES = [
  // Every move anchors the sentence in the day's own moment rather than in a
  // reassurance about them. None of the three hands the writer a line about
  // believing in themselves in general, and that is deliberate: that line arrives
  // worded the same in every member's brief — whoever they are, whatever the day
  // is doing — and it is the first thing a member notices when they read two
  // mornings side by side. What the brief is asked for is the plain sentence
  // ("you can go ahead with this") said about one real decision, step or hour.
  "so the brief steadies them on the decision the day is putting in front of them rather than on how they feel about themselves: name that decision, say plainly that they can go ahead with it, and let the sentence stay the size of the one thing it is about",
  "so the brief stands with them about the hour the doubt is costing them: name what waiting is actually spending today — the reply that goes unmade, the slot that fills up, the ask that gets harder the longer it is left — and leave it there, with nothing said about their worth or their nerve in general",
  "so the brief puts the plain sentence inside the smallest step of it: name what they would do in the next ten minutes if the doubt were not there, tell them plainly that they can do it, and stop",
  "so the brief says the plain sentence about the thing they have already decided and are still calling a question: name it as it is, and let them hear that they can go ahead with it today, and leave it at that",
  "so the brief stands with them about what the doubt is costing today: name the message left unsent, the place not asked for, the hour spent rehearsing — and say the plain encouraging thing inside that one moment, in your own words, and never as a general line about them",
  "so the brief puts it inside something ordinary they are already doing today: name the step that is theirs whatever else the day does, tell them plainly that they can take it, and leave it there",
];

// Where today's friction in words and devices lands. A hard contact to one of
// these points puts the member's communication and their tools to the test — the
// message that reads wrong, the call that drops, the file that will not open — so
// the brief hands them one concrete way through it, in the everyday terms of a
// snag they would recognise on the day it happens.
export const COMMS_TECH_PRAXIS: Record<string, { field: string; moves: string[] }> = {
  Uranus: {
    field: "the part of them that will not be managed: the interruption nobody asked for, and the freedom they will not trade",
    moves: [
      "expect the unplanned interruption — the update, the outage, the meeting moved at the last minute — so put the important message out early, save what matters somewhere other than the one device, and have the phone call ready as the fallback when the app will not carry it",
      "save the important thing somewhere other than the one device, and arrange the fallback in advance: the number to ring when the app will not carry it, the copy that opens on the machine that works",
      "put the thing that matters out early, before the day's interruptions start, and leave the two-way conversation for when both of them are actually in front of a screen",
    ],
  },
  NorthNode: {
    field: "the direction they are growing toward, where their words are still unpractised because the room is new",
    moves: [
      "say it plainly to the new person rather than perfectly to the old one: send the short version, ask the question they are embarrassed not to know, and confirm it landed",
      "ask the question in the room where they are newest, say out loud that they are learning it, and confirm the answer arrived rather than assuming it did",
      "put the request in writing rather than in a hint, keep it to a few lines, and check that it was received",
    ],
  },
  SouthNode: {
    field: "the old comfortable habit they are outgrowing, and the familiar conversation they keep having instead of the one the day needs",
    moves: [
      "have the conversation they keep circling: say the difficult thing out loud rather than in writing, and do not re-send the message that has already been answered once",
      "have the conversation that keeps being postponed rather than sending the fourth version of the same message",
      "say the difficult thing out loud, once, early in the day, and resist reopening it afterwards by message",
    ],
  },
  Midheaven: {
    field: "their work, their reputation and how they are seen in public — the meetings, the pitch and the paper trail",
    moves: [
      "check the name in the recipient line before sending, put the phone in another room for the meeting, and send the summary while the call is still fresh rather than trusting the memory of it",
      "keep the phone out of the room for the meeting, take the note on paper, and send the summary while the call is still fresh",
      "have the name, the figure and the date checked before anything goes out under their name",
    ],
  },
};

// Reading the day clearly. A hard contact to natal Neptune is fog on the facts:
// the story that is warmer than the truth, the detail nobody ever confirmed out
// loud, the decision made on a hope. The brief is asked — gently, as a friend
// would, never as a warning that someone is lying to them — to have them read the
// situation and the dynamics in front of them before they act on them.
export const NEPTUNE_FOG: Record<string, string> = {
  Sun: "the flattering version of the story: what they would like to be true about themselves and their standing, held more loosely than the facts",
  Moon: "their feelings about the situation arriving before the facts do, so a mood starts to read as evidence",
  Mercury: "the account of events with a piece missing: the version told by one side, the detail that was never confirmed out loud",
  Venus: "the person or the offer seen through what they hope for, with the awkward detail politely left out",
  Mars: "a decision taken on an assumption, with the step after it never checked",
  Fast: "speed on top of fog: the thing answered, sent or signed in a hurry before anyone read it properly",
};

// The plain ways to check, whatever the fog looks like: what is actually in front
// of them rather than what they hope is there, and the detail confirmed out loud
// rather than assumed. Five of them, drawn per chart and per day, because the one
// wording this used to carry arrived word for word in every reading written on a
// foggy day, and two briefs that share a sentence read as one brief.
export const NEPTUNE_CLEAR_MOVES = [
  "before they act on it, name what is actually in front of them rather than what they hope is there: ask the plain question out loud and wait for the answer, look at what the person or the situation is actually doing rather than at what was said, and get the one detail nobody has confirmed checked before the decision is made",
  "have them separate what they know from what they have been told: the facts they could write down, the part they are assuming, and the one question that would settle it — and ask that question before anything is agreed",
  "have them look at the behaviour rather than the words: what the person has actually done this month, what the paperwork actually says, and whether the kind thing was ever followed by anything",
  "have them check the one detail everybody has been polite about: the date, the figure, the name on the agreement — read out loud rather than remembered",
  "have them put the decision off until they have seen the thing itself rather than the description of it: the actual account, the actual room, the actual reply",
];

// How the day's caution is introduced in the notes. Left to itself the note said
// "Watch: ...", and because that label is the same in every note on every day,
// every reading in every language opened its warning sentence with the same two
// words — which is the first thing a member notices when two mornings are read
// side by side. The frame is drawn per chart and per day, and no longer reads as a
// label to be lifted.
export const CAUTION_FRAMES = [
  "One thing to step around today:",
  "The day's snag, worth getting ahead of:",
  "What can trip them up:",
  "Where today gets sticky:",
  "The one thing to do differently:",
  "The friction to expect:",
  "The catch in the day:",
  "What is worth handling early:",
];

// The quiet heart, worded five ways. A day with nothing pressing on the love life
// used to hand every member the same sentence about it, which meant the closing
// paragraph of every such reading was identical.
export const LOVE_QUIET_NOTES = [
  "Nothing today is pressing on the love life: no heat, no friction and no demand. If there is something to say to someone, say it for its own sake rather than waiting for the day to ask for it.",
  "The heart has no weather of its own today. Whoever is close to them is close to them on the ordinary terms of any other day, and the friendly thing done for no reason is the day's one move.",
  "Nothing is being asked of the love life today — no decision, no repair, no declaration. A plain hour with someone they like is the whole of what the day offers there.",
  "The day has nothing to say about love, which is its own kind of quiet: nobody is drifting, nothing needs settling, and the small kindness they feel like offering is worth offering anyway.",
  "Love is neither favoured nor tested today. The person who matters is where they were yesterday, and the only thing worth doing there is the ordinary thing they would have done regardless.",
];

// The day a genuinely good idea arrives. An easy contact — a conjunction, a
// sextile or a trine — to natal Sun, Jupiter or Neptune is not another small
// opening: it is the day handing the member something that moves the whole
// board. The brief says so plainly, as the day's good news, and gives them the
// move that takes it before the day is out.
export const BRIGHT_IDEA: Record<string, { fields: string[]; moves: string[] }> = {
  Sun: {
    fields: [
      "their own path and the light they are seen in: who they are being asked to be, and the version of themselves they have kept putting off becoming",
      "their own ground: the thing they know about themselves that the room has not been told yet, and the moment to say it plainly",
      "how they are met when they walk in: the credit they have been leaving on the table, and the ask they have been shrinking while writing it",
    ],
    moves: [
      "write the idea down the moment it arrives — the note on the phone, the voice memo in the car — and act on the smallest piece of it before the day ends: the call, the first page, the one enquiry sent tonight",
      "say the idea out loud to the one person who can act on it — the colleague in the next room, the friend who knows the field, the client already waiting on an answer — and do it before the day is out rather than after it has cooled",
      "start the thing in the smallest shape it can take tonight: the first paragraph, the single page, the message asking whether it is possible at all — and leave the rest for tomorrow",
    ],
  },
  Jupiter: {
    fields: [
      "growth, and the invitation that opens more than it costs: the chance to learn, travel or pitch something bigger, or to say a whole-hearted yes to someone who is offering more than they realise",
      "the door that is open wider than they expected: the yes that was going to take months, the favour they had written off, the room they assumed they were not in",
      "more rather than better: the version of the plan, the trip or the ask that is a size bigger than the one they had settled on",
    ],
    moves: [
      "say yes to the invitation while it is still live, ask for the larger version of what is on offer, and put the idea in front of the one person who can act on it rather than keeping it warm in a drawer",
      "take the invitation at face value and answer today: the date, the trip, the course, the meeting — book it or say yes out loud, and let the details be sorted afterwards",
      "ask for more than you were going to: the bigger room, the longer booking, the better rate, the second day — and ask in the same conversation rather than in a polite email next week",
    ],
  },
  Neptune: {
    fields: [
      "their imagination: the picture, the design, the story, or the kind thing they have been circling for months and have not yet made real",
      "the thing they can see perfectly in their head and have never once shown anybody",
      "the quiet, good idea they keep dismissing as too soft to matter, and the person it would genuinely help",
    ],
    moves: [
      "get the idea out of their head and into something they can look at today — the sketch, the draft, the paragraph, the voice note — and show it to one person rather than perfecting it alone",
      "make the picture real in the smallest visible way today: the drawing, the sample, the mock-up, the two lines of the story — and put it where somebody else will see it",
      "do the kind thing they have been circling: the message, the offer, the visit, the small gift — made concrete today rather than meant",
    ],
  },
};

// How the day's good news arrives, body by body. The wording of the opening
// follows whatever is carrying it: the Moon's own reading is the longer one in
// moonPraxis.ts, where it changes with the natal point it lands on and the aspect
// it meets it with, and Fast's is in fastPraxis.ts. This table covers the rest,
// so the brief never inflates a warm passing opening into a game changer.
export const OPENING_VOICE: Record<string, { arrivals: string[] }> = {
  Sun: {
    arrivals: [
      "it arrives as confidence: the day puts them in the light, so what they say carries further than they expect and the right person is more likely to listen",
      "it arrives as being seen: the room is more willing than usual to take them at their word, so the thing they have kept quiet about is worth saying out loud",
      "it arrives as a straight invitation to be counted: the room is asking, and the answer they give today is the one that stands",
      "it arrives as permission: the thing they have been treating as presumptuous is, today, simply the next step",
    ],
  },
  Moon: {
    arrivals: [
      "it arrives as a mood rather than a plan — a felt sense that the moment is right, real but passing, which is why it has to be acted on while it is still felt",
      "it arrives as a wave of good feeling about someone or something — warm, quick, and easy to talk themselves out of, so it is worth acting on inside the hour rather than the week",
      "it arrives as a passing warmth that will not survive being reasoned with, so the hour it is felt in is the hour to use",
      "it arrives as an unearned good mood about one specific thing, and it is real enough to act on today",
    ],
  },
  Mercury: {
    arrivals: [
      "it arrives in words: the sentence that suddenly lands, the message that almost writes itself, the question that finally gets a straight answer",
      "it arrives in a conversation: the call that clears the backlog, the reply that comes back warmer than expected, the detail confirmed at last",
      "it arrives in a sentence that comes out right the first time, without the three rehearsals it usually takes",
      "it arrives in someone else's answer: the reply that lands sooner and warmer than they were braced for",
    ],
  },
  Venus: {
    arrivals: [
      "it arrives as warmth between people: an easier yes, a kinder exchange, something worth having offered without being asked for",
      "it arrives as a softening in the room: the apology that goes better than it should, the invitation accepted, the price agreed without a fight",
      "it arrives as an easier yes than they had prepared themselves for",
      "it arrives as an ordinary kindness offered before anyone asked for it",
    ],
  },
  Mars: {
    arrivals: [
      "it arrives as nerve: the moment they can simply do the thing instead of planning it, with the strength in them to carry it through",
      "it arrives as plain readiness: the body willing before the mind has finished arguing, which is the moment to begin rather than to prepare",
      "it arrives as the plain ability to begin without the usual argument with themselves first",
      "it arrives as the momentum of one thing already moving, which is worth riding rather than redirecting",
    ],
  },
  Fast: {
    arrivals: [
      "it arrives quickly and does not stay — a genuine opening on the table now and gone by tomorrow if it is left there",
      "it arrives in a short stretch of the day: an answer comes back faster than expected, and the step after it has to be taken straight away",
      "it arrives as an answer that comes back within the hour and has to be acted on while it is warm",
      "it arrives in a short stretch of the day that will not come round again",
    ],
  },
};

// The moment a body's day actually looks like, in a life.
//
// This is the layer that decides whether the brief sounds read for the member or
// written for anybody. The praxis tables above say what a body asks of a person
// in the abstract ("say the warm thing out loud", "put the restlessness into your
// body") and a writer handed only that produces advice that fits every reader on
// earth — which is exactly what the member hears as generic. So every note now
// carries one named moment: a person, an object, a time of day, a room, small
// enough to recognise in the first second of reading.
//
// They are picked per contact, not per body, so two members reading on the same
// morning — same sky, same bodies, same aspects — are handed different moments,
// because the moments follow what the contact lands on and which room of their
// own chart it falls in.
export const BODY_SCENES: Record<string, { hard: string[]; soft: string[] }> = {
  Sun: {
    hard: [
      "the moment they are about to explain themselves a third time to someone who decided before they started",
      "the ask they shrink while writing it, until their own name in the line reads like an apology",
      "the meeting where they nearly let a good idea be credited to whoever speaks next",
      "the sentence they rehearse in the car and then leave out of the meeting entirely",
      "the apology they add to the top of a message that had nothing to apologise for",
      "the decision they hand to someone else rather than be the one who chose",
      "the doorway where they wait to be welcomed in before saying why they came",
      "the hour they spend making themselves smaller than the room they are standing in",
      "the no they do not say, and the afternoon it costs them afterwards",
    ],
    soft: [
      "the yes that arrives on the first ask because they finally said it plainly, once",
      "the introduction where they say what they actually do now rather than what they used to",
      "the credit they take out loud instead of handing it to the room",
      "the room where they say their own name first rather than waiting to be asked",
      "the work they sign rather than quietly hand over to whoever is nearer the front",
      "the doorway they walk in at their own pace instead of at the room's",
      "the price they say out loud without softening it on the way",
      "the invitation they answer for themselves rather than passing to someone bolder",
      "the first line of the proposal, written before anyone asked to see it",
    ],
  },
  Moon: {
    hard: [
      "the small thing that lands harder than it should, and the hour it takes to see it for what it is",
      "the reply written twice and never sent, because it is late and the mood is loud",
      "the evening that arrives with the fridge half empty and everyone tired, including them",
      "the hour when everything feels like too much and the only real problem is that nobody has eaten",
      "the message they read three times looking for a second meaning that is not there",
      "the night they take the day's mood to bed and lie awake running it again",
      "the afternoon they decide something permanent about a feeling that will have moved by dinner",
      "the tired answer given to a question that deserved a proper one",
      "the silence they fill with a purchase, and the parcel arriving on Tuesday",
    ],
    soft: [
      "the kitchen where the day finally gets talked about properly, over something warm",
      "the message from the person who always steadies them, arriving the day they needed it",
      "the bed made early and the phone left in the other room",
      "the slow morning where they finally eat something sitting down",
      "the friend who rings without being asked on the day it was needed",
      "the early night taken on purpose rather than collapsed into",
      "the table set for the two of them and nothing else planned",
      "the hour spent doing nothing useful in the room they like best",
      "the washing up done with the radio on and nobody talking",
    ],
  },
  Mercury: {
    hard: [
      "the reply dashed off in a car park and read back later with a wince",
      "the number said out loud before it was checked, in a meeting already moving on",
      "the form half-filled on the kitchen table since Tuesday, one field short of finished",
      "the appointment made for the wrong week and only noticed at the door",
      "the question they answer too quickly because someone was waiting for it",
      "the paragraph rewritten four times for a reply that needed one line",
      "the short message read in the harshest available tone before the facts arrive",
      "the message forwarded to the wrong person, and the minute after it is sent",
      "the third version of the same email, each one further from what they meant",
    ],
    soft: [
      "the ten-minute call that clears three weeks of back-and-forth",
      "the two-line message that finally gets a straight answer",
      "the note written before the appointment, so nothing gets lost at the desk",
      "the small call made in two minutes after a week of avoiding it",
      "the confirmation sent in one line that ends the whole back-and-forth",
      "the question asked plainly and answered just as plainly",
      "the list written on paper rather than carried in the head",
      "the explanation given once, properly, instead of three times vaguely",
      "the arrangement confirmed out loud while both of them are still in the room",
    ],
  },
  Venus: {
    hard: [
      "the price they agree to so the room stays comfortable, and how it feels by the weekend",
      "the present bought in a hurry that says nothing about who the person actually is",
      "the old photo, the old number, the reopening they have been circling all week",
      "the evening they agree to that they already know they will want to leave early",
      "the compliment softened into a joke as it leaves their mouth",
      "the round they pay for rather than say what the money is actually about",
      "the yes given to keep the peace, and the three weeks it costs them afterwards",
      "the thing they say they do not mind, said in the tone that shows they do",
      "the discount they accept for something they were proud of",
    ],
    soft: [
      "the small beautiful thing they finally put in the house, because they live there",
      "the thank-you said out loud instead of assumed",
      "the treat they actually chose, eaten slowly, with nobody doing the arithmetic",
      "the gift chosen because it is theirs rather than because it was on offer",
      "the price said out loud without a discount attached to it",
      "the hour given to something that is only for pleasure and nobody's benefit",
      "the affection offered first, in the ordinary middle of the day",
      "the thing they keep because it is good, not because it was expensive",
      "the evening made lovely on purpose, and the small bill that follows it",
    ],
  },
  Mars: {
    hard: [
      "the message typed at midnight and sent before sleep could argue with it",
      "the repair done fast with the wrong tool, while the kettle is still on",
      "the corner taken at speed on the way to somewhere they are already late for",
      "the task forced through at the end of the day when the body had already stopped",
      "the cupboard door, the wet floor, the thing walked into in a hurry",
      "the question asked twice, sharper the second time, because the answer was slow",
      "the frustration aimed at whoever happened to be standing nearest",
      "the stair taken two at a time with an armful of things",
      "the sentence that ends a conversation they did not want to have anyway",
    ],
    soft: [
      "the hard task done first, while the house is still quiet",
      "the walk that burns off the argument before anyone else gets home",
      "the thing they have been circling for a month, done in one clean hour",
      "the first twenty minutes of the morning given to the job they have been avoiding for weeks",
      "the errand run on foot because the weather made the walk the point of it",
      "the disagreement settled in the gym rather than at the kitchen table",
      "the heavy thing carried in one trip because they were ready for it",
      "the physical job done early, before the day had a chance to ask twice",
      "the effort spent on the thing that will still be standing next month",
    ],
  },
  Fast: {
    hard: [
      "the keys, the wallet and the door checked twice on the way back in",      "the last email of the day, sent at the exact moment their attention had gone",
      "the thing read once and sent before anyone read it twice",
      "the appointment arrived at with the wrong details in hand",
      "the answer given before the question had finished, in a meeting already moving on",
      "the bag, the badge, the charger left behind at the desk",
      "the shortcut that adds twenty minutes to the journey",
      "the decision made in the doorway while looking for the keys",
      "the two minutes spent hunting for the thing they were holding",
    ],
    soft: [
      "the errand that takes ten minutes because they stopped deciding and went",
      "the small thing finished in one go, before it can start living on the list",
      "the message sent in one go rather than drafted three times over",
      "the small job done on the way past instead of added to the list",
      "the queue that moves because they were ready before it formed",
      "the reply that comes back in minutes because the ask was short and clear",
      "the quick favour done now rather than promised for Thursday",
      "the thing carried out to the car in one trip",
      "the form completed while the page was still open",
    ],
  },
  // The two slow bodies. Their contact is the season rather than the day, so the
  // moment they are shown in is a weeks-long one: the form, the promise, the
  // unfinished thing, or the room where they are still the beginner.
  Saturn: {
    hard: [
      "the form that has been sitting half-finished since the spring, and the afternoon it finally gets done",
      "the promise made in a tired week that is now costing more than it did when they agreed to it",
      "the third week of carrying something that was never handed to them in the first place",
      "the renewal that takes the money on Friday whether or not it was meant",
      "the favour done so long ago that nobody, including them, remembers asking for it",
      "the evening given to paperwork instead of to the people waiting in the next room",
      "the deadline they agreed to before they knew what the year would look like",
      "the thing they keep meaning to sort out, now in its second year on the list",
      "the responsibility they picked up in one tired moment and have not put down since",
    ],
    soft: [
      "the quiet hour put into the thing nobody will congratulate them for, and how solid it looks afterwards",
      "the small commitment made and actually kept, a month after it was made",
      "the paperwork finished properly the first time, and the free evening it buys them",
      "the month-old promise kept without anyone noticing it was kept",
      "the account settled properly, once, and the quiet that follows",
      "the small thing done weekly rather than perfectly",
      "the limit held kindly and held anyway",
      "the boring task begun before it was urgent and finished before it was late",
      "the decision taken slowly and then not revisited",
    ],
  },
  NorthNode: {
    hard: [
      "the room where everybody else knows the shorthand and they are still asking the obvious question",
      "the invitation to try something they have never done, and the familiar excuse arriving right on time",
      "the old conversation they could have word for word in their sleep, offered to them again",
      "the new system they are using the long way round because they have not asked how it works",
      "the question they nod along to and look up afterwards, alone",
      "the role they keep playing in the group because it is the one they are known for",
      "the beginner's mistake that arrives as proof they should not be there at all",
      "the familiar seat taken again, out of habit rather than preference",
      "the introduction they get through without saying what they are actually learning",
    ],
    soft: [
      "the first time they say 'I'm new to this' out loud instead of pretending",
      "the small yes to something unfamiliar that costs them an hour and pays back a month",
      "the question they have been too embarrassed to ask, asked, and answered kindly",
      "the first attempt made in front of someone rather than practised alone",
      "the introduction where they say they are learning this rather than that they know it",
      "the class, the group, the room where everyone is a beginner alongside them",
      "the new route home taken because the old one had stopped being interesting",
      "the email to the person they assumed was out of reach, answered the same day",
      "the thing tried once, badly, and enjoyed anyway",
    ],
  },
};

// Two members reading on the same morning are handed the same sky and often the
// same notes — two charts born on the same date genuinely are touched the same
// way — and what they then notice is not the advice but the shape of the brief.
// Every brief opened by naming the day, warned in the middle and closed on the
// heart, and every brief drifting into the same handful of lines ("while the
// window is still open", "smooth over a feeling", "revisit rather than restart"),
// reads as one brief written for two people.
//
// So the shape and the vocabulary are handed out per chart, not per day: this
// member's brief opens one way, closes another, and is told to avoid a different
// set of the lines the family drifts into. Same substance where the sky is
// genuinely the same, and no two mornings worded alike.
export const OPENING_MOVES = [
  // Opens are all compatible with the rule that the day's opening leads: they
  // change how the first sentence is built, never what stands first in it.
  "Open inside the moment rather than above it: the person, the room or the object in the first six words, and the day's opening arriving inside that scene rather than announced before it.",
  "Open on the day's opening said as a flat ordinary fact — what is available today, and what to do with it — and put the warmth into the second sentence instead of the first.",
  "Open by naming what the member already has in their hands today: the draft, the question, the half-made plan, the unanswered message. Say what the day makes easier about that thing.",
  "Open on the two moves the opening asks for, said as instructions rather than as encouragement: do this, then do that.",
  "Open with the day's opening and the one thing that will get in its way side by side, so both are on the page in the first breath.",
  "Open by saying plainly what the day is giving them and what it is not — the one thing that is easier today, named, with no build-up at all.",
  "Open on the smallest piece of the opening and let the rest arrive later: one action, in the first sentence, plainly.",
  "Open by naming the part of the day the opening belongs to — the morning, the phone call, the lunch hour — and put the move inside it.",
  "Open on what they would regret more if the day went by unused: one concrete thing, said as a fact rather than as a forecast.",
  "Open by handing them the move first and the reason second: do this, because the day makes it easy.",
];

export const CLOSING_MOVES = [
  "Close on the plain sentence they could say out loud to the person in front of them, and stop there: no line about the day after it.",
  "Close inside the moment itself, leaving the last word to them rather than to the advice.",
  "Close by handing the heart one small thing to do tonight rather than one way to feel.",
  "Close warmly but flatly: one ordinary sentence about the two of them, with no flourish and no summary of what went before.",
  "Close by naming what not to say, or what not to decide yet, so the last line protects them rather than encourages them.",
  "Close on what the evening can hold at its own size — the hour, the meal, the call — and let the brief end there.",
  "Close by leaving the heart with one plain sentence they could say tonight, and stop before explaining why it matters.",
  "Close on the smallest thing that would make the evening feel like their own, and let the brief end there.",
  "Close on what is already good between them rather than on what to do about it.",
  "Close on the one thing not to spend the evening deciding.",
];

// The lines this brief family drifts into on its own. They are not wrong; they
// are true of anybody, which is the whole problem. The whole list is enforced in
// code when a finished brief is read back — and the three drawn for a chart are
// NOT printed to the writer, because a line shown to it is a line taught to it:
// the briefs that kept returning with these sentences were being handed them here.
//
// Deliberately absent: the "window" metaphor, and the lines the praxis notes
// themselves used to carry. Naming a phrase in the instructions teaches it as
// surely as it forbids it, and the briefs that kept coming back with "while the
// window is still open" were being taught it here. The word is banned outright in
// the prompt, and every variant of it is caught in code when the brief is read
// back — so it is enforced without ever being shown.
export const STOCK_PHRASES = [
  ["the day leans", "the heart leans", "walking over familiar ground"],
  ["channel your restlessness", "your read of this situation is sound", "a new version of yourself"],
  ["keep a copy of your important files off your main device", "step into a new version of", "the day has other plans"],
  ["make the most of the day", "leave the big decisions for tomorrow", "keep your rhythm steady"],
];

// Where in a life it happens. The house a body passes through is the member's own
// — it comes from their birth time — so the same sky lands in different rooms for
// different people. These are those rooms made concrete.
export const HOUSE_SCENES: Record<number, string> = {
  1: "the doorway: the first two minutes of a room, and what their face does in it",
  2: "the bank app, the invoice at the bottom of the inbox, the price they agreed to out loud",
  3: "the group chat, the sibling on the phone, the short drive to the shop",
  4: "the kitchen table, the family call on Sunday, the room they come back to",
  5: "the evening out, the joke that lands, the thing they make for the pleasure of it",
  6: "the desk, the inbox, and the small upkeep that keeps everything else running",
  7: "the two of them, and the thing that has been left unsaid between them",
  8: "the shared account, the repayment, the conversation that has not been had out loud",
  9: "the trip being planned, the course, the question of what any of it is for",
  10: "the meeting, the pitch, the piece of paper that carries their name to strangers",
  11: "the group of friends, the invitation, the plan that needs other people's calendars",
  12: "the quiet hour before anyone else is up, and what they do with it",
};

// The heart's moments. The love paragraph is a third of the brief and the place a
// writer's stock phrasing shows first, so it is given the same treatment: the
// moment it belongs to, named, rather than the maxim it comes wrapped in.
export const LOVE_SCENES: Record<string, { hard: string[]; soft: string[] }> = {
  Moon: {
    hard: [
      "the small silence read as a rejection, and the evening spent testing instead of asking",
      "the tired evening where a short answer sounds like a verdict, and the hour it takes to see it as tiredness rather than distance",
      "the message left unanswered for an hour, and the story built on top of it before anyone has said a word",
      "the question 'are you alright?' answered with 'fine', and the two of them letting it stand",
      "the evening when one of them is running on four hours of sleep, and the short tone that gets read as something else entirely",
      "the kitchen at nine at night, one of them washing up in silence because asking for the hug outright felt like too much",
    ],
    soft: [
      "the sofa, the two of them, the film nobody is watching",
      "the kitchen at the end of the day, both of them talking over the cooking",
      "the call that runs long because neither of them wants to hang up first",
      "the bed made early and the phone left on the other side of the room",
      "the message that arrives mid-afternoon from the person who always steadies them",
      "the shared plate and the hour nobody planned anything in",
    ],
  },
  Venus: {
    hard: [
      "the unspoken thing sitting between them at dinner, getting heavier with every polite question",
      "the evening where the affection is offered and never named, and both of them wait for the other to say it",
      "the money-and-love conversation put off for the third week running and dressed up as tiredness",
      "the present bought on the way home rather than thought about, and the face it lands on",
      "the yes given to keep the evening pleasant, and the Sunday hour when it stops being pleasant",
      "the compliment turned into a joke before it lands, because saying it straight felt like too much",
    ],
    soft: [
      "the message sent first for once, and the reply that comes back warm",
      "the evening planned without checking who owes whom, and the ease it brings",
      "the small generous thing done without being asked, and the thank-you that follows",
      "the table set properly for the two of them on an ordinary Tuesday",
      "the thank-you said out loud instead of assumed, in the middle of an ordinary hour",
      "the price said clearly and paid happily, with nobody doing the arithmetic afterwards",
    ],
  },
  Mars: {
    hard: [
      "the argument that arrives out of nowhere at ten at night, when what they wanted was something else entirely",
      "the reply sent while still cross, and the hour afterwards spent wishing it had waited",
      "the chase after an answer that would have come on its own by morning",
      "the door closed a little harder than it needed to be on the way out",
      "the same disagreement circled for the third evening, each of them waiting for the other to soften first",
      "the message typed at midnight and still in the drafts by morning, which is where it should stay",
    ],
    soft: [
      "the invitation made plainly, and the yes that follows without a game",
      "the evening proposed in one sentence rather than three hints, and the good night that comes of it",
      "the honest sentence about wanting someone, said early and simply",
      "the walk taken together after dinner because the weather made it easy",
      "the first move made without rehearsal: the call, the ask, the hand held out",
      "the plan for the weekend made then and there rather than drifted towards",
    ],
  },
};

// The heart's advice, worded three ways. Two members can be handed the very same
// love contact — the same body on the same point of two charts born on the same
// day — and the day's point stays the same for both; what must not be the same is
// the sentence the writer is given, because that is the sentence that reaches both
// briefs in the same words. So the heart's line is drawn per chart.
export const LOVE_MOVES: Record<string, string[]> = {
  hard: [
    "so the brief asks them to say the unspoken thing plainly and kindly, in a sentence they could actually say out loud today",
    "so the brief has them put the thing between them into words early and without an accusation, rather than after the day has decided it for them",
    "so the brief asks them to renegotiate the matter out loud instead of holding it politely for another week",
    "so the brief has them say the plain sentence about what they want from the other person, today, without building a test around it",
    "so the brief asks them to put the thing that has been circling into one honest sentence, said to the other person's face rather than into a message",
    "so the brief has them choose the quieter version of the same conversation: fewer words, said earlier in the day rather than at the end of it",
  ],
  soft: [
    "so the brief asks them to give the warmth first and name it while they do, rather than waiting to be met halfway",
    "so the brief has them say the affectionate thing in plain words today, so the other person is not left to guess at it",
    "so the brief asks them to make one small real move towards the person they love, in the ordinary hour they actually have",
    "so the brief has them say the warm thing and let it be heard rather than assumed, in the hour the two of them are already spending together",
    "so the brief asks them to make one small plan for the two of them and keep it, rather than waiting for a better week",
    "so the brief has them give the affection first and name it as they do, so the other person is not left to work it out afterwards",
  ],
  close: [
    "so the brief asks them to say the affectionate thing plainly, for its own sake rather than because the day asked for it",
    "so the brief has them take one plain step towards the person in front of them, and leave it at that",
    "so the brief asks them to name what they want from the person they are close to, in one sentence, warmly",
    "so the brief has them say the affectionate thing plainly and then leave it alone, without checking how it landed",
    "so the brief asks them to give the person in front of them the ordinary hour rather than a speech",
    "so the brief has them name one specific thing they appreciate out loud today, rather than something general",
  ],
};

// The ordinary kindness of a day with no love weather at all. The quiet heart
// used to be handed one sentence saying that nothing was happening and nothing
// else, which left the writer with no scene to write and produced a maxim about
// how the heart feels — the same shape of sentence, nearly the same words, in
// every quiet reading, including two written for charts ten years apart. These are
// real moments of affection that need no reason, so the closing paragraph can name
// one and leave it there.
export const LOVE_QUIET_SCENES = [
  "the coffee made for someone else before they asked for it",
  "the message answered at last for the friend who wrote on Sunday",
  "the call to the parent who would be glad of twenty minutes of nothing in particular",
  "the two of them at the table with nothing to sort out, which is worth noticing out loud",
  "the small errand run for someone else on the way past, unasked",
  "the thank-you said out loud for the ordinary thing they do every week without being told",
  "the cup of tea taken to the other room mid-evening, for no reason at all",
  "the two minutes spent asking the person they live with how the day actually went, and waiting for the answer",
];

// ── WORK AND INCOME ──────────────────────────────────────────────────────────
//
// The money note is read from real aspects and nothing else. Two targets: the
// natal Venus (where a person's price, their earning and what they are worth to
// the people who pay them are held) and the cusp of the natal second house (the
// room their income actually arrives in). A body merely passing through the
// second house is not a contact and earns no money note at all: no measured
// aspect, no sentence.
//
// What that note says is work and income only, in the everyday terms of a day
// that has money in it: the invoice, the rate, the quote, the follow-up, the
// extra hours, the paid thing finished. It is deliberately NOT about wealth,
// investment, credit, borrowing or anything a person could act on as a financial
// decision, and it never predicts what will be earned — no figure, no promise, no
// forecast. Whatever the day is asking, it is asking about the ordinary work of
// earning it, said the way a friend with a wage and a deadline would say it.
//
// These lines are private shorthand for the writer. None of them reaches the page
// in these words, and none of them is ever named to the member as coming from
// anything at all.
export const MONEY_PRAXIS: Record<string, { field: string; do: string; watch: string; hard: string; soft: string }> = {
  Sun: {
    field: "how visible their work is, and whether the credit for it reaches the person who pays",
    do: "put their name on the work they have already done and say plainly what it is for, in daylight rather than in a hint",
    watch: "letting a good piece of work be credited to whoever speaks next",
    hard: "the ask is worth making today, said once and calmly, in figures rather than in feelings",
    soft: "a good day to put a finished piece of work in front of the person who can pay for it",
  },
  Moon: {
    field: "what they need to feel secure about money, and the mood that decides what they spend",
    do: "read the actual figures before deciding anything — the balance and the week ahead — and then do the one small paid thing that has been waiting",
    watch: "spending to settle a feeling, and reading a low mood as evidence about what their work is worth",
    hard: "money looks worse today than it actually is: go by the figures rather than the feeling, and decide nothing about work or income while the mood is loud",
    soft: "an easier day than most for the money side of things: the invoice, the ask and the arrangement go down more kindly than expected",
  },
  Mercury: {
    field: "the words the money is carried in — the quote, the invoice, the follow-up, the figures on the page",
    do: "send the quote, the invoice or the follow-up today, and put the number in writing rather than saying it once out loud",
    watch: "a figure sent before it was checked, and a short reply about money read in the harshest available tone",
    hard: "read the figures back before they go out, and confirm the amount in writing rather than in a phone call nobody can check",
    soft: "the paperwork moves: the invoice, the quote and the ask all land better in writing today than they usually do",
  },
  Venus: {
    field: "what they are worth to the people who pay them, and whether they say the price out loud",
    do: "say the rate they actually want rather than the one they were braced to accept, and put a value on the work already done",
    watch: "agreeing to a lower price to keep the room comfortable, and paying for something to quiet a mood",
    hard: "the money conversation wants having today, plainly and without an apology: the number, said once, kindly",
    soft: "an easier day than most for the price, the invoice and the ask — say it while the room is warm rather than next week",
  },
  Mars: {
    field: "the push behind the earning: the extra hours, the chasing of what is owed, and the nerve to ask for it",
    do: "put the day's extra pace into the work that actually pays, and chase the one payment or yes that has gone quiet",
    watch: "heat in a money conversation: the demand that arrives sharper than it was meant, and the message about money sent while cross",
    hard: "do not chase the money in temper: make the one clean request in writing today and leave it there",
    soft: "clean, confident earning: the hard task, the pitch and the ask all better done in one go than negotiated at length",
  },
  Jupiter: {
    field: "what is being offered to them in work and income that they have not asked for yet, and whether they are willing to be seen wanting it",
    do: "put the finished thing in front of the person who can say yes, and name the arrangement they actually want rather than the one they think is safe to ask for",
    watch: "counting an offer as income before it is agreed, and growing the plan faster than the work underneath it",
    hard: "the opportunity is real but larger than the step they can take today: ask for the smaller version that can start now, and let the bigger one be earned",
    soft: "a good day to ask for more — the introduction, the bigger piece of work, the clearer arrangement — plainly, once, and to the person who decides",
  },
  Saturn: {
    field: "what the work has to hold for years rather than for a day: the rate they will live on, the commitment, the structure under the income",
    do: "do the responsible money thing properly, once: the form, the renewal, the agreement, the figure written down",
    watch: "carrying a commitment that no longer pays, and calling the weight of it discipline",
    hard: "the arrangement has been heavier than it looks for weeks: name the one figure or commitment that genuinely has to be settled, and put the rest down for now",
    soft: "quiet solidity: the rate agreed now holds — make the agreement, keep it, and let it be unglamorous",
  },
  NorthNode: {
    field: "where the earning is still new to them: the work they are learning, the room where they are the beginner, the rate they have not yet dared to say",
    do: "take the new paid step once — the enquiry, the pitch in the room where they are newest, the rate they have never asked for before",
    watch: "retreating to the work that is familiar and pays less because it is familiar",
    hard: "the pull back to the old, comfortable way of earning is strong today and it is not evidence about the new one: keep the step small and take it anyway",
    soft: "the new work opens more easily than they expect: send the enquiry while the yes is still cheap",
  },
  Fast: {
    field: "the speed of the earning: the job finished at a run, the invoice out before the day ends",
    do: "finish the one paid thing that is nearly done, and get the paperwork out of the door today",
    watch: "rushing an invoice, a figure or a quote and having to do it twice — the detail that comes back tomorrow",
    hard: "read every number twice before it goes out: the day rewards slowing down on anything with a figure in it",
    soft: "quick, light and productive: the small job, the form completed, the short piece of paid work finished in one go",
  },
};

// The everyday shape a money moment takes. Drawn per chart and per day rather
// than per body, because the work of earning looks much the same whichever body
// is standing on the money of the chart — what varies is whose day it is. Named
// concretely enough to recognise in the first second of reading, and never handed
// over as a sentence to put on the page.
export const MONEY_SCENES = [
  "the invoice that is finished and still sitting unsent",
  "the rate they keep rounding down when they say it out loud",
  "the message from the person who asked what it would cost, still unanswered",
  "the extra hours already worked and not yet written down anywhere",
  "the payment that is a fortnight late, and the one sentence that has to chase it",
  "the small piece of work finished properly, and the moment to say it is done rather than to keep polishing it",
  "the figure they check twice before it goes out with their name on it",
  "the enquiry they were going to answer tomorrow morning",
  "the work they would happily do for nothing, being asked to be paid for at last",
];