// What two bodies actually do between two people, and how a contact behaves in
// a real week. This is the language the astro readings are written in now: a
// behaviour you could recognise across a kitchen table, and an aspect described
// by what it costs or gives — never "two energies in flowing accord".
//
// It is the last resort: any pair with a written reading of its own never
// reaches this file.

const DISPLAY = {
  NorthNode: "North Node",
  SouthNode: "South Node",
  Lilith: "Black Moon Lilith",
  Ascendant: "Ascendant",
  Descendant: "Descendant",
  Midheaven: "Midheaven",
  IC: "IC",
};

const BODY_BEHAVIOUR = {
  Sun: "the self they show without thinking — what they take charge of, what they're proud of, the version of themselves they want you to see",
  Moon: "what they do when they're upset — whether they reach out or go quiet, and what they need in order to feel safe again",
  Mercury: "how they talk: how fast, how much they explain, whether they ask or simply tell you what happened",
  Venus: "how they show affection — the gift, the compliment, the note on the counter — and what they find beautiful in you",
  Mars: "how they go after what they want, and what they do when they're angry",
  Jupiter: "how generous they are with time, money and belief, and how big they dream out loud",
  Saturn: "what they take seriously, what they say no to, and the promises they keep when it costs them",
  Uranus: "how much space they need, and how suddenly they change their mind",
  Neptune: "what they idealise, where they blur, and the things they would rather not look at",
  Pluto: "how power works in their hands — who decides, who controls the money, who knows the secret",
  Lilith: "the appetite they don't apologise for, and the part of themselves they were told to hide",
  NorthNode: "the direction they're growing in, whether or not they've chosen it yet",
  SouthNode: "the old habit they keep coming back to, comfortable and outgrown at once",
  Vertex: "the fated turn — the person or the year that arrived and changed the plot",
  Amor: "the moment of falling: the pull toward someone they can't justify with a list of reasons",
  Eros: "raw wanting — the charge that arrives before any decision is made",
  Juno: "what they call a promise, and what they would call a dealbreaker",
  Pallas: "the pattern they see that you missed, and the plan that follows from it",
  Atlas: "the weight they carry, and who they let put it down",
  Vesta: "the thing they tend and won't leave — the work, the practice, the one devotion",
  Ceres: "how they feed people, literally and otherwise, and what they do when someone won't eat",
  Chiron: "the old wound, and the advice they give out of it",
  Karma: "the debt they feel they're owed, or the one they feel they owe",
  Destiny: "the sense that this was going to happen anyway",
  Industria: "the work they're building, and how much of themselves it takes",
  Fortuna: "the luck that arrives, and whether they notice it when it does",
  Valentine: "the love that gives itself away, sometimes past the point of sense",
  Ascendant: "the first impression they can't help making",
  Descendant: "what they look for in a partner, and keep finding",
  Midheaven: "the ambition they're willing to be seen wanting",
  IC: "the home they came from, and the one they're trying to build",
};

const ASPECT_CLAUSES = {
  conjunction: [
    "Here the two are on the same switch: one flips and both light up.",
    "They arrive together, so neither of you can tell which one started it.",
    "There's no gap between them — the same decision, the same mood, the same fight.",
  ],
  opposition: [
    "They sit at opposite ends of the same rope, and both of you keep picking it up.",
    "One pulls toward and the other pulls away, and the argument wears different clothes each time.",
    "Each of you holds what the other left behind, and the exchange never quite balances.",
  ],
  trine: [
    "It runs without a meeting — nothing has to be negotiated for this to work.",
    "This is the part that feels like luck: you agree on something you never discussed.",
    "Nothing needs saying here. It simply works, which is exactly why it gets taken for granted.",
  ],
  square: [
    "They grind, and it shows up as the same twenty-minute argument in a different week.",
    "The friction doesn't settle on its own; it has to be worked, out loud, more than once.",
    "It arrives as an irritation you can't quite name, then a sharp exchange, then the silence.",
  ],
  sextile: [
    "It's there if you use it — left alone nothing happens, picked up it's the thing that makes an ordinary Tuesday good.",
    "An open door rather than a push: the offer is on the table, but somebody has to walk through it.",
    "The chance is real and easy to walk past; it rewards whoever notices.",
  ],
};

const name = (body) => DISPLAY[body] || body;

const hash = (text) => {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) h = (h * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(h);
};

// The same pair always draws the same wording, and neighbouring pairs draw
// different wording — so a reading never reads as one sentence repeated.
export function aspectClause(aspect, bodyA, bodyB) {
  const options = ASPECT_CLAUSES[aspect];
  if (!options) return "";
  return options[hash(`${bodyA}|${bodyB}|${aspect}`) % options.length];
}

export function composeLivedReading(bodyA, bodyB, aspect) {
  const a = BODY_BEHAVIOUR[bodyA];
  const b = BODY_BEHAVIOUR[bodyB];
  const lead = a && b
    ? `${name(bodyA)} brings ${a}. ${name(bodyB)} brings ${b}.`
    : `${name(bodyA)} and ${name(bodyB)} meet, each carrying what it always carries between two people.`;
  return `${lead} ${aspectClause(aspect, bodyA, bodyB)}`;
}