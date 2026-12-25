// The five asteroids that had no book of their own — Amor, Eros, Juno, Pallas,
// Atlas — written against the ten planets, one line per pair, in the language
// two people actually live in: what happens on a Tuesday, not what two energies
// are said to be doing on a wheel. A line states the nature of the contact; the
// aspect's own clause (added by the caller) says whether it runs, grinds, or
// waits to be picked up.
//
// Keys are alphabetical pairs, matching the lookup in synastryInterpretations.

export const ASTEROID_PAIR_LINES = {
  // ── Amor — the pull, the falling, the wanting that arrives before reasons ──
  "Amor|Sun": "Amor on the Sun puts the attraction on the person rather than the packaging: the way they laugh, the way they stand in a doorway. The Sun person finds themselves wanting to be seen by this one in particular.",
  "Amor|Moon": "Amor on the Moon is the ache that arrives at night with no practical cause — the phone checked for a name they've known for years, the missing that has nowhere to go.",
  "Amor|Mercury": "Amor on Mercury turns the conversation into the event: the message drafted four times, the joke kept back for them, the goodnight that runs to midnight.",
  "Amor|Venus": "Amor meets Venus and the falling is mutual and visible — the compliments land, the evening runs long, neither wants to be the one who leaves first.",
  "Amor|Mars": "Amor on Mars is wanting that does something: the text sent first, the drive across town, the invitation made before it's sensible.",
  "Amor|Jupiter": "Amor on Jupiter makes the wanting generous and large — the trip planned in the first month, the future described out loud before either has decided anything.",
  "Amor|Saturn": "Amor on Saturn wants a name for it before it's ready: one asks what this is, the other needs another six months, and both are being honest.",
  "Amor|Uranus": "Amor on Uranus falls suddenly and off-script — the attraction nobody saw coming, least of all the two people in it.",
  "Amor|Neptune": "Amor on Neptune idealises. The person is perfect for a while, and the disappointment, when it lands, is about the picture rather than the person.",
  "Amor|Pluto": "Amor on Pluto is total: the wanting reorganises the rest of the life around it, and what gets moved rarely gets moved back.",

  // ── Eros — appetite, charge, the wanting that acts ──
  "Eros|Sun": "Eros on the Sun gives the attraction a bright, unashamed quality: they want you, and they don't pretend otherwise.",
  "Eros|Moon": "Eros on the Moon makes wanting and safety the same question — the need to be held and desired in the same breath, and a real hurt when either one is missing.",
  "Eros|Mercury": "Eros on Mercury is the charge that runs through talking: the long conversation that turns into something else at one in the morning.",
  "Eros|Venus": "Eros meets Venus and the physical chemistry is the headline — neither of you is confused about why you're still in the room.",
  "Eros|Mars": "Eros on Mars is desire with an engine: pursuit, appetite, and a pace the other person has to be able to match.",
  "Eros|Jupiter": "Eros on Jupiter makes appetite a celebration rather than a need — bigger, funnier, more generous with pleasure.",
  "Eros|Saturn": "Eros on Saturn wants a rule to lean against; the charge is strongest where there is a reason not to.",
  "Eros|Uranus": "Eros on Uranus is electric and unpredictable, and it goes flat the moment it becomes routine.",
  "Eros|Neptune": "Eros on Neptune blurs desire with longing — the fantasy runs ahead of the person, and reality has some catching up to do.",
  "Eros|Pluto": "Eros on Pluto is the charge that takes over: possessive, unforgettable, and not always kind.",

  // ── Juno — the promise, the terms, what partnership has to look like ──
  "Juno|Sun": "Juno on the Sun says this is someone they could build a life with, and they know it early — sometimes before the second date.",
  "Juno|Moon": "Juno on the Moon is home arriving in a person: the shared bed, the shared fridge, the same Sunday for years.",
  "Juno|Mercury": "Juno on Mercury makes the promise a conversation — the plans said out loud, the terms agreed in words instead of assumed.",
  "Juno|Venus": "Juno meets Venus and affection turns formal: the ring, the introduction to the family, the second name on the lease.",
  "Juno|Mars": "Juno on Mars puts the commitment into action: who moves city, who changes the schedule, who fights for it when it stops being convenient.",
  "Juno|Jupiter": "Juno on Jupiter blesses the contract — the wedding that widens both families' world.",
  "Juno|Saturn": "Juno on Saturn is commitment with weight: the promise kept through the year it stops being fun.",
  "Juno|Uranus": "Juno on Uranus wants a partnership with air in it — commitment on terms that don't look like anyone else's.",
  "Juno|Neptune": "Juno on Neptune dreams the wedding before the relationship; the shape of the promise can outrun the person.",
  "Juno|Pluto": "Juno on Pluto makes the bond a matter of survival: all in, with everything that follows from it.",

  // ── Pallas — the pattern seen, the strategy, the design behind it ──
  "Pallas|Sun": "Pallas on the Sun means they see your whole strategy in one look, and they will tell you what you're doing.",
  "Moon|Pallas": "Pallas on the Moon reads feeling as a pattern — they can name the mood you're in before you can.",
  "Mercury|Pallas": "Pallas on Mercury is the conversation that actually solves things: the problem stated, the plan made, the next step agreed.",
  "Pallas|Venus": "Pallas on Venus sees the design inside the affection: they know why they love you, and can say it in order.",
  "Mars|Pallas": "Pallas on Mars gives the fight a strategy — they don't lose their temper, they plan.",
  "Jupiter|Pallas": "Pallas on Jupiter sees the big pattern: the five-year plan, and the faith to start it on a Tuesday.",
  "Pallas|Saturn": "Pallas on Saturn is wisdom with a timeline attached — advice that comes with dates and consequences.",
  "Pallas|Uranus": "Pallas on Uranus spots the pattern nobody else has seen and solves it sideways.",
  "Neptune|Pallas": "Pallas on Neptune can tell the intuition from the wish, which is rarer than it sounds.",
  "Pallas|Pluto": "Pallas on Pluto reads the power in the room: who holds it, what it costs, and where the leverage is.",

  // ── Atlas — the weight carried, the duty, who holds it ──
  "Atlas|Sun": "Atlas on the Sun carries the family, the mortgage, the whole plan, and would rather be the one holding it.",
  "Atlas|Moon": "Atlas on the Moon is the weight that arrives as tiredness — the one who can't sleep because somebody has to keep the worry.",
  "Atlas|Mercury": "Atlas on Mercury does the admin of the relationship: the bookings, the reminders, the email nobody wants to send.",
  "Atlas|Venus": "Atlas on Venus carries love as service — the quiet acts, the cost never mentioned.",
  "Atlas|Mars": "Atlas on Mars makes effort an identity: they would rather do it themselves than watch it done badly.",
  "Atlas|Jupiter": "Atlas on Jupiter carries more than one person should: the family business, the community, the cause.",
  "Atlas|Saturn": "Atlas on Saturn is duty squared — the load doubled by the belief that asking for help is a failure.",
  "Atlas|Uranus": "Atlas on Uranus wants to put the weight down and genuinely doesn't know who would hold it.",
  "Atlas|Neptune": "Atlas on Neptune carries a weight that may not be theirs: the guilt, the responsibility taken on faith.",
  "Atlas|Pluto": "Atlas on Pluto carries what can't be put down — the debt, the secret, the obligation that outlives the reason for it.",
};