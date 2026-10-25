// moonPraxis.ts — the transiting Moon, natal point by natal point.
//
// The Moon is the one body that touches every part of a chart inside a single
// month, and the one whose meaning cannot be read from the body alone: what the
// Moon does depends entirely on what it lands on and how it meets it.
//
// This table is that reading, worked out once and kept in one place, so the daily
// notes are specific instead of generic. Read as astrology:
//
//  - The Moon is mood, need, appetite, memory, the body's rhythm, home, the
//    instinctive reaction, and the public's passing feeling. It moves about 13° a
//    day, so a contact lasts hours, not weeks: it is a trigger, not a chapter.
//  - The natal point decides the room of life and the need being stirred: the Sun
//    the self and its worth, Mercury the words, Venus affection and worth, Mars
//    drive and heat, Jupiter the appetite for more, Saturn duty and limit, Uranus
//    freedom and interruption, Neptune dream and fog, Pluto depth and power, the
//    Nodes the direction of growth and the old habit, Lilith the instinct kept
//    quiet, Chiron the old wound, the angles the body, the partner, the work and
//    the home.
//  - The aspect decides the shape: the conjunction intensifies and resets (the
//    Moon on a natal Moon is the lunar return — a fresh emotional month), the
//    sextile offers a door needing one step, the trine flows and consolidates,
//    the square is the month's friction and useful push, the opposition puts it
//    in the other person and asks for negotiation.
//
// Everything here is deliberately written as ordinary language: the reading the
// member reads never names the Moon, the point, or the aspect.

export type MoonAspect = 'conjunction' | 'sextile' | 'trine' | 'square' | 'opposition';

export type MoonEntry = {
  // The room of life the Moon is crossing on that point — what the day is about.
  field: string;
  // What the contact asks of them, word for word, per aspect: this is the wording
  // the day's note and the day's good news are carried in.
  byAspect: Record<MoonAspect, string>;
  // The trap of a tense Moon contact, and the gift of an easy one.
  hard: string;
  soft: string;
  // The general caution of the Moon standing on that point, whichever aspect.
  watch: string;
};

