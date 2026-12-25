// The asteroid aspect readings, rewritten in the same voice as the planet
// pairs: what the asteroid actually does to the other person, in a week you
// could recognise. The old libraries (Vesta, Ceres, Chiron, Karma, Destiny,
// Fortuna, Valentine, Industria) each carried fifty paragraphs of "the sacred
// flame", "the sacred contract", "the deep that meets the deep" — atmosphere
// instead of behaviour, and the same sentence in five costumes.
//
// Here each asteroid has one concrete line per planet, and the aspect itself
// supplies what the contact costs or gives (see synastryLivedFallback.js).

export const ASTEROID_LIVED_ASPECTS = {
  Vesta: {
    Sun: "The Vesta person tends what the other is building — shows up, remembers, keeps the small promise — and the other shines more steadily because someone is actually keeping the fire. The cost: that focus can harden into a standard the other has to live up to.",
    Moon: "The Vesta person becomes the steady one: they learn what settles the other, keep the routine, and don't leave when it's inconvenient. The other feels held. The cost: care this consistent stops being noticed, and the Vesta person starts keeping score in silence.",
    Mercury: "Conversations become something the Vesta person protects — no phone, no interruptions, the one hour that isn't given to anyone else. The other says more than they usually do, and it is all remembered. The cost: talk acquires a seriousness in which small jokes feel like interruptions.",
    Venus: "The Vesta person's devotion lands on affection and turns exclusive: they love deliberately, choose daily, and don't spread the warmth around. The other feels chosen. The cost: warmth this focused can narrow into possession.",
    Mars: "The Vesta person gives the other's drive a purpose — they ask what it's for, and the answer changes how the other fights. The other stops scattering their energy. The cost: focus can slide into managing somebody else's ambition.",
    Jupiter: "The Vesta person holds the other to their word about the big things: the promise to travel, the work they said mattered. Dreams get a keeper instead of a fan. The cost: faith, once supervised, starts to feel like a test.",
    Saturn: "Two kinds of keeping meet — the Vesta person's devotion and the other's duty — and between them nothing gets dropped. It lasts. The cost: neither of them knows how to have an ordinary, unserious evening.",
    Uranus: "The Vesta person's steadiness meets the other's need for change, and becomes the one fixed point they return to. The other is freer than usual because something holds. The cost: the Vesta person waits a lot, and waiting curdles.",
    Neptune: "The Vesta person's devotion settles on someone who blurs, and it becomes tending an ideal — looking after a version of the other that doesn't quite exist. The cost: the real person can never be met where they are.",
    Pluto: "The Vesta person's focus goes all the way in: they commit to the other's transformation and stay through it. It can be the most loyal thing a person does. The cost: devotion without limits becomes a way of holding on.",
  },
  Ceres: {
    Sun: "The Ceres person looks after the other's life in practical ways — the meal, the lift, the reminder — and the other feels more substantial and less alone. The cost: being fed quietly becomes being managed, and the other stops cooking for themselves.",
    Moon: "This is Ceres at home: the Ceres person knows what the other needs before it's said, and the other feels safe in a way they rarely do. The most nourishing contact there is. The cost: comfort becomes dependence, and neither notices until one of them is away.",
    Mercury: "The Ceres person feeds the other's mind — books, explanations, patience with the slow question. The other gets less afraid of not knowing. The cost: the one who always explains ends up doing the thinking for both.",
    Venus: "The Ceres person's care arrives as affection: small gifts, remembered preferences, the plate made the way they like it. The other feels loved in specifics. The cost: generosity given this easily can go unreturned for years.",
    Mars: "The Ceres person feeds the other's drive — the meal before the match, the belief before the risk. The other fights better because someone is behind them. The cost: the Ceres person ends up as the support act in their own life.",
    Jupiter: "The Ceres person's care expands the other's world: the table that always has room, the encouragement to go. The other grows. The cost: hospitality can hide a need to be needed, and it's hard to refuse without seeming ungrateful.",
    Saturn: "The Ceres person's care meets the other's discipline, and the result is a household that runs — food, bills, the machinery of a life. The other is looked after and pretends not to need it. The cost: the Ceres person rarely hears thank you.",
    Uranus: "The Ceres person's steadiness meets someone who comes and goes, and it becomes waiting with a plate in hand. The other always has somewhere to land. The cost: care turns into a reproach that never says itself out loud.",
    Neptune: "The Ceres person cares for someone whose needs are hard to read, and ends up guessing — feeding a mood, a silence, an absence. The other feels held without being seen clearly. The cost: the Ceres person gives to a shape that keeps changing.",
    Pluto: "The Ceres person's care goes into the other's deepest places: the illness, the grief, the money trouble. It binds them. The other is nourished at a level they've rarely been. The cost: care at this depth can become the only way the two of them know how to be close.",
  },
  Chiron: {
    Sun: "The Chiron person sees the other's old injury and names it, and the other feels both exposed and recognised. It can be the beginning of healing. The cost: the Chiron person can also keep the other in the patient role, because being the healer is safer than being equal.",
    Moon: "The Chiron person recognises the earliest wound — the thing from childhood — and the other cries in front of them when they cry in front of nobody. Deep and rare. The cost: two wounded people can end up tending each other's pain instead of living.",
    Mercury: "The Chiron person gives the other words for something they couldn't explain, and it's a relief. The other repeats the sentence for years. The cost: the advice can arrive before the other has finished asking.",
    Venus: "The Chiron person loves the other's damaged part on purpose, and the other feels chosen rather than tolerated. The cost: being loved for the wound can make healing feel like losing the reason they were loved.",
    Mars: "The Chiron person sees where the other's anger comes from, and the temper gets less frightening to them both. The cost: the Chiron person can become the one who absorbs it, and call that understanding.",
    Jupiter: "The Chiron person's wound and the other's faith meet, and the Chiron person starts believing in something again through the other. The other gains a purpose. The cost: the Chiron person can make a religion out of the other's optimism.",
    Saturn: "The Chiron person's pain meets the other's duty, and the two of them build something that holds — one is taken seriously, the other learns to admit weakness. The cost: the wound becomes a shared responsibility neither of them puts down.",
    Uranus: "The Chiron person's old injury meets the other's restlessness, and the Chiron person is pulled out of a pattern they'd settled into. The other is allowed to be difficult. The cost: the other's freedom can leave the wound unattended.",
    Neptune: "The Chiron person's wound meets the other's softness, and the two of them can be gentle in a way neither manages elsewhere. The other feels understood without explaining. The cost: compassion substitutes for the conversation that would actually heal it.",
    Pluto: "The Chiron person's wound meets the other's power and goes to the root: what was done to them gets looked at instead of avoided. The other is the only one who can stand it. The cost: the two of them get stuck in the wound, mistaking depth for progress.",
  },
  Karma: {
    Sun: "The Karma person feels there's something to repay to the other, or something owed to them, and the other feels it too. It's a bond with a ledger in it. The cost: a relationship that runs on debt never gets to be free.",
    Moon: "The feeling between them carries a sense of returning to something unfinished, and the other feels known before being known. The cost: old patterns get repeated with real affection, which makes them harder to name.",
    Mercury: "The two of them pick up conversations as if they'd been interrupted years earlier, and the Karma person says what they wish they'd said the first time. The cost: the same argument keeps returning — settled, never closed.",
    Venus: "The Karma person loves with a sense of debt being paid, and the other feels it as devotion beyond the ordinary. The cost: love given as repayment asks for very little back, which teaches the other not to give.",
    Mars: "They find each other's fighting style familiar — the same flashpoint, the same half-second of recognition. The other's anger has a history in this bond. The cost: the same row, run again with more skill and the same outcome.",
    Jupiter: "They share a belief that this matters, and it carries them through difficulty. The other feels their faith has been returned to them. The cost: shared conviction excuses what plain honesty would not.",
    Saturn: "The Karma person's sense of debt meets the other's sense of duty, and the two of them build something that lasts and weighs the same amount. The cost: neither of them asks whether it's still wanted.",
    Uranus: "The Karma person's unfinished business meets the other's refusal to repeat anything, and the pattern breaks — the old script doesn't run this time. The cost: the break can be so abrupt that nothing is learned from it.",
    Neptune: "The debt dissolves into something the other can't quite see, and the bond feels like a return to a place neither can name. The cost: the account never gets settled, because neither of them will look at it plainly.",
    Pluto: "They go straight to what's buried, and the bond feels like the settling of an old account. It can end a family pattern. The cost: the pull is strong enough to keep two people in something long after it has done its work.",
  },
  Destiny: {
    Sun: "The Destiny person treats the other as part of the plan, and the other starts making decisions they'd been postponing. It feels like a green light. The cost: a plan leaves little room for a person to change their mind.",
    Moon: "The Destiny person feels the other is where they were always going to end up, and the other settles in a way they haven't before. The cost: that certainty makes the relationship skip the part where you find out who someone actually is.",
    Mercury: "Conversations feel like picking up a thread rather than starting one — the same references, the same unfinished thought. The other says the thing they've been circling. The cost: familiarity passes for understanding.",
    Venus: "Affection arrives with the sense that it was arranged, and the other lets themselves be loved more easily. The cost: the romance gets lived as a story rather than a relationship, and stories don't need maintenance.",
    Mars: "The pull makes the other act — the move, the decision, the risk — as if the timing had been decided elsewhere. The other finds their nerve. The cost: inevitability excuses a choice nobody actually made.",
    Jupiter: "They share the sense of a direction, and their plans get bigger and more confident. The other believes in something again. The cost: momentum carries two people past the questions they should have asked.",
    Saturn: "The Destiny person's certainty meets the other's seriousness, and they commit early and mean it. The other stops looking for the exit. The cost: a bond treated as fated doesn't get renegotiated when it needs to be.",
    Uranus: "The Destiny person arrives as the interruption the other needed, and the other's life changes shape in a season. The cost: the change gets mistaken for fate when it was only a rupture.",
    Neptune: "The certainty blurs into something dreamlike, and the other feels they've been here before. The cost: the sense of destiny is the easiest thing in the world to project onto somebody.",
    Pluto: "The sense of the inevitable meets the other's depth, and the bond takes on the weight of something that has to be seen through. The cost: inevitability is also a good reason to stay too long.",
  },
  Fortuna: {
    Sun: "The Fortuna person seems to bring luck into the other's life — the introduction, the timing, the break that arrives while they're together. The other starts noticing their own good fortune. The cost: luck that comes from a person makes them seem necessary rather than loved.",
    Moon: "The Fortuna person is where the other feels lucky to have landed, and the other is more content than usual. The cost: gratitude quietly stands in for desire.",
    Mercury: "The right thing gets said at the right moment and the other's mind opens — the idea, the name, the introduction. The cost: the other keeps coming back for the luck rather than the company.",
    Venus: "The timing in affection is uncanny: the right gift, the right evening, the right sentence. The other feels charmed. The cost: a relationship that runs on charm needs a dull Tuesday to test it.",
    Mars: "The other's risks pay off more often than they should, and they take the swing. The cost: someone who has always been lucky with one person mistakes luck for skill.",
    Jupiter: "Two people who expand each other's luck, and the other's faith in the future gets rewarded often enough to keep it. The cost: neither of them keeps a plan.",
    Saturn: "The luck meets the other's discipline, and the good breaks actually get built on. The cost: the Fortuna person gets treated as a resource to be managed.",
    Uranus: "The timing is unexpected — the chance arrives sideways, at the wrong moment, and it works. The cost: the same unpredictability makes the bond hard to rely on.",
    Neptune: "The luck blurs with the other's wishful thinking, and everything seems to be going their way. The cost: some of that luck was never there, and the accounting arrives late.",
    Pluto: "The timing brings the other something that changes their circumstances for good — money, a door, a rescue. The cost: the other is indebted in a way that reshapes the power between them, and rescue is not a foundation.",
  },
  Valentine: {
    Sun: "The Valentine person loves the other without conditions and says so, and the other becomes more themselves under it. The cost: unconditional love with no limits leaves the Valentine person with nothing of their own.",
    Moon: "The Valentine person is the one who stays — through the mood, the silence, the bad year. The other feels safe enough to be difficult. The cost: being endlessly forgivable teaches the other that nothing has to change.",
    Mercury: "The tender thing gets said plainly, and the other finds they can talk about feelings without dying. The cost: the Valentine person explains themselves so well that the other never has to ask.",
    Venus: "The Valentine person loves with total generosity — the note, the gesture, the sacrifice nobody asked for. The other feels adored. The cost: sacrifice given freely becomes a bill nobody agreed to pay.",
    Mars: "The other's heat meets devotion rather than a fight, and is disarmed. The cost: the one who always yields ends up holding the anger of the one who never has to.",
    Jupiter: "The love makes the other's world bigger and kinder, and the other becomes more generous themselves. The cost: a love this large overlooks the specifics of who the other actually is.",
    Saturn: "Devotion meets duty, and the two of them make something durable — the visits, the promises kept, the years. The cost: the Valentine person rarely asks for anything and is rarely offered it.",
    Uranus: "The Valentine person loves someone who keeps leaving, and loves them anyway. The cost: a devotion that survives everything stops the other from having to decide anything.",
    Neptune: "Love and blur meet, and the devotion becomes enormous and vague — saving, forgiving, understanding everything. The cost: nobody is looking after the Valentine person.",
    Pluto: "The Valentine person gives themselves away completely, and the other's depth takes it. The most consuming of the Valentine contacts. The cost: total devotion to someone who transforms you is how a person disappears.",
  },
  Industria: {
    Sun: "The Industria person makes room for the other in the work they care about, and the other's effort gets a witness who takes it seriously. The cost: the work becomes the third person in the relationship.",
    Moon: "The Industria person's steadiness at the bench gives the other something to come home to, and the other feels useful and anchored. The cost: the hours go to the work and the feeling gets the leftovers.",
    Mercury: "The two of them talk about the craft — the method, the tools, the thing nobody else wants to hear about. The cost: a bond built on shared interest goes quiet when the interest does.",
    Venus: "Devotion to the work becomes attractive, and the other loves the maker rather than the result. The cost: the work always has first claim on the best hours.",
    Mars: "Discipline meets drive, and between them something gets built that neither would have finished alone. The cost: two people who both push forget to stop.",
    Jupiter: "The craft gets bigger through the other's faith — the scale, the ambition, the yes. The cost: expansion takes the work away from the reason it was started.",
    Saturn: "Two builders, both taking the long view, and the result lasts. The cost: a bond made of shared duty can run for years without anyone asking if it's good.",
    Uranus: "The method meets disruption, and the work changes form — new tools, a new direction, a risk that pays. The cost: the change takes the craft out of the hands of the person who built it.",
    Neptune: "The work and the other's dream merge, and the craft takes on a meaning larger than itself. The cost: the vision outruns the actual work, and the making stops.",
    Pluto: "The craft goes deep with the other's power behind it: the work becomes the thing that remakes them both. The cost: an identity built entirely on the work has nothing left when the work ends.",
  },
};

