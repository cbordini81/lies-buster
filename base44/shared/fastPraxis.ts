// fastPraxis.ts — asteroid 27719 Fast, natal point by natal point.
//
// Fast is the small body the daily brief watches for speed itself: the day's
// pace, the hurry, the quick reflex, the thing done before it was thought
// through. On its own it says nothing; it takes its whole meaning from the natal
// point it touches, because a hurry in the mind is not the same thing as a hurry
// in love, in money, in duty or in the body.
//
// Read as astrology: Fast on a natal point accelerates that point. On the easy
// aspects it is useful quickness — the errand, the favour, the small thing
// finished in one go. On the hard aspects it is the mistake made at speed: the
// words fired off, the fast yes, the thing signed before it was read, the body
// hurried past its own limit. It also doubles back, and a retrograde Fast means
// the same step done twice, which is why its retrograde reading sits with the
// other bodies.
//
// Everything here is ordinary language: the reading never names the asteroid.

export type FastEntry = { field: string; do: string; watch: string; hard: string; soft: string };

export const FAST_TO_NATAL: Record<string, FastEntry> = {
  Sun: {
    field: "how fast they move as themselves: the impulse to get on with it, be seen doing it, and be done",
    do: "use the acceleration on one thing that deserves it, and then stop rather than finding a second thing to run at",
    watch: "rushing their own decisions because standing still felt like being left behind",
    hard: "the day punishes speed about themselves: do not announce, apply for or accept anything important in a hurry",
    soft: "quick confidence works today: make the approach now rather than leaving it until next week",
  },
  Moon: {
    field: "the pace of their mood and their needs — a day already moving faster than they can digest",
    do: "keep one slow thing in the day on purpose: a proper meal, a real conversation, the ten minutes of nothing",
    watch: "eating, sleeping and answering everyone on the move, and calling the result tiredness",
    hard: "the hurry is eating the rest they needed: say no once today and slow the evening down deliberately",
    soft: "the mood clears quickly today: do not build a case out of a passing feeling",
  },
  Mercury: {
    field: "speed in words and messages: the fast answer, the quick reply, the thing sent before it was read",
    do: "send the short version, and read it once before it goes — the brief message is the one that lands",
    watch: "typos, the wrong recipient, and the reply written while irritated and sent while pleased with it",
    hard: "words fired off at this speed will need apologising for tomorrow: write it, wait, then decide whether to send it at all",
    soft: "quick thinking pays: the enquiry, the question, the two-line note that finally gets a straight answer",
  },
  Venus: {
    field: "speed in affection and money: the fast yes, the quick purchase, the arrangement made before the diary was checked",
    do: "take the quick opening in love or in money — the short call, the small yes — and hold anything expensive overnight",
    watch: "agreeing quickly to spend, give or promise more than they meant to",
    hard: "do not sign, promise or buy in this hurry: the fast yes is the expensive one",
    soft: "warmth is quick and easy today: say it now, before the moment closes",
  },
  Mars: {
    field: "speed and heat together — the fastest and most accident-prone pairing of the day",
    do: "put it where it belongs: the physical effort, the tedious task done at a run, and then stop and let the body cool",
    watch: "the wheel, the tool, the flame, the hot water, and anything else done while hurrying",
    hard: "slow down everywhere: leave earlier, drive to the limit and not over it, and keep the hands calm around edges and heat",
    soft: "the quick, clean action: the thing they have been putting off gets finished in one go",
  },
  Jupiter: {
    field: "the fast promise and the quick enthusiasm",
    do: "take the small opening quickly, and keep the promise small enough to keep",
    watch: "saying yes in a hurry to more than the week has room for",
    hard: "the enthusiasm outruns the calendar: check the date, the cost and the small print before agreeing to anything",
    soft: "the quick yes to a real opening: the invitation, the introduction, the chance to learn something new",
  },
  Saturn: {
    field: "hurry applied to something heavy: a commitment, a signature, a duty taken on fast",
    do: "make the one firm small decision quickly, and hold the heavy one overnight",
    watch: "agreeing to carry something long-term just because it had to be answered now",
    hard: "nothing that has to last should be decided at this speed: take the extra day and nothing is lost",
    soft: "quick, clean resolution of a small obligation: pay it, book it, answer it, done",
  },
  Uranus: {
    field: "speed on top of surprise: sudden changes taken at a run",
    do: "let the change happen and keep one hand on the wheel rather than changing everything at once",
    watch: "changing the plan, the password and the decision in the same hour",
    hard: "do not act on the sudden urge at speed: one change, checked properly, is enough for today",
    soft: "the quick adjustment works: the new tool, the new route, the new way through",
  },
  Neptune: {
    field: "hurry over something unclear: the thing answered, sent or agreed before anyone had read it properly",
    do: "slow down exactly where the details are vague, and confirm the one thing nobody has said out loud",
    watch: "assumptions made at speed and then treated as facts",
    hard: "read it properly before it goes anywhere — signature, transfer, message or promise, whichever it is",
    soft: "a quick kind gesture lands well today; a quick decision about facts does not",
  },
  Pluto: {
    field: "rushing something deep: a decision about money, power or an old knot taken before it was understood",
    do: "keep the pace on the practical part and the brakes on the irreversible part",
    watch: "forcing an answer out of someone because waiting a day felt unbearable",
    hard: "nothing irreversible today, at any speed, however certain it feels",
    soft: "quick honesty about something difficult: one sentence, said now rather than never",
  },
  NorthNode: {
    field: "moving quickly toward the new direction",
    do: "take the first uncomfortable step fast, before the second thoughts arrive to talk them out of it",
    watch: "the beginner's mistake made at speed and then read as proof they should not be there",
    hard: "the new thing does not need to be done quickly, only started: keep the step small and take it anyway",
    soft: "the quick yes to the new room: send the enquiry, book the thing, turn up",
  },
  SouthNode: {
    field: "the old habit, run at speed",
    do: "notice the pattern arriving early in the day and do it one time less than usual",
    watch: "falling back into the usual role at a run, before there was a chance to choose it",
    hard: "the familiar retreat is fast and automatic today: name it out loud the moment it starts",
    soft: "a quick, clean break from one old habit: decline once, today, and let that be enough",
  },
  Lilith: {
    field: "the fast refusal and the sharp word about what they will not accept",
    do: "say the no once, quickly and calmly, and then leave it alone",
    watch: "the abrupt answer that costs them something they actually wanted",
    hard: "the refusal arrives before the thought does: take one breath before answering anything that presses on them",
    soft: "the honest, quick boundary — said early today, it saves the whole month",
  },
  Chiron: {
    field: "hurrying past the place that still hurts",
    do: "slow down exactly where it is tender, and let one kind thing in rather than moving straight through it",
    watch: "doing at speed the thing that once hurt, without checking whether they actually want to",
    hard: "the old sore spot cannot be run past: give it the quiet hour instead of the quick fix",
    soft: "a quick, honest word about the old wound to someone safe does more than a week of managing it",
  },
  Ascendant: {
    field: "speed in the body and in the first impression: arriving fast, talking fast, moving fast",
    do: "get the body moving early and deliberately, and give the first meeting five unhurried minutes",
    watch: "arriving late and hot, and the day setting its pace in the first ten minutes",
    hard: "start slowly on purpose today: the pace set in the first ten minutes is the pace the whole day keeps",
    soft: "the quick approach works: make the call, take the room, do the physical thing",
  },
  Descendant: {
    field: "speed with other people: the fast demand, the quick answer, the invitation issued before the diary was checked",
    do: "ask directly and quickly, then give the other person room to answer at their own speed",
    watch: "pushing for an answer because the silence was uncomfortable",
    hard: "do not hurry a person today: no ultimatums, no chasing the reply, no deciding for them",
    soft: "the quick, easy ask between them and someone: it goes well, so make it",
  },
  Midheaven: {
    field: "speed at work and in the public eye: the fast email, the quick decision that carries their name",
    do: "send the short update quickly, and keep the one decision that carries their name until it has been read twice",
    watch: "the message fired off at speed, and the answer given before the question was finished",
    hard: "the fast move at work is the one that gets remembered: check the name, the number and the date before it goes",
    soft: "quick work pays: the pitch sent now, the summary out while the call is still fresh",
  },
  IC: {
    field: "speed at home: leaving in a hurry, arriving hot, running the house at the day's pace",
    do: "make the first five minutes at home slow on purpose, and let the day come off them before anyone speaks",
    watch: "coming in at full speed and taking it out on the people in the house",
    hard: "slow the evening deliberately: the home does not need to keep the day's pace",
    soft: "quick domestic wins: the room put right, the errand run, the call made",
  },
};

// How the day's good news is worded when Fast is the body carrying it: a real
// opening, on the table now, and gone by tomorrow.
export const FAST_VOICE = {
  arrives:
    "it arrives quickly and does not stay — a genuine opening that is on the table now and will be gone by tomorrow if it is left there",
  move:
    "take it in the next few hours rather than tomorrow: the call made now, the yes given now, the thing sent while the window is still open",
};