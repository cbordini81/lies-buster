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
    watch: "spending to smooth over a feeling, and agreeing to something to keep the peace that you will resent by Thursday",
    hard: "a relationship or a budget is asking to be renegotiated plainly rather than quietly endured",
    soft: "ease in love, money and beauty: a good day to give, to ask, to celebrate, to make things look right",
  },
  Mars: {
    field: "drive, courage, temper and heat",
    do: "put the day's restlessness into your body — walk, train, lift, or march through the tedious task and finish it",
    watch: "haste and friction: the wheel (speed, distance, the phone), the stove, iron, kettle and hot water, sharp tools, stairs, a rushed repair",
    hard: "tempers shorten quickly — do not pick the fight, do not answer the bait, and slow down at every tool and every wheel",
    soft: "clean, confident action: start the hard task, keep the appointment, make the physical effort pay",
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
  1: "yourself: the body, energy, appearance and the way you are met",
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
  Venus: "an old affection or an old price resurfaces: revisit rather than restart, and do not settle anything about money or love today that you would not settle tomorrow",
  Mars: "the drive turns inward and the engine sputters: do not force progress, do not corner anyone, and give the frustration somewhere physical to go",
  Fast: "the pace drops and doubles back, so one step will have to be done twice: leave room for it and do not berate yourself for it",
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
    watch: "smoothing a feeling over with a purchase, or agreeing to something in love that you will resent by the weekend",
    hard: "love is asking to be spoken about plainly rather than quietly endured — say the unspoken thing, kindly and without an accusation",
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