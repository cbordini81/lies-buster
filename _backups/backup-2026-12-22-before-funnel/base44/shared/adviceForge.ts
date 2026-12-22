// adviceForge.ts — the day's advice, built from the contact's own facts.
//
// The advice in a brief used to be a sentence from a small pool keyed to the
// transiting body alone: "put the restlessness into one physical thing", "say the
// warm thing out loud". Every member whose day was touched by that body was handed
// that same sentence, and the writer passed it on — differently worded, and
// recognisably the same advice. That was the last place two readings still met.
//
// Advice is composed here instead, from what is actually true of THIS contact:
//
//  1. The shape it arrives in — the aspect. A conjunction resets something, a
//     square pushes at something already half-done, a trine finishes what is
//     already flowing, a sextile opens a door that still needs one step, an
//     opposition puts it in front of the other person.
//  2. The room of the member's OWN chart the point sits in — their natal house,
//     read from their own birth time. This is the half of it that belongs to them
//     and to nobody reading alongside them, and it is why the advice is theirs.
//  3. The element of the sign that point was cast in — how it goes best for this
//     person: said out loud, done with the object in hand, done warmly and quietly.
//
// Three facts of that member, combined per contact. The writer is handed this as
// material and writes the sentence itself, which is where the language becomes
// this member's own.

export type Element = 'fire' | 'earth' | 'air' | 'water';

// Read from the first three letters so a chart abbreviated either way still lands
// in the right element.
export function elementOf(sign: string): Element {
  const key = String(sign || '').slice(0, 3).toLowerCase();
  if (key === 'ari' || key === 'leo' || key === 'sag') return 'fire';
  if (key === 'tau' || key === 'vir' || key === 'cap') return 'earth';
  if (key === 'gem' || key === 'lib' || key === 'aqu') return 'air';
  return 'water';
}

const at = (list: string[], seed: number, salt: number): string => {
  const h = Math.abs(Math.imul((seed + salt * 8191) | 0, 2246822519) >>> 0);
  return list[h % list.length];
};

// The shape the day arrives in — what the contact is asking of them, whichever
// part of life it lands on.
const SHAPE_ASK: Record<string, string> = {
  conjunction:
    'something resets here: start it once and properly, and let the first move be deliberate rather than accidental',
  square:
    'the day pushes at something that is already half-done: take it up directly instead of spending the push on whoever is nearest',
  trine:
    'the day makes this flow: take the step that is already half-taken and finish it while it is easy',
  sextile:
    'a door opens but stays shut unless they step through it: ask, knock, send — it does not open on its own',
  opposition:
    'this one arrives in the shape of the other person: say what they want out loud rather than negotiating with themselves',
};

