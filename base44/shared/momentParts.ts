// momentParts.ts — the parts a day's moment is built from.
//
// The brief is judged on one thing above all: whether the examples in it sound
// like the member's own morning. They are handed over as PARTS — a person, an
// object, a place, a span of time — and the writer builds the sentence around
// them.
//
// They used to be handed over as finished sentences out of a pool of nine per
// planet, and the writer lifted them whole. The same nine lines therefore reached
// every member whose day touched that planet, and one member reading two nights
// apart met the same form on the same kitchen table. That is the repetition
// members notice, and it is what "generic" means in practice.
//
// Parts are drawn here instead, seeded from the chart, the point, the aspect and
// the day, so two people read on the same morning are given different people,
// different objects and different rooms to write about even when the sky is doing
// the same thing to both of them. The room itself still comes from the member's
// own chart, and the hour still comes from the day's real timetable.
//
// Everything here is deliberately plain and ordinary: a kitchen table, a form, a
// sister. Nothing is a metaphor and nothing is a sentence.

// A small deterministic hash, so the same chart and the same contact always draw
// the same parts — the brief does not shuffle between two visits on one day — and
// a different chart draws different ones. Each part gets its own salt, so the four
// parts of one moment are drawn independently of each other instead of moving
// together.
const at = (list: string[], seed: number, salt: number): string => {
  const h = Math.abs(Math.imul((seed + salt * 8191) | 0, 2246822519) >>> 0);
  return list[h % list.length];
};

export type MomentParts = { who: string; what: string; where: string; when: string };

const PEOPLE = [
  'the person they live with',
  'their sister',
  'the colleague at the next desk',
  'their mother',
  'the friend who rings on Sunday',
  'the neighbour on the landing',
  'the one who always asks them for a favour',
  'their brother',
  'the person who runs the shop they use',
  'the friend they have not called back',
  'the one they share the office with',
  'their father',
  'the friend from the old job',
  'the person they car-share with',
  'the one they always say yes to',
  'their daughter',
  'the friend who fixes things for them',
  'the person they sit next to on the way home',
];

const OBJECTS = [
  'the form half-filled since Tuesday',
  'the renewal that takes the money on Friday',
  'the voice note still sitting in drafts',
  'the invoice at the bottom of the inbox',
  'the appointment card in their coat pocket',
  'the bag still not unpacked',
  'the letter that needs a signature',
  'the receipt they cannot find',
  'the keys in the wrong pocket',
  'the message they have redrafted three times',
  'the parcel waiting behind the door',
  'the plan made on the back of an envelope',
  'the bill that arrives by email',
  'the list that keeps getting longer',
  'the thing they borrowed and forgot to give back',
  'the box in the hall that nobody has opened',
  'the spare charger that never works',
  'the shoes left by the door',
];

const PLACES = [
  'at the kitchen table',
  'in the car park',
  'in the doorway on the way out',
  'on the top step',
  'at the desk between two meetings',
  'in the queue',
  'on the pavement outside',
  'at the counter',
  'in the passenger seat',
  'in the room the meeting happens in',
  'by the front door with their coat already on',
  'in the kitchen while the kettle boils',
  'on the phone walking to the car',
  'at the table with the plates still there',
  'in the corridor between rooms',
  'on the bus on the way in',
];

const SPANS = [
  'in the ten minutes before they leave',
  'in the hour after lunch',
  'in the last twenty minutes of the day',
  'in the first ten minutes awake',
  'while the coffee is still hot',
  'in the gap between two calls',
  'just before they turn the light off',
  'in the five minutes after everyone has gone',
  'while dinner is on',
  'on the way back',
  'in the quiet half hour before the house wakes',
  'at the end of the afternoon',
  'while they are waiting for the kettle',
  'in the pause after the phone call',
  'on the walk between the car and the door',
  'in the first hour they are home',
];

// The heart's own parts. The closing paragraph is where a writer's stock phrasing
// shows first, so it is given the same treatment as the rest of the brief: the
// moment, in parts, and never a sentence to carry across.
const HEART_PEOPLE = [
  'the person they live with',
  'the one they have been circling',
  'their partner',
  'the friend who knows the whole story',
  'the person they have not said it to yet',
  'the one they are closest to',
  'the person they come home to',
  'the friend they tell first',
  'the one they have been keeping it from',
  'the person they have been meaning to ring',
];

const HEART_THINGS = [
  'the compliment swallowed before it landed',
  'the thing left unsaid since the weekend',
  'the plan nobody confirmed',
  'the message that went unanswered for an hour',
  'the small kindness offered and not named',
  'the invitation they have been sitting on',
  'the short answer they read as a verdict',
  'the thank-you never said out loud',
  'the question they have been avoiding',
  'the affection offered as a joke',
  'the thing they keep meaning to say and put off',
  'the two minutes they owe the person they live with',
];

const HEART_PLACES = [
  'at the table with the plates still there',
  'in the kitchen at the end of the day',
  'on the sofa with the film nobody is watching',
  'in the doorway between rooms',
  'on the phone in the other room',
  'at the end of the bed',
  'in the car outside the house',
  'in the shop queue together',
  'at the sink',
  'on the step saying goodbye',
  'in the hallway with the light still on',
  'at the kitchen counter with the kettle on',
];

const HEART_SPANS = [
  'in the ten minutes before sleep',
  'in the hour after dinner',
  'on Sunday morning',
  'in the first minute they are both home',
  'while the kettle boils',
  'in the last light of the afternoon',
  'on the walk back from the car',
  'while one of them is still in the doorway',
  'in the quiet stretch after the plates are cleared',
  'in the half hour before anyone goes to bed',
];

export function momentParts(seed: number, salt = 0): MomentParts {
  return {
    who: at(PEOPLE, seed, salt + 1),
    what: at(OBJECTS, seed, salt + 2),
    where: at(PLACES, seed, salt + 3),
    when: at(SPANS, seed, salt + 4),
  };
}

export function heartParts(seed: number, salt = 0): MomentParts {
  return {
    who: at(HEART_PEOPLE, seed, salt + 11),
    what: at(HEART_THINGS, seed, salt + 12),
    where: at(HEART_PLACES, seed, salt + 13),
    when: at(HEART_SPANS, seed, salt + 14),
  };
}

// Handed over as parts, never as a sentence. The warning is on the line itself
// because the writer is reading the note at the moment it writes the example, and
// a rule eight paragraphs further up is a rule it has already used its attention
// on.
const asParts = (p: MomentParts, lead: string): string =>
  `${lead}: who — ${p.who}; what — ${p.what}; where — ${p.where}; when — ${p.when}. Build ONE sentence of your own out of all four parts, in the member's own language, with their own words for the object and the room: never put this wording on the page.`;

export function partsLine(p: MomentParts): string {
  return asParts(p, 'THE PARTS OF THE MOMENT — the moment is written from these, not from a sentence');
}

export function heartLine(p: MomentParts): string {
  return asParts(
    p,
    "THE PARTS OF THE HEART'S MOMENT — the closing paragraph OPENS inside this moment, and nothing about the heart is said before it",
  );
}