export const MOON_TO_NATAL: Record<string, MoonEntry> = {
  Sun: {
    field: "who they are and how much of themselves they put into the day",
    byAspect: {
      conjunction: "Their mood and their sense of self are the same thing today: whatever they feel, they will show it, so put the feeling behind one deliberate move and let the day start from there",
      sextile: "A small opening to be themselves in the open: send the message that carries their name, take the seat that shows them rather than the one that hides them",
      trine: "They wake up as themselves: give the day one thing that is plainly theirs — the work with their signature on it, the decision they do not have to justify to anyone",
      square: "The mood rubs against who they are: something unfinished or unsaid is needling them, so take it up directly instead of spending the mood on whoever is nearest",
      opposition: "What they need and who they are being for everyone else are pulling apart: ask plainly for the thing they need instead of performing independence all day",
    },
    hard: "they will be tempted to prove something about themselves: do the one thing and stop, rather than making the day a test they have to pass",
    soft: "good for being visible as themselves: the introduction, the honest sentence, the room they usually shrink in",
    watch: "playing a part all day and reading the resulting tiredness as a failure of the day",
  },

  Moon: {
    field: "their own mood, appetite, rest and the comfort of their own walls",
    byAspect: {
      conjunction: "A fresh emotional month begins here, and the mood is loud and true: name what they actually need today, because the shape of the whole month is set by what is said now",
      sextile: "An easy step into the new month: put one small comfort in place on purpose — the standing arrangement, the proper meal, the people who settle them",
      trine: "The month opens kindly: give the day to home, food and the people who steady them, and take the rest deliberately rather than earning it first",
      square: "The first friction of the month: something they need is not being met and the mood will say so bluntly, so ask for it plainly instead of proving the point to someone",
      opposition: "The month's high tide shows up in the person next to them: what they need is tugging against someone close, so negotiate it out loud rather than swallowing it whole",
    },
    hard: "the mood will be bigger than the facts and will want to decide something permanent: let it be weather, and decide nothing heavy while it is loud",
    soft: "restoration: home, food, family and the people who settle them, taken as if it were the day's real business",
    watch: "mistaking a passing feeling for a verdict on their whole life",
  },

  Mercury: {
    field: "their words, their thinking and everything that has to be said out loud",
    byAspect: {
      conjunction: "Feelings arrive as thoughts, and the first sentence that comes is the true one: write the message while it is fresh and send it before they talk themselves out of it",
      sextile: "An easy opening in words: make the call they have been drafting in their head, ask the plain question, confirm the arrangement everyone has been vague about",
      trine: "Words come easily today: the honest conversation, the explanation, the note that clears the air — take one of them and finish it properly",
      square: "The mood distorts what is said and what is heard: read the reply twice, and do not answer anything that stings until an hour has passed",
      opposition: "Their feelings and someone else's words meet head on: say what they mean in one plain sentence, then ask what the other person actually meant",
    },
    hard: "a message sent in this mood reads colder than they intend and will be remembered: rewrite it once and cut the sharpest line",
    soft: "the heart-to-heart lands better today than the careful version would, so say the real thing plainly",
    watch: "hearing a short reply in the harshest available tone, and sending what they drafted while irritated",
  },

  Venus: {
    field: "affection, money, taste and what they decide they are worth",
    byAspect: {
      conjunction: "Feeling and affection are the same thing today: say the warm thing out loud and let it be heard, rather than assuming the other person already knows",
      sextile: "A small opening in love or in money: ask for the affection they want, or make the plan they have been leaving deliberately vague",
      trine: "Warmth flows without effort: give it away, celebrate something small, and let the day be pleasant rather than merely efficient",
      square: "Affection and mood are at odds, so a small thing can land as rejection: ask for what they need instead of testing the other person with silence",
      opposition: "What they are worth and what someone else is offering need weighing side by side: renegotiate the arrangement quietly endured, in plain words",
    },
    hard: "a lack will feel like a verdict on how much they are valued: the answer is to ask, not to prove or to buy",
    soft: "ease in love, money and pleasure: the warmth is there to be taken, and the good purchase is the one already on their list",
    watch: "spending to smooth over a feeling, and agreeing to something to keep the peace that they will resent by Thursday",
  },

  Mars: {
    field: "their drive, their temper and their nerve",
    byAspect: {
      conjunction: "The mood is hot and it wants to go somewhere: put the whole of it into one physical thing — the walk, the training, the tedious task finished at speed — and keep it out of the reply they most want to send",
      sextile: "An opening to act: make the move they have been deliberating, ask directly for the yes, and do the physical thing instead of talking about it",
      trine: "Drive and mood work together: clean, confident action — start the hard task, keep the appointment, let the effort actually pay today",
      square: "Temper sits close to the surface: do not pick the fight, do not answer the bait, and slow right down at anything with an edge, a flame or a wheel",
      opposition: "Their push meets someone else's: put the force into the work rather than the person, and let the other side move first for once",
    },
    hard: "what is said in this mood is aimed to land, and it will: take the physical route before the verbal one",
    soft: "courage is easy to borrow today: the difficult ask, the first move, the effort that pays",
    watch: "a mood with a short fuse — the argument that begins over nothing, the tool used in a hurry",
  },

  Jupiter: {
    field: "their appetite for more and what they believe is possible",
    byAspect: {
      conjunction: "Feeling runs generous and larger than the day can hold: say yes to one real thing and mean it, without promising more than the week can carry",
      sextile: "A small real opening: put the idea in front of the one person who can act on it, and ask for the bigger version while it is still on the table",
      trine: "Warmth and luck flow together: the invitation, the generous gesture, the plan that suddenly looks possible — take one of them and act on it today",
      square: "The mood wants more than the day has room for: keep the promise small enough to keep, and do not spend the optimism as if it were income",
      opposition: "Their appetite for more meets someone else's caution: settle it with one concrete plan rather than an argument about the size of it",
    },
    hard: "the overreach of a good mood is what costs them: agree to the smaller, real version of the offer",
    soft: "a genuine opening: the introduction, the invitation, the kind person offering more than they realise",
    watch: "promising in a good mood what the calendar cannot keep, and spreading the generosity too thin",
  },

  Saturn: {
    field: "their duty, their limits and what they have built to last",
    byAspect: {
      conjunction: "The mood turns sober and the day asks for the adult step: do the one responsible thing first, and let the rest of the day follow it rather than compete with it",
      sextile: "An opening for a firm small commitment: make the appointment, keep the promise, put the boundary in place where it has been drifting",
      trine: "Steadiness is available: the long job, the formal step, the thing that has to last — do it today and it holds",
      square: "The mood feels the weight of everything unfinished: cut the list to the one thing that must be done today and let the rest wait without guilt",
      opposition: "Duty and need are pulling against each other: say out loud which one wins today, instead of carrying both and resenting everyone quietly",
    },
    hard: "the day will feel heavier than it is: name the one thing that matters and let the mood pass through it",
    soft: "quiet solidity: the structure holds, and the promise kept today is worth something tomorrow",
    watch: "a flat mood read as a verdict on their whole life, and the loneliness that comes of deciding everything is their responsibility",
  },

  Uranus: {
    field: "their freedom and the part of them that will not be managed",
    byAspect: {
      conjunction: "The mood switches without notice: expect the change of plan and leave one decision deliberately open rather than nailing everything down",
      sextile: "A quick opening to do it differently: try the new way once, and ask the question they have been embarrassed not to know",
      trine: "Freedom feels good today: break one small routine on purpose and see what the day hands back in its place",
      square: "The mood is restless and jumps at things: a sudden reaction is not a decision, so wait an hour before acting on the urge to blow something up",
      opposition: "Their need for room meets someone else's need for the plan: say what they need out loud rather than disappearing into it",
    },
    hard: "restlessness will dress itself up as conviction: change one thing, and make it a small one",
    soft: "the unexpected solution: the interruption turns out to be the way through",
    watch: "the sudden urge to change everything at once — the message sent at midnight, the plan cancelled in a mood",
  },

  Neptune: {
    field: "their dreams, their kindness and the place they keep their faith",
    byAspect: {
      conjunction: "The mood is soft and blurry: be kind, take the sleep they are owed, and treat nothing they feel today as a fact about tomorrow",
      sextile: "An easy opening for kindness: the quiet gesture, the forgiving reply, the creative hour they keep meaning to give themselves",
      trine: "Tenderness and imagination flow together: music, rest, the kind thing they have been circling — give it an hour and let it be enough",
      square: "The mood is foggy and the facts slide: check the one detail nobody has confirmed out loud before deciding anything on it",
      opposition: "Their feelings about a person are doing the thinking: look at what that person is actually doing rather than at what was hoped for",
    },
    hard: "the low mood will feel like clarity and is not: decide nothing, and confirm the plain facts the moment the fog lifts",
    soft: "real kindness and real rest: the soft hour is what this day is actually for",
    watch: "taking a washed-out mood as clear sight, and acting on a hope instead of on what is in front of them",
  },

  Pluto: {
    field: "their power and the things they cannot be casual about",
    byAspect: {
      conjunction: "Something buried comes up and the mood is intense: name it once, out loud, and let it move instead of managing everyone around it",
      sextile: "An opening to release one thing: the small honest admission, the thing they stop pretending not to know",
      trine: "Depth is available and it steadies rather than frightens: look at the thing they have been avoiding, and act on what they see",
      square: "The mood has real force behind it and wants control: keep that intensity on the problem itself, never on the person in front of them",
      opposition: "Power is showing up between them and someone else: say what they want plainly, and do not play the old game back",
    },
    hard: "the knot will tighten the moment they try to force it: face it, do not win it",
    soft: "the honest look at the thing that has been running the day from underneath",
    watch: "jealousy, the old knot tightening, and the mood turning into a test of who has the upper hand",
  },

  NorthNode: {
    field: "the direction they are growing toward, where they are still a beginner",
    byAspect: {
      conjunction: "The mood points forward: do the thing that is new today rather than the thing they are already good at",
      sextile: "A small opening toward the new: say yes to the room where they are the least practised person in it",
      trine: "Growth feels easy today: take the step that is unlike the old habits and let it be simple rather than earned",
      square: "The old habit is comfortable and the new step is awkward: take the awkward one anyway, once, and do not require it to feel good",
      opposition: "The pull back toward the familiar way is strong: notice it, name it, and choose the direction they are moving in one more time",
    },
    hard: "the discomfort is not evidence they are doing it wrong, only that it is new: keep the step small and take it anyway",
    soft: "the new room: the invitation, the introduction, the thing done for the first time",
    watch: "comfort — the usual conversation, the usual place, the usual way of disappearing for an evening",
  },

  SouthNode: {
    field: "the old comfortable habit they are outgrowing",
    byAspect: {
      conjunction: "They will fall into the old pattern today: notice it the moment it arrives, and do it once less than they usually would",
      sextile: "An easy moment to step out of the usual: say no to one thing they always say yes to",
      trine: "Letting go feels natural today: put down the responsibility nobody actually asked them to keep",
      square: "The old habit is being pressed and it hurts: do not mistake the pain for proof that leaving it was wrong",
      opposition: "The past is being handed back through someone else: answer it as the person they are now rather than the one they were",
    },
    hard: "the pull of the old role is strong: one small no is the whole job today",
    soft: "the clean release: something carried for years can be put down today",
    watch: "the familiar retreat, and the old habit comforting them back into the thing they are outgrowing",
  },

  Lilith: {
    field: "the instinct they were taught to keep quiet",
    byAspect: {
      conjunction: "The instinct is loud and will not be talked down: let the refusal be said once, calmly, and then stop arguing about it",
      sextile: "An opening to draw one line: say the honest no, kindly, and let it stand without a speech",
      trine: "Their own terms come easily today: ask for what they want without apologising for wanting it",
      square: "Old anger is available and it will aim at whoever is nearest: put it into the body, the writing or the boundary, never on the person",
      opposition: "Someone expects them to be compliant and everything in them refuses: say what they will and will not do in one plain sentence",
    },
    hard: "the anger is real and the target is usually wrong: write it down before they say it out loud",
    soft: "the clean refusal: the line drawn today saves a month of resentment",
    watch: "rage dressed up as honesty, and the refusal that costs them something they genuinely wanted",
  },

  Chiron: {
    field: "the old sore spot and the gift it grew into",
    byAspect: {
      conjunction: "Something will touch the old sore place and the mood will go straight back there: be kind to themselves, and let it be a feeling rather than a verdict on them",
      sextile: "An easy opening to say the thing about the old wound out loud, to someone who will not flinch",
      trine: "The old hurt is quiet and useful today: they can help someone with exactly what once hurt them",
      square: "The sore spot is being pressed: do not perform being fine, and do not take it out on whoever happened to touch it",
      opposition: "Someone will remind them of the old wound without meaning to: answer as the person who has been through it rather than the one still inside it",
    },
    hard: "the ache will feel like a current fact about them: it is memory, not news",
    soft: "what they learned the hard way becomes useful to someone else today, said plainly",
    watch: "mistaking the old ache for a truth about who they are now",
  },

  Ascendant: {
    field: "their body, their first impression and the way they begin things",
    byAspect: {
      conjunction: "The mood is on their face and in their body: how they start the day sets how it goes, so begin with the one thing that makes them feel like themselves",
      sextile: "An easy opening in the first impression: the introduction, the approach, the meeting they usually put off until it is too late",
      trine: "They look and feel like themselves today: take the room, make the approach, and put the body first — food, water, movement, daylight",
      square: "The mood is visible and people will read it: say what is actually going on rather than letting the face do the talking all day",
      opposition: "Their manner is meeting someone else's and being read: ask what the other person actually made of it instead of guessing",
    },
    hard: "they will be read before they speak: set the tone on purpose rather than letting the morning set it for them",
    soft: "the body leads well today: show up early, do the physical thing, make the first approach",
    watch: "the mood worn as a first impression, and a day started in a rush that never slows down after it",
  },

  Descendant: {
    field: "the partner, the ally and what they mirror back",
    byAspect: {
      conjunction: "The mood is about someone else today: whatever they want from the person in front of them, say it to them rather than hoping it is noticed",
      sextile: "An easy opening between them and someone: the honest ask, the plan made for two, the small repair offered before it is needed",
      trine: "Closeness comes easily today: give the time to the other person and let it be uncomplicated",
      square: "The mood and the other person are at odds: ask for what they need once, plainly, and do not keep score of how it lands",
      opposition: "What they feel is being met by someone else's version of events: listen for the mirror and answer the real question underneath",
    },
    hard: "the quarrel is mostly happening in their own head: ask the question before they argue with the answer they invented",
    soft: "the honest conversation with the person who matters goes better than they expect",
    watch: "reading someone else's mood as though it were their own, and the argument that only exists in their head",
  },

  Midheaven: {
    field: "their work, their reputation and how they are seen in public",
    byAspect: {
      conjunction: "The day puts them in front of someone: say the work's name out loud and let it be seen, rather than perfecting it privately for another month",
      sextile: "A small opening at work: send the note, ask for the meeting, put the idea in front of the one person who can move it",
      trine: "Work flows and gets noticed: finish the visible piece, take the credit, and keep the paper trail tidy",
      square: "The mood and the work are grinding against each other: do the one thing that must ship, and postpone the argument about everything else",
      opposition: "Someone else's view of their work is in the room: ask for the specific note rather than defending the whole thing",
    },
    hard: "a mood will try to answer for their standing: the work is judged on what was sent, not on how the day felt",
    soft: "the visible step: the pitch, the summary, the thing finished and shown to someone",
    watch: "reading a mood as a verdict on their standing, and sending the message written while irritated",
  },

  IC: {
    field: "the home, the family and the ground beneath their feet",
    byAspect: {
      conjunction: "The mood is all indoors today: get the home in order, say the family thing that needs saying, and let the day be private rather than performed",
      sextile: "An easy opening at home: make the small repair, ring the person they have been meaning to ring, put the room right",
      trine: "Home restores easily today: give the hour to the house, the family and the rest they have been owed for weeks",
      square: "Something old in the family is being pressed: state the boundary kindly, and do not relitigate the whole history tonight",
      opposition: "Their need for home is meeting someone else's demand: name the time they need and keep it without apologising",
    },
    hard: "the whole family history will crowd into one exchange: answer the present moment only",
    soft: "the settled base: the room put right, the person rung, the early night taken",
    watch: "the mood bringing years of family history into one exchange, and a day spent managing everyone's feelings but their own",
  },
};

// How the day's good news is worded when the Moon is the body carrying it: the
// opening arrives as a mood rather than a plan, it is real, and it is passing.
export const MOON_VOICE = {
  arrives:
    "it arrives as a mood rather than a plan — a felt sense that the moment is right, real but passing, which is exactly why it has to be acted on while it is still felt",
  move:
    "take it today, while it is still felt: ask now, say the warm thing now, do the small thing today rather than tomorrow — and do not spend the mood deciding anything permanent",
};