// What to do in that room of life. Ordinary, practical, and tied to the room
// rather than to the planet: the room is the member's own.
const ROOM_DO: Record<number, string[]> = {
  1: [
    'start with the first ten minutes of the day — how they walk into the room sets the rest of it',
    'put the body first, before the phone: food, water, daylight, the two minutes it takes to look like themselves',
    'say their own name in the room rather than waiting to be asked who they are',
  ],
  2: [
    'put the actual figure on the page before anyone asks for it, and do not soften it on the way out',
    'settle the one payment that has been sitting open, and stop re-checking the number after that',
    'say what they are worth out loud rather than discounting it in the room',
  ],
  3: [
    'send the short message instead of the long one they have been drafting',
    'make the two-minute call rather than the week of emails',
    'say it in one sentence, and let it stand without a second version',
  ],
  4: [
    'put the room right before they do anything else, then leave the day to itself',
    'ring the person at home, briefly and warmly, rather than meaning to later',
    'deal with the one thing in the house that has been quietly annoying them for a week',
  ],
  5: [
    'give an hour to the thing that is only for pleasure, and let that be the day’s business for that hour',
    'do the small piece of work that carries their own name on it',
    'answer the invitation rather than leaving it sitting there',
  ],
  6: [
    'do the upkeep first — water, a proper meal, the earlier night — before the rest of the list',
    'finish the job already in front of them rather than starting a new one beside it',
    'put the routine back, rather than rebuilding the whole week',
  ],
  7: [
    'say the thing to their face rather than into a message',
    'ask the plain question instead of reading the mood and guessing the answer',
    'offer the small repair before it is needed, while it is still small',
  ],
  8: [
    'put the shared arrangement into plain words today, once, without a speech',
    'name the thing nobody has said out loud, calmly, and then let it sit',
    'settle the one repayment rather than carrying it another month',
  ],
  9: [
    'take the first real step of the plan — the booking, the call, the form — not the conversation about it',
    'ask the question about the plan they have been assuming the answer to',
    'give an hour to the thing that stretches them rather than the thing that is urgent',
  ],
  10: [
    'send the work rather than perfecting it for another week',
    'take the credit plainly instead of handing it round the room',
    'put the piece in front of the one person who can actually move it',
  ],
  11: [
    'answer the invitation that has been sitting there since it arrived',
    'put the idea to the group rather than holding it for a better moment',
    'make the plan for the people they actually want to see',
  ],
  12: [
    'take the quiet hour on purpose rather than collapsing into it at the end of the day',
    'put down the thing they have been carrying for somebody else',
    'write it down and leave it alone until tomorrow',
  ],
};

// What that room is prone to today — the trap of the room, not of the planet.
const ROOM_AVOID: Record<number, string[]> = {
  1: ['reading their own face in other people’s reactions all day'],
  2: ['quietly agreeing to a figure they do not mean, to keep the room comfortable'],
  3: ['sending the third version of a message that needed one line'],
  4: ['letting the mood of the house decide the whole day'],
  5: ['putting the thing they actually enjoy last on the list'],
  6: ['adding upkeep to a list instead of doing any of it'],
  7: ['waiting to be asked rather than saying it plainly'],
  8: ['holding the unspoken thing politely for another week'],
  9: ['talking about the plan instead of taking a step of it'],
  10: ['perfecting the work instead of showing it to anyone'],
  11: ['saying yes to the evening they already know they will want to leave early'],
  12: ['spending the quiet hour on somebody else’s problem'],
};

// How it goes best for this member, from the element of the point it lands on.
const ELEMENT_HOW: Record<Element, string[]> = {
  fire: [
    'say it and do it while the heat is still on them, without rehearsing it first',
    'make the move in the first half of the day, before it becomes a decision to weigh up',
  ],
  earth: [
    'do it with the actual object in their hand, in the actual room, today',
    'do the small practical version of it properly, and let that be enough',
  ],
  air: [
    'say it in plain words out loud, once, and let it be heard',
    'write it down in a sentence or two and send it — no polishing',
  ],
  water: [
    'do the quiet version of it: fewer words, kinder hour, no performance',
    'say it warmly and then stop, without checking how it landed',
  ],
};

// The material for one contact's advice: the shape, the room, the trap and the
// manner — all of them that member's own, put together per contact.
export function adviceFor(p: {
  aspect: string;
  house?: number | null;
  sign?: string | null;
  seed: number;
}): string {
  const shape = SHAPE_ASK[p.aspect] || SHAPE_ASK.square;
  const room = p.house && ROOM_DO[p.house] ? ROOM_DO[p.house] : null;
  const trap = p.house && ROOM_AVOID[p.house] ? ROOM_AVOID[p.house] : null;
  const how = ELEMENT_HOW[elementOf(p.sign || '')];
  return [
    `The shape the day arrives in: ${shape}.`,
    room ? `In their own room of life, the thing to do: ${at(room, p.seed, 21)}.` : '',
    trap ? `What that room is prone to today: ${at(trap, p.seed, 22)}.` : '',
    `How it goes best for this member: ${at(how, p.seed, 23)}.`,
  ]
    .filter(Boolean)
    .join(' ');
}