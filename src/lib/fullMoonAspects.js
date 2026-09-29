// Per-body, per-aspect descriptions for the Full Moon transit feature.
// Each sentence is hand-written so no two aspects share boilerplate:
// the tone reflects the aspect (oppositions/squares challenging;
// conjunctions/trines/sextiles softer) AND names what the natal body
// signifies AND what the contact means for the user over the lunation.

const DESCRIPTIONS = {
  Sun: {
    conjunction: "The full Moon fuses with your Sun, swelling your sense of self and your vitality. This is a moment to be seen — your identity, your purpose, and your light all surge at once, asking you to step forward rather than shrink.",
    opposition: "The full Moon stands directly across from your Sun, pulling your inner world and your outer identity into tension. You may feel torn between what you need and what you show; the work is to let feeling and selfhood face each other honestly.",
    trine: "The full Moon flows in harmony with your Sun, a gift of ease around your identity and vitality. Confidence and clarity arrive without effort — let your light shine, and trust what it illuminates.",
    square: "The full Moon presses against your Sun, a friction that tests your sense of self. Something in your identity is being challenged to grow; the pressure is uncomfortable, but it's forging a stronger you.",
    sextile: "The full Moon whispers to your Sun, a gentle opening around vitality and self-expression. A small door appears — step through with a little courage and your purpose brightens.",
  },
  Moon: {
    conjunction: "The full Moon merges with your natal Moon, flooding your emotional world to the brim. Feelings rise strong and close to the surface — tend them gently, for your inner tides are at high water.",
    opposition: "The full Moon faces your natal Moon across the wheel, stretching your emotional needs taut. You may swing between dependence and independence; the lesson is to hold both your need for closeness and your need for safety at once.",
    trine: "The full Moon flows in harmony with your natal Moon, an easy gift for your emotional body. Comfort and belonging arrive softly — let yourself be nurtured, and trust the feelings that surface now.",
    square: "The full Moon presses against your natal Moon, stirring emotional friction. Old needs and present feelings clash; the tension asks you to sit with what's uncomfortable rather than react to it.",
    sextile: "The full Moon whispers to your natal Moon, a quiet opening into your inner world. A small chance to tend yourself, to name a feeling, to soften — reach for it and your emotional ground steadies.",
  },
  Mercury: {
    conjunction: "The full Moon fuses with your Mercury, lighting up your mind and your voice. Thoughts quicken and words carry weight — speak what you've been turning over, for your mental light is at full power.",
    opposition: "The full Moon stands across from your Mercury, pulling feeling and thought into tension. What you know and what you feel may not agree; the work is to let head and heart speak to each other rather than over each other.",
    trine: "The full Moon flows in harmony with your Mercury, a gift of clear thought and easy expression. Ideas land softly and communication opens — say what you mean, and the words will find their mark.",
    square: "The full Moon presses against your Mercury, a friction in your thinking and your words. Mental tension, crossed wires, or hard conversations arise; the pressure asks you to think before you speak and to listen beneath the noise.",
    sextile: "The full Moon whispers to your Mercury, a gentle opening for your mind. A small insight, a useful conversation, a chance to learn — reach for it and your understanding deepens.",
  },
  Venus: {
    conjunction: "The full Moon fuses with your Venus, swelling the waters of love and value. Your heart and your sense of what matters rise to the surface — relationships, money, and beauty all ask to be felt fully.",
    opposition: "The full Moon faces your Venus across the wheel, stretching your relational needs taut. You may feel the pull between your emotional world and what you love; the work is to let your need for connection and your values face each other honestly.",
    trine: "The full Moon flows in harmony with your Venus, a gift of ease in love and relating. Warmth and affection arrive without effort — let yourself receive and give, for your heart is in flow.",
    square: "The full Moon presses against your Venus, a friction in matters of the heart. Tension in relationships or around what you value comes to a head; the pressure asks you to look at where love and worth have been out of balance.",
    sextile: "The full Moon whispers to your Venus, a gentle opening around love and value. A small chance to mend, to appreciate, to attract — reach for it and your connections sweeten.",
  },
  Mars: {
    conjunction: "The full Moon fuses with your Mars, igniting your drive and your desire. Your will and your energy surge at once — act on what you've been holding back, but watch the heat, for your fire is burning high.",
    opposition: "The full Moon stands across from your Mars, pulling your emotional needs and your will into tension. You may feel caught between what you want and what you feel; the work is to act from feeling rather than against it.",
    trine: "The full Moon flows in harmony with your Mars, a gift of easy momentum. Energy and courage arrive without friction — move toward what you want, for your drive is in flow.",
    square: "The full Moon presses against your Mars, a friction that stirs anger and restlessness. Frustration or conflict may surface; the pressure asks you to channel the heat into purposeful action rather than reaction.",
    sextile: "The full Moon whispers to your Mars, a gentle opening for your will. A small chance to act, to initiate, to move — reach for it and your momentum builds.",
  },
  Jupiter: {
    conjunction: "The full Moon fuses with your Jupiter, swelling the tides of growth and meaning. Hope and opportunity rise at once — this is a moment to expand, to say yes, to trust the larger picture.",
    opposition: "The full Moon faces your Jupiter across the wheel, stretching your faith and your feelings taut. You may swing between overreach and doubt; the work is to keep your optimism honest and your feet on the ground.",
    trine: "The full Moon flows in harmony with your Jupiter, a gift of ease and abundance. Good fortune and good feeling arrive together — let yourself receive, for the path is open and the wind is behind you.",
    square: "The full Moon presses against your Jupiter, a friction around growth and excess. You may feel pulled to overdo, overspend, or overpromise; the pressure asks you to expand with discipline rather than abandon.",
    sextile: "The full Moon whispers to your Jupiter, a gentle opening for growth and faith. A small opportunity, a teaching, a door that widens — reach for it and your horizons expand.",
  },
  Saturn: {
    conjunction: "The full Moon fuses with your Saturn, bringing your structures and responsibilities into the light. What you've been carrying and what you've been building both ask to be seen — this is a moment to take stock and to commit.",
    opposition: "The full Moon faces your Saturn across the wheel, pulling your need for feeling and your need for order into tension. You may feel the weight of duty against the pull of release; the work is to honor both your limits and your needs.",
    trine: "The full Moon flows in harmony with your Saturn, a gift of steady support. What you've built holds, and what you've worked for begins to bear fruit — trust the structure, for the foundation is sound.",
    square: "The full Moon presses against your Saturn, a friction of weight and resistance. Limits, delays, or old responsibilities press hard; the pressure asks you to meet your obligations honestly rather than push them away.",
    sextile: "The full Moon whispers to your Saturn, a gentle opening around structure and commitment. A small chance to consolidate, to commit, to build well — reach for it and your foundations deepen.",
  },
  Uranus: {
    conjunction: "The full Moon fuses with your Uranus, charging the current of change and freedom. Something is ready to break open or break free — this is a moment of awakening, sudden and electric; let the old pattern crack.",
    opposition: "The full Moon faces your Uranus across the wheel, pulling your need for stability and your hunger for change taut. You may feel the tug between holding on and breaking loose; the work is to let change in without losing your ground.",
    trine: "The full Moon flows in harmony with your Uranus, a gift of easy insight and liberating change. Breakthroughs arrive softly and freedom feels natural — let yourself be surprised, for the new is friendly now.",
    square: "The full Moon presses against your Uranus, a friction that shakes the ground. Restlessness, disruption, or the urge to rebel surfaces; the pressure asks you to channel the shock into conscious change rather than chaos.",
    sextile: "The full Moon whispers to your Uranus, a gentle opening for the new and the unconventional. A small experiment, a fresh idea, a chance to loosen an old rule — reach for it and your world widens.",
  },
  NorthNode: {
    conjunction: "The full Moon fuses with your North Node, lighting up the road your soul is meant to walk. Your destiny and your feeling-point align — this is a turning point on your path, a moment to step toward what you came here to become.",
    opposition: "The full Moon faces your North Node across the wheel — which is to say it sits on your South Node, pulling the old familiar past against the future you're meant to grow into. You may feel the drag of old patterns; the work is to choose the forward road even when the old one calls.",
    trine: "The full Moon flows in harmony with your North Node, a gift of ease on your path of growth. The way forward opens and feels natural — take the step you've been avoiding, for the road is lit.",
    square: "The full Moon presses against your North Node, a friction on the road of destiny. Growth feels hard and the path feels blocked; the pressure asks you to meet the discomfort that always comes with becoming.",
    sextile: "The full Moon whispers to your North Node, a gentle opening toward your future. A small nudge, a sign, a chance to move forward — reach for it and your path clarifies.",
  },
  SouthNode: {
    conjunction: "The full Moon fuses with your South Node, drawing up the old and the familiar. Patterns, gifts, and comforts from the past rise strong — this is a moment to honor where you've been and to notice what's ready to be released.",
    opposition: "The full Moon faces your South Node across the wheel — which is to say it sits on your North Node, pulling the future against the past. The old calls, but the new is what's lit; the work is to let the familiar support you, not define you.",
    trine: "The full Moon flows in harmony with your South Node, an easy gift from the past. Old strengths and natural talents surface softly — use them, but don't retreat into them.",
    square: "The full Moon presses against your South Node, a friction with old patterns. The familiar feels constricting now; the pressure asks you to loosen what's done and to grow past what's comfortable.",
    sextile: "The full Moon whispers to your South Node, a gentle opening into the past. A small chance to use an old gift, to heal an old wound, to let something go — reach for it and you lighten.",
  },
  Vertex: {
    conjunction: "The full Moon fuses with your Vertex, charging the gate of fateful encounter. Something destined may arrive unbidden — a meeting, a turn, a hand of fate; stay open, for the threshold is lit.",
    opposition: "The full Moon faces your Vertex across the wheel, stretching fate and feeling taut. You may feel the pull between what's written and what you want; the work is to let destiny in without surrendering your will.",
    trine: "The full Moon flows in harmony with your Vertex, a gift of easy destiny. Meaningful encounters and synchronicities arrive softly — stay open to who and what shows up, for fate is friendly now.",
    square: "The full Moon presses against your Vertex, a friction at the gate of fate. A destined turn may feel forced or uncomfortable; the pressure asks you to walk through the threshold even if it shakes you.",
    sextile: "The full Moon whispers to your Vertex, a gentle opening for fateful encounter. A small meeting, a meaningful coincidence, a door that wasn't there before — reach for it and the thread of destiny tightens.",
  },
  Chiron: {
    conjunction: "The full Moon fuses with your Chiron, bringing your old wound into the full light. What has hurt you rises to be seen and to be healed — this is a tender moment, and the medicine you carry for others begins with tending your own hurt.",
    opposition: "The full Moon faces your Chiron across the wheel, pulling your wound and your awareness taut. You may feel the old ache sharply; the work is to hold the pain with compassion rather than armor against it.",
    trine: "The full Moon flows in harmony with your Chiron, a gift of gentle healing. Old wounds soften and the medicine you've earned flows easily — let yourself be tended, and let your hard-won wisdom help someone.",
    square: "The full Moon presses against your Chiron, a friction that reopens the wound. The old hurt flares; the pressure asks you to meet it consciously, for what's triggered now is what's ready to heal.",
    sextile: "The full Moon whispers to your Chiron, a gentle opening for healing. A small chance to tend the wound, to share the medicine, to let the ache teach — reach for it and you mend.",
  },
  Pallas: {
    conjunction: "The full Moon fuses with your Pallas, lighting up your wisdom and your strategic mind. Patterns click into view and your counsel sharpens — this is a moment to trust the seeing that comes from pattern, not force.",
    opposition: "The full Moon faces your Pallas across the wheel, pulling your strategy and your feeling taut. You may feel the tug between the clever move and the honest one; the work is to let wisdom serve the heart, not outmaneuver it.",
    trine: "The full Moon flows in harmony with your Pallas, a gift of easy insight. Solutions and strategies arrive without strain — trust the pattern you see, for your intelligence is in flow.",
    square: "The full Moon presses against your Pallas, a friction in your thinking and strategy. A plan meets resistance or a pattern frustrates you; the pressure asks you to rethink rather than force the old design.",
    sextile: "The full Moon whispers to your Pallas, a gentle opening for wisdom. A small insight, a useful strategy, a chance to see the pattern — reach for it and your counsel deepens.",
  },
  Juno: {
    conjunction: "The full Moon fuses with your Juno, bringing your commitments and your bonds into the light. What you've pledged and what you owe another both ask to be seen — this is a moment to honor your contracts, in love and in work.",
    opposition: "The full Moon faces your Juno across the wheel, pulling your need for freedom and your need for commitment taut. You may feel the tension between holding on and letting go; the work is to make your bonds honest rather than merely binding.",
    trine: "The full Moon flows in harmony with your Juno, a gift of ease in your commitments. Devotion and partnership arrive softly — let your bonds deepen, for trust is in flow.",
    square: "The full Moon presses against your Juno, a friction in your commitments. Tension in a bond or a test of fidelity surfaces; the pressure asks you to look at where your contracts have become unequal or untrue.",
    sextile: "The full Moon whispers to your Juno, a gentle opening around commitment. A small chance to deepen a bond, to renew a pledge, to heal a contract — reach for it and your partnerships strengthen.",
  },
  Eros: {
    conjunction: "The full Moon fuses with your Eros, igniting the arrow of desire. Passion and the creative life force surge — this is a moment to honor what you truly want, body and soul, and to let desire lead rather than shame it.",
    opposition: "The full Moon faces your Eros across the wheel, pulling your desire and your feeling taut. You may feel the tension between what you want and what you need; the work is to let passion and tenderness speak to each other.",
    trine: "The full Moon flows in harmony with your Eros, a gift of easy passion. Desire and creativity arrive without friction — let yourself want, and let the wanting move you.",
    square: "The full Moon presses against your Eros, a friction around desire. Passion may clash with circumstance or old shame; the pressure asks you to own what you want without letting it consume you.",
    sextile: "The full Moon whispers to your Eros, a gentle opening for passion. A small spark, a creative urge, a chance to feel alive — reach for it and your desire clarifies.",
  },
  Amor: {
    conjunction: "The full Moon fuses with your Amor, swelling the waters of your heart's true longing. What you love — not what you're told to love, but what your soul loves — rises to the surface; this is a moment to honor the real want.",
    opposition: "The full Moon faces your Amor across the wheel, pulling your longing and your feeling taut. You may feel the gap between what you love and what you have; the work is to hold the longing honestly without closing the heart.",
    trine: "The full Moon flows in harmony with your Amor, a gift of easy, soulful love. Tenderness that sees beneath the surface arrives softly — let yourself love what you love, for the heart is in flow.",
    square: "The full Moon presses against your Amor, a friction around your heart's longing. A disappointment or a mismatch in love surfaces; the pressure asks you to keep loving even where it's hard.",
    sextile: "The full Moon whispers to your Amor, a gentle opening for soulful love. A small chance to feel deeply, to love truly, to be seen — reach for it and your heart opens.",
  },
  Destiny: {
    conjunction: "The full Moon fuses with your Destiny point, lighting up the larger purpose your soul is woven into. The thread of fate you're meant to serve grows bright — this is a moment to align your will with the purpose you came to carry.",
    opposition: "The full Moon faces your Destiny across the wheel, pulling your feeling and your purpose taut. You may feel the tension between what you want and what you're meant for; the work is to let your purpose shape your desire, not the other way around.",
    trine: "The full Moon flows in harmony with your Destiny, a gift of ease on the road of purpose. The way you're meant to serve opens and feels natural — step into it, for the path is lit.",
    square: "The full Moon presses against your Destiny, a friction on the road of purpose. The meaning you're reaching for feels blocked or heavy; the pressure asks you to keep faith with the work even when it's hard.",
    sextile: "The full Moon whispers to your Destiny, a gentle opening toward purpose. A small sign, a chance to serve, a step on the larger road — reach for it and your meaning deepens.",
  },
  Atlas: {
    conjunction: "The full Moon fuses with your Atlas, bringing the weight you carry into the full light. Your endurance and your burdens both ask to be seen — this is a moment to ask whether what you're holding is truly yours to carry.",
    opposition: "The full Moon faces your Atlas across the wheel, pulling your need for rest and your habit of bearing weight taut. You may feel the strain of holding too much; the work is to set something down rather than shoulder more.",
    trine: "The full Moon flows in harmony with your Atlas, a gift of easy strength. Your endurance holds and the weight feels lighter — let yourself be supported, for you don't have to carry it all.",
    square: "The full Moon presses against your Atlas, a friction of burden and exhaustion. The weight you bear feels heavier than it should; the pressure asks you to share the load or to question why it's yours at all.",
    sextile: "The full Moon whispers to your Atlas, a gentle opening to lighten the load. A small chance to rest, to delegate, to set something down — reach for it and your shoulders ease.",
  },
  Industria: {
    conjunction: "The full Moon fuses with your Industria, lighting up your devotion to your work and craft. The labor you've given yourself to rises into view — this is a moment to honor the dignity of what you build and to ask if it still deserves your hands.",
    opposition: "The full Moon faces your Industria across the wheel, pulling your work and your feeling taut. You may feel the tension between your labor and your life; the work is to let your craft serve your wholeness, not consume it.",
    trine: "The full Moon flows in harmony with your Industria, a gift of ease in your work. Craft and devotion align and the labor feels meaningful — let yourself build, for your hands are in flow.",
    square: "The full Moon presses against your Industria, a friction around work and effort. Burnout or frustration with your labor surfaces; the pressure asks you to reconsider what your work is for.",
    sextile: "The full Moon whispers to your Industria, a gentle opening for your craft. A small project, a useful effort, a chance to build well — reach for it and your work deepens.",
  },
  Fortuna: {
    conjunction: "The full Moon fuses with your Fortuna, swelling the waters of fortune and abundance. Where luck and ease tend to find you grows bright — this is a moment to receive what's being offered and to trust the flow of plenty.",
    opposition: "The full Moon faces your Fortuna across the wheel, pulling your luck and your effort taut. You may feel the tension between waiting for fortune and making your own; the work is to stay open to grace while doing your part.",
    trine: "The full Moon flows in harmony with your Fortuna, a gift of easy fortune. Luck arrives softly and abundance feels natural — let yourself receive, for the lot is in your favor.",
    square: "The full Moon presses against your Fortuna, a friction around luck and lack. A sense of missed chances or uneven fortune surfaces; the pressure asks you to widen your idea of what plenty means.",
    sextile: "The full Moon whispers to your Fortuna, a gentle opening for fortune. A small stroke of luck, a chance to receive, a door to abundance — reach for it and your luck turns.",
  },
};

// Fallback for any body not yet covered — still varies by aspect tone.
const FALLBACK = {
  conjunction: "The full Moon fuses with your natal {body}, amplifying what it represents and bringing it to full strength over these days.",
  opposition: "The full Moon stands across from your natal {body}, creating a tension that asks you to balance what it represents against what you feel.",
  trine: "The full Moon flows in harmony with your natal {body}, an easy gift that supports what it represents over these days.",
  square: "The full Moon presses against your natal {body}, a friction that tests and catalyses what it represents.",
  sextile: "The full Moon whispers to your natal {body}, a gentle opening that offers a small chance around what it represents.",
};

export function describeFullMoonAspect(aspect, body) {
  const bodyMap = DESCRIPTIONS[body];
  if (bodyMap && bodyMap[aspect]) return bodyMap[aspect];
  const fb = FALLBACK[aspect];
  return fb ? fb.replace("{body}", body) : "";
}