// The same asteroids against the three points of fate: the growth direction,
// the fated encounter, and the appetite a person was taught to hide.
export const ASTEROID_POINT_LINES = {
  Vesta: {
    NorthNode: "The devotion points the other's growth in a direction: they take up the practice, the discipline, the thing they'd only talked about. The cost: the path becomes the Vesta person's idea of it.",
    Vertex: "The meeting itself has the quality of a calling for the other — they treat the bond as the thing they were supposed to be doing. The cost: a devotion that arrives as fate is hard to question later.",
    Lilith: "The focus lands on the appetite the other was told to hide, and treats it as worth tending rather than managing. The cost: the Vesta person becomes the keeper of the other's secret rather than their partner.",
  },
  Ceres: {
    NorthNode: "The Ceres person feeds the other's direction: the meal before the interview, the belief that they should go. The other grows into something and eats properly while doing it. The cost: the Ceres person stays home.",
    Vertex: "The care arrives as the turning point — the person who was there when it happened and fed them through it. The cost: gratitude for being looked after gets mistaken for the whole relationship.",
    Lilith: "The Ceres person cares for the appetite the other keeps quiet — the hunger, the need, the thing they were taught to be ashamed of. The cost: feeding a hidden hunger keeps it hidden.",
  },
  Chiron: {
    NorthNode: "The Chiron person names the wound that has been steering the other's life, and the other's growth changes direction because of it. The cost: a wound made central to a path becomes the path.",
    Vertex: "The meeting lands on the old injury — the Chiron person is the one who happened to be there when it surfaced. The cost: the encounter gets remembered as the wound rather than as a person.",
    Lilith: "The Chiron person sees the appetite the other hides and doesn't flinch, and something in the other relaxes. The cost: being understood at that depth makes ordinary company harder.",
  },
  Karma: {
    NorthNode: "The other's growth feels like a debt being paid, and it pulls them in a direction they can't quite justify. The cost: a path taken out of obligation rarely gets chosen.",
    Vertex: "The meeting feels like a return — the other recognises the Karma person as someone they were going to meet. The cost: the sense of an old account excuses a new mistake.",
    Lilith: "The appetite the other keeps quiet has a history in this bond, and it comes back with interest. The cost: what's forbidden here stays magnetic precisely because it's forbidden.",
  },
  Destiny: {
    NorthNode: "The other's direction and the Destiny person's sense of fate line up, and the other starts walking as if it had been decided. The cost: a path that feels arranged doesn't get checked.",
    Vertex: "The meeting is the event: the other treats it as the thing that was always going to happen. The cost: the sense of fate is the easiest thing to feel and the hardest to verify.",
    Lilith: "The hidden appetite arrives with a sense of inevitability, and the other stops apologising for it. The cost: inevitability is a poor guide to what's good for you.",
  },
  Fortuna: {
    NorthNode: "The other's growth keeps getting lucky — the door opens, the timing works. The cost: a path that has always been lucky never gets built on.",
    Vertex: "The luck arrives as an encounter: the chance, the person, the break. The cost: the Fortuna person gets remembered as a lucky period rather than a person.",
    Lilith: "The quiet appetite gets indulged, and it happens to go well for a while. The cost: luck with a hidden hunger teaches the wrong lesson.",
  },
  Valentine: {
    NorthNode: "The other's growth happens through being loved without conditions, and they take the risk they'd been avoiding. The cost: the Valentine person's own direction gets set aside.",
    Vertex: "The meeting feels like the love that was supposed to happen, and the other gives themselves over to it. The cost: a bond treated as fated asks for no promises and gets none.",
    Lilith: "The Valentine person loves the appetite the other hides, out loud, and the other stops hiding it. The cost: total acceptance removes every reason to change.",
  },
  Industria: {
    NorthNode: "The other's growth gets a discipline: the craft, the hours, the thing they build. The cost: the path becomes the work and the work becomes the path.",
    Vertex: "The meeting happens around the work — a collaboration, a job, a shared project — and it changes the other's direction. The cost: the bond gets mistaken for the work.",
    Lilith: "The hidden appetite gets put to work, channelled into the craft. The cost: what's channelled is still there, and it surfaces when the work stops.",
  },
};