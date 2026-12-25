// House-overlay interpretations for the bodies that fall into the other
// person's houses — the "Thy Light in Their Houses" section.

// The Italian readings below are written in the owner's voice; the receiving
// side has its own set of them, in a file of its own.
import { BODY_HOUSES_IT_THEM } from "@/lib/synastryBodyOverlays.it.them";
//
// Carries two kinds of entry:
//  * the Sun, the Moon, Venus, Mars, Pluto and the Black Moon, whose meaning
//    changes with every house, so each house gets its own reading (`houses`);
//  * the asteroid and sensitive-point bodies (Ceres, Pallas, Juno, Vesta,
//    Eros, Industria, Karma, Destiny, Amor, Chiron, Fortuna, Valentine, Atlas,
//    South Node), whose meaning is fixed and whose name tells a reader
//    nothing, so each states what it signifies and how that principle behaves
//    in the house it occupies (`principle` + `gift`).
//
// The remaining planets keep their short entries in synastryInterpretations.js.
// Every entry is self-contained per language (no shared sentence fragments
// across languages).

const ORDINAL = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
};

// ── English ──
const EN = {
  open: (subject, name, verb, possessor, house, realm) =>
    `${subject} ${name} ${verb} ${possessor} ${house}${ORDINAL(house)} house, the realm of ${realm}.`,
  subject: (youToThem) => (youToThem ? "Thy" : "Their"),
  possessor: (youToThem) => (youToThem ? "their" : "thy"),
  realms: {
    1: "self and first impressions, the threshold of identity",
    2: "values and what is treasured, the treasury of the soul",
    3: "communication and the near road, words between neighbors",
    4: "home, roots, and the hearth, the ancestral ground",
    5: "joy, creation, and the heart's play, the playground of love",
    6: "service, health, and daily rhythm, the devotion of the everyday",
    7: "partnership and the mirror of the other, the bond of two",
    8: "transformation and shared depths, the deep waters of fate",
    9: "meaning, travel, and the far road, the seeking of truth",
    10: "calling, vocation, and the public summit, the crown of purpose",
    11: "hopes, dreams, and kindred spirits, the circle of stars",
    12: "the unseen and the hidden temple, the currents beneath all things",
  },
  bodies: {
    Sun: {
      name: "Sun",
      verb: "illuminates",
      houses: {
        1: "Your liking for them reaches their whole self — their style, their manner, their way of walking through the world — and arrives as approval, so they feel more themselves in your company and drop their guard without quite meaning to. It is one of the warmest overlays there is: two people who simply seem to be on the same page. The only real risk is mutual inflation, each propping up the other's image instead of seeing them plainly.",
        2: "They feel valued here, and the value is concrete — your regard reaches their money, their comfort, and their sense of what they are worth. The two of you work well together towards something practical, and being needed by you raises their confidence. Its shadow is being treated as an asset: if they sense your interest is in what they provide, they will feel used long before they say so.",
        3: "Your warmth falls into their daily words and their near world: conversation runs longer, curiosity returns, and the ordinary day brightens under it. They find you sensible and clear, and they discover themselves more articulate and quick in your presence. The caution is small but real — they may begin to defer to your version of things rather than trust their own.",
        4: "This is the deepest familiarity of any Sun overlay: your presence lands in their home and roots, and even early on they feel they have known you before, trusting you without a guard. Security arrives from the gut rather than the bank — they feel no one can harm them while you are near, and setting up house together comes easily. Its shadow is that the hearth also goes dark when you are absent, so their whole sense of safety becomes something you hold.",
        5: "Your light falls on their joy, and joy is what the Sun does best: pleasure, play, romance, and creative delight all come easily here, and they find you beautiful in a way that has little to do with logic. They feel adored, and life tastes sweet while you are together. The caution is the rose-tinted view: this overlay loves without necessarily building, and pleasure can quietly stand in for commitment.",
        6: "Your light falls on their working days — routines, health, the small maintenance of a life — and the drudgery gains a purpose. One of you naturally organises and the other helps, and together you are markedly productive. Watch the imbalance: the helpful one can slide into service, and service that is never named turns into resentment.",
        7: "Here you meet them as the missing half: they feel they fit with you as they have fitted with nobody else, and welcome you like some long-lost part of themselves. The bond is intensely real, and it can also be intensely uncomfortable, because a person who completes you can live inside your own head. The work of this house is balance — holding on to who each of you is while the other makes you whole.",
        8: "Your light reaches into what they keep buried: intimacy, shared money, and the parts of themselves they do not show. It is not a comfortable overlay — it is magnetic, unsettling, and difficult to walk away from, and it awakens hungers they did not know they had. Handled honestly it can transform them; handled carelessly it becomes possession, and leaving will not be easy for either of you.",
        9: "Your light falls on their beliefs and horizons: you broaden their world, they travel further with you, and the two of you find you see life in much the same way. You teach each other, and the ground here is genuine friendship — ideas, faith, and causes shared. Keep an eye on discipleship: admiration for a worldview is not the same as holding one.",
        10: "Your light falls on their calling, and it lands with authority: they treat your judgement as sound, assume you see things more clearly than they do, and grow more confident under your respect. This is powerful for anything built in the world together — a business, a public life, a purpose. Its shadow is a quiet hierarchy, where one of you always holds the last word.",
        11: "This is friendship first: your light falls on their hopes and their circle, and they feel accepted, unjudged, and free to think out loud with you. Nothing here is heavy — you encourage each other's pipe dreams instead of picking them apart, and the ease is real. Its risk is that ease substitutes for depth, so the bond stays companionable while the tender things go unsaid.",
        12: "Your light falls on what they keep hidden, and the result is fascination: they find you strange, exotic, and hard to read, drawn to you against their own judgement. There is real compassion in this house, and real fog — the two of you can miss each other's meaning entirely and still feel the pull. It rewards patience beyond most people's supply, and what it gives is quiet, private, and often strangely fated.",
      },
    },
    Moon: {
      name: "Moon",
      verb: "softens",
      houses: {
        1: "Feelings are safe here: your openness touches a soft spot in them, and a tender, caring side of themselves comes forward that they may not have known was there. They let their guard down with you instinctively, and the exchange is warm in both directions — one of the strongest overlays for a life shared. The risk is mood-merging: in a bond this porous, it becomes hard to say whose feeling is whose.",
        2: "Your feeling for them reaches their money, their comfort, and their sense of worth: being wanted by you makes them feel valuable, and they answer with a steady, practical generosity. It is a tender overlay rather than a romantic one — the satisfaction lies in being needed, and it is quietly sustaining. Watch possessiveness: if they sense your interest is in what they provide, they hold on harder and love has less room to grow.",
        3: "Your moods fall into their words and their daily round, and the ordinary becomes companionable: you find their way of doing things sensible and tell them so, they think of you often through the day, and talk between you is easy and productive. It is not a romantic overlay, but a friendly one that lightens any bond. The caution is mood as weather — they read your silences, so what is left unsaid lands as strongly as what is said.",
        4: "Your feeling falls on their home and roots, and it is the most familial of all the Moon overlays: they feel you are family, deeply and instinctively, with the closeness and the friction that family brings. The bond goes blood-deep and pre-verbal — comfort, belonging, and old patterns all stirred at once. Its shadow is the same depth: it can be intense enough that they need distance to breathe, and cold the moment your presence withdraws.",
        5: "Your feeling falls on their joy: pleasure, play, and romance come naturally, they see you as something lovely and are flattered by your appreciation, and affection is shown openly rather than inferred. This is one of the warmest placements for love to grow. The caution is appetite: a bond that is always warm and always fun has little practice with ordinary weather.",
        6: "Your feeling expresses itself as care in practice — meals, routines, the small maintenance of another person's days — and they feel looked after in a way they rarely name. Together you are kind and productive, and one of you naturally carries the load the other bears badly. Watch the accounting: care given freely is a gift, care given endlessly without recognition turns into a quiet martyrdom.",
        7: "Your feeling falls on partnership itself: needs, moods, and comforts become a shared climate, and being together simply feels natural — one of the strongest Moon overlays for marriage. You are both accepting and unfussy with each other, and the bond gains staying power rather than excitement. Its risk is the weather report: one of you holds the feelings and the other holds the umbrella, and the one holding the umbrella eventually tires.",
        8: "Your feeling goes into what they keep private — intimacy, shared resources, the deep water — and it is powerful and difficult at once: attraction at a level that ignores logic, plus the pull to go further than either of you expected. Where the two of you have restraint, this depth nourishes; where you do not, it brings out the worst in both. It is a bond hard to leave and hard to settle, and it tends to return years later as if unfinished.",
        9: "Your feeling falls on their beliefs: you idealise them, see them as bigger and better than they see themselves, and their horizons widen under your faith. They answer by becoming more than they were, and the two of you share attitudes, causes, and direction rather than simple affection. Watch the pedestal — admiration that has become dependence stops being a gift, and distance (sometimes literal) tempts this house.",
        10: "Your feeling falls on their standing and ambition, and the result is practical rather than private: you make a formidable team in the world, and their public life is warmed by your support. The closeness is real but impersonal — the bond works best when it works towards something. Its shadow is the trophy: being wanted for what one represents, or shown off rather than held.",
        11: "Your feeling falls on their hopes and their circle, and it is a happy overlay: they feel at ease with you at once, as though they have known you all their life, and neither of you worries about the impression you make. Nothing is performed, and this placement can calm whatever is difficult between you. The caution is that it can stay a castle in the air — a beautiful possibility, warm and unrealised, unless someone builds the road to it.",
        12: "Your feeling falls on what they hide, and the tenderness is real but the trust is difficult: they sense something in you they cannot read, you sense it in them, and a private, dreamlike bond forms in the space where honesty has not yet arrived. Compassion flows here freely — care given without being asked, sometimes without being known. Left unspoken, though, this house breeds doubt, and the doubt reaches deeper than any reassurance.",
      },
    },
    Venus: {
      name: "Venus",
      verb: "adorns",
      houses: {
        1: "You love the look of them — their style, their manner, the way they carry themselves — and you enjoy being seen with them; the appreciation lands on their whole self, and under it they bloom. It is a deeply flattering overlay, and its risk is shallowness: the admiration can stay on the surface, so they may end up longing to be loved for their ordinary, unpolished side too.",
        2: "Your affection reaches their money, their comforts, and their sense of worth: you make them feel valuable and desirable, and the two of you enjoy the good things of life easily together. Its harder edge is self-interest — pleasure in what this gives you can make them cautious, so the giving has to be genuine in both directions.",
        3: "Your warmth falls into their words and their daily world: conversation is easy and pleasant, you are comfortable being yourself with them, and they feel happy and understood in your company. It is friendship before romance, gentle and undemanding, and it lightens any bond it touches — romance included.",
        4: "Your affection goes into their home and roots, and the pull is deep: you want to give them everything and build something private together. There is often a hesitation alongside it, a bracing against being hurt, and they read that restraint as a lack of love. Where you dare to open the door fully, this placement makes a home; where you keep it half shut, the same depth becomes discomfort.",
        5: "This is Venus at its most enchanted: you see them as the loveliest thing on earth, they feel adored beyond anyone's measure, and play, romance, and delight are effortless between you. Your affection forgives every flaw, which is exactly the charm and exactly the danger — it is wise to keep one eye on the illusion of perfection.",
        6: "Your affection shows itself in the everyday and in practical care: doing the small things for each other, keeping the routine pleasant, turning the chores of a life into something shared — there is real, unglamorous beauty in it. It is not a passionate overlay, so it will not survive on desire alone; its worth appears over the long run, or inside a bond that already has fire.",
        7: "Here you see them as the partner you were looking for, and they feel met rather than accommodated, because your attention simply fits them — where one of you is strong, the other is weak, and the pieces interlock. It is one of the strongest romantic overlays there is, and the caution is about expectation: they must genuinely want what is offered, or the fit becomes an intrusion.",
        8: "Your affection goes deep and takes hold: this overlay is intimate, magnetic, and rarely casual, and the bond reaches under the skin of your secrets. Pleasure here is intense and often transformative — and so is the attachment, which can grow entangled enough that leaving cleanly becomes hard for both of you.",
        9: "Your affection lands on their beliefs and their horizons: you like the same pleasures, you show them how to enjoy things they took seriously, and humour and shared worlds widen between you. They see a future with you. It is not deeply emotional, but it is sincerely generous — a warm friendship that makes any bond larger.",
        10: "Your affection serves the work you share: they see talent and vision in you, you see a way forward through them, and together you can build something in the world that lasts. It is a productive, mutually useful overlay — a meeting of skills rather than of souls. Watch the accounting: when only the results are enjoyed, the affection itself goes untended.",
        11: "Your affection begins as liking: you accept them immediately, curious about their hopes and their inner world, and they feel safe enough to be exactly as strange as they are. There is no fear of rejection here, and the ease is real and mutual. Its risk is staying pleasant — this overlay makes wonderful friends and can hold a romance, but it will not do the deep emotional work for you.",
        12: "Your affection turns private and dreamlike: something here moves you in ways you do not show, and you may find yourself needier and more vulnerable with them than with anyone else. The bond has an unspoken, almost unearthly quality — and a fragility too, since they cannot quite read what you feel. Enjoy honestly what is here; what is left unspoken tends to dissolve on its own.",
      },
    },
    Pluto: {
      name: "Pluto",
      verb: "transforms",
      houses: {
        1: "Your presence lands on the whole of them, and there is no neutrality in it: you are drawn to them with an intensity that feels like gravity, and they feel it in their own body — more powerful, more visible, and somehow exposed. Where this overlay is honest it remakes how they see themselves; where it is not, it becomes a quiet struggle over who defines whom.",
        2: "Your attention reaches their money, their resources, and their sense of worth, and it goes deep: possessions and values both take on intensity, so shared finances can bind two people powerfully or turn into a contest of wills. Handled consciously, it can genuinely rebuild their material life; handled unconsciously, it becomes control wearing the mask of care.",
        3: "Your presence electrifies their words: conversations with you pass straight beyond the pleasantries to what they usually leave unsaid, and they may speak truths to you they have never said aloud. This is a bond that cannot stay at small talk — and one where words carry weight, so a careless sentence leaves a mark that lasts.",
        4: "Your presence enters their home and roots, and it stirs what was buried there: family patterns, old loyalties, and old griefs all surface, and the bond feels ancestral, fated, impossible to be casual about. It can heal a family story through the two of you — and it can also reproduce the very pattern they left home to escape. Move gently in this house; there is no halfway in it.",
        5: "Your presence charges their joy, and it turns possessive: romance burns fast and hot, pleasure is consuming, and both the creative and the loving life gain a power they did not have before. The danger in this house is ownership — a passion that cannot bear to share, or that turns a person into a possession. Let it stay fire rather than a grip.",
        6: "Your presence falls on their daily work, their health, and their habits, and it reshapes them: you see exactly where their routines are failing them, and there is a reforming streak in this overlay, a wish to improve how they live. As support it can change a life for the better; as control it makes their body and their schedule into a territory — so it is worth asking whose life is being changed.",
        7: "Your presence falls on partnership itself, and it is heavy: they experience the bond as a commitment that transforms them, one that cannot be taken lightly or half-heartedly. This overlay gives relationships enormous staying power, and with it the shadow of power in the pairing — who yields, who decides, who holds the unspoken weight. Where you both choose the bond freely, it becomes the making of you both.",
        8: "This is Pluto's own house, and the overlay is at its most extreme: intimacy, shared resources, secrets, and the hidden parts of a life all come under pressure to be revealed and remade. The attraction is profound and often compulsive, and neither of you is likely to emerge unchanged. Honesty is the only safe route — what is withheld here does not stay hidden, it simply takes longer to surface.",
        9: "Your presence falls on their beliefs and their horizons, and it turns faith into intensity: convictions become total, the far road becomes a pilgrimage, and they experience you as someone who changes how they see the world. That can free them from an inherited faith, and it can also harden one, since intensity is not automatically truth. Let their worldview expand rather than be replaced.",
        10: "Your presence falls on their calling and their public standing, and it becomes a matter of power: ambition is ignited, and the bond carries a fierce drive to build, achieve, and be seen. This is a formidable placement for anything built in the world together, and the risk sits in the hierarchy — someone is the authority, someone the force behind it, and that arrangement has to be chosen rather than assumed.",
        11: "Your presence falls on their hopes and their circle, and it brings intensity into the collective: the friendship is deep and almost tribal, and the bond can reshape a whole group, a cause, or a shared dream. They feel they can be wholly themselves with you, and there is an unusual freedom here alongside the depth. The caution is the group's gravity — shared conviction can become loyalty that nobody questions.",
        12: "Your presence falls on what they keep hidden, and the effect is profound and unspoken: you touch their dreams, their compassion, and the sorrows they have never named, and the bond can feel more like something remembered than something begun. This is where a person is transformed in private, and the risk is that same privacy — a bond that never comes into the light can become a place where one of you carries the other's weight in silence.",
      },
    },
    Mars: {
      name: "Mars",
      verb: "kindles",
      houses: {
        1: "Your presence acts on them physically before it means anything: the room sharpens when you walk in, they stand taller, speak faster, feel more alive and more challenged than they did an hour ago. Desire here is direct and unembarrassed — the kind that makes two people stand closer than they meant to, and it rarely needs interpreting. What to watch is force: the same heat that wakes them up can land as being pushed, and they may go along in the moment and carry it against you later.",
        2: "Your drive reaches their money, their body, and their sense of what they are worth, and it wants something concrete to show for itself — you are the one who says let's finally do it about the savings plan, the repair, the purchase that would actually improve their life. Around you they feel steadier and more physical, more aware of what they want and what they will not hand over. Watch the appetite: with Mars here desire turns into possession easily, and their resources begin to feel claimed rather than shared.",
        3: "Your energy falls into their words and their daily round: talk goes quick and warm, banter turns flirtatious, and you are the one who texts first, asks the question, starts the conversation that needed starting. Beside you they find their own voice sharpened and say things to you they have not said to anyone. The friction is the same current running backwards — Mars here can talk over them, and a debate that was fun for you can leave them feeling talked down to.",
        4: "Your drive goes straight into their home and their private world: you are the one who reorganises the kitchen, takes on the relatives they complain about, turns up at the door with tools. They feel stirred at the root — more protected, more exposed, and more reactive than they are anywhere else — and the arguments between you tend to happen at home rather than out in public. This is passion in the most private room of a life, so treat their foundations gently: what Mars breaks in a house, Mars then has to live in.",
        5: "Here Mars plays: flirtation, sex, creative fire, and the kind of fun that has two people laughing in the street. You are the one who proposes the date, the dare, the ridiculous plan, and in your company they feel bolder and more attractive than usual. Its shadow is an appetite for applause — a bond with Mars here can stay thrilling without ever becoming real, and jealousy or competitiveness creeps in wherever attention is shared.",
        6: "Your drive lands on their working days — routines, the gym, the admin, the small maintenance of a life — and things get done: you are the one who fixes the schedule, gets them to the doctor, refuses to let the paperwork pile up. They feel motivated and inspected at the same time, as though someone is monitoring their efficiency. Push too hard and Mars here turns into criticism, and the same energy that improves their days becomes the reason they hide the mess from you.",
        7: "Your heat lands on partnership itself: you initiate — the conversation, the confrontation, the next step — and being with you is experienced as something active and unignorable. The chemistry is direct and unmistakable, the kind that had them cancelling plans in the first week, and it does not quieten with time. The work here is to fight fair: Mars in the 7th brings friction to the surface fast, and a couple who cannot argue without scoring points wears each other down.",
        8: "Your drive reaches what they keep private — desire, money, the parts of a life that are not shown — and it moves with unusual force there: intimacy goes deep quickly, and so do the conversations nobody else gets to hear. They feel exposed and drawn in at once, and something in them wants to be claimed by you. Handle the power carefully: Mars here can become control of their body, their money, or their secrets, and what is taken by pressure here is never freely given again.",
        9: "Your drive pushes their horizons: you are the one who books the journey, opens the argument about what they believe, and refuses to let them stay small. They feel restless and enlarged around you, and often make a decision — a move, a course of study, a leap — that they had been circling for years. Keep it an invitation: with Mars here enthusiasm turns into insistence easily, and the difference between inspiring someone and pushing them is the whole of this house.",
        10: "Your drive falls on their name in the world — ambition, reputation, the work they want to be known for. You provoke them into action; you are the one who says apply for it, and they step up instead of settling. It can also put the two of you in competition, since Mars here wants credit and rank, and a partnership that becomes a scoreboard loses the ease it started with.",
        11: "Your energy goes into their circle and their future: you are the one who rallies the group, pushes the shared plan forward, treats their friends as your own. They feel activated about what they want from life, and your company makes the large picture look reachable. Watch the pressure — Mars here can run over the quieter members of a group, and the loyalty it generates can leave them choosing between you and their people.",
        12: "Your heat reaches them sideways: nothing is said directly and everything is felt — desire that shows up in dreams, in restlessness, in the way they cannot stop thinking about a conversation that seemed ordinary. It can be tender, secret, and oddly healing, because Mars here acts on what a person has never admitted wanting. It can also be where anger goes underground: with Mars in the 12th, what is never said becomes resentment, so say it, or let it go.",
      },
    },
    Lilith: {
      name: "Black Moon Lilith",
      verb: "shadows",
      houses: {
        1: "Your presence lands on how they see themselves, and it is not flattering so much as magnetic: something they had put away — a hunger, a boldness, a way of taking up space — comes forward around you, and they cannot quite hide it. They feel seen in a way that is exciting and unnerving at once, and it changes how they dress, how they speak, how they walk into a room. The risk is that they hand you authorship of their own identity — or that they punish you for the mirror you hold.",
        2: "Your magnetism reaches what they want and what they believe they are allowed to have: around you their appetite comes back, and the careful accounting of their worth starts to loosen — they name the price, ask for the raise, buy the thing they had been denying themselves. They may also feel judged in exactly that place, because Lilith here exposes the hunger underneath the self-sufficiency. Keep it honest: the moment they start hiding what they earn or spend from you, this overlay has become shame with a witness.",
        3: "Your presence runs through their words and goes for the sentence nobody says: conversations with you arrive at the unspeakable — the confession, the taboo joke, the truth dressed up as a tease — and they find themselves telling you what they have never told anyone. They feel read rather than merely heard, which is thrilling until it becomes exposure. Say plainly what you mean: with Lilith here, what is only half-said becomes suspicion, and the two of you start filling the gaps with the worst reading available.",
        4: "Your pull goes into their home, their family, and the ground they come from — the very places where they were taught what was allowed to be wanted. Being with you brings the exiled self into the domestic setting: the truth about a parent comes out at the table, an old shame finally gets named, and the two of you may build a home that deliberately does not resemble the one they grew up in. It can also replay the original wound exactly, so make the home you share different on purpose: say what was unsayable there, and do not use the old weapons.",
        5: "Your magnetism wakes their pleasure — desire, play, the impulse to make something purely for the joy of making it — and around you they risk being seen enjoying themselves, which for many people is the hardest thing of all. Romance with you has a forbidden edge, as though the two of you are getting away with something, and the creative work that comes out of it is often the most honest they have made. Its danger is appetite without a floor: with Lilith in the 5th, pleasure can be used to avoid the ordinary conversation, and jealousy arrives fast wherever attention is shared.",
        6: "Your presence reaches their daily life and finds the place where it is quietly hurting them: the overwork, the symptom they are not mentioning to the doctor, the resentment buried under being helpful. Around you the routine cracks — they skip the pointless duty, quit the commitment that drains them, say out loud that they are tired. It can feel like being caught rather than understood, so offer your honesty without the audit: Lilith in the 6th fixes nothing by shaming a body into change.",
        7: "Your pull lands on partnership itself — what they want from a mate and what they have been told to settle for — and being with you breaks a rule they did not know they were following. They feel recognised as the person they are with you rather than the one who fits, and for some people this is the first relationship that has ever felt fully honest. The wound is right here too, so they will test whether you will leave; do not prove them right by disappearing, and do not stay merely in order to be needed.",
        8: "This is Lilith's own territory: desire, secrets, shared power, the things a person is ashamed of wanting. You reach them at that depth without trying — the attraction is ungovernable, the conversations are unhurried, and they may tell you things they have never told anyone and then feel exposed for having told you. It can be the most honest intimacy they have ever had, and it can also become an obsession neither of you can name; the difference is whether the truth is shared or merely used.",
        9: "Your presence questions their faith — not the religion they profess, but the larger story they tell themselves about how life works. Around you inherited certainties start to look like other people's opinions, and they begin to want things they were taught not to want: a different country, a different god, a different version of themselves. This can be a liberation and it can shake them loose from ground they needed, so let them arrive at their own truth — with Lilith here, a belief that is pushed becomes a belief defended.",
        10: "Your magnetism falls on their name in the world — the persona they built in order to be accepted — and being with you puts something unapproved in the middle of it: the relationship, the choice, the desire their colleagues or their family would not endorse. They feel more themselves in public and more exposed in public, both at once. Guard their standing as carefully as your own: Lilith in the 10th can cost a person their reputation, and a bond that makes them pay that price will end up resenting you for it.",
        11: "Your pull goes into their friendships and their future: you are the outsider who fits — the one their circle cannot quite classify, the desire they were supposed to grow out of. Being with you makes them braver about what they want from a life and more honest with their people, and it can also put them between you and the group. Let them keep their belonging: with Lilith in the 11th, making someone choose between their tribe and their love is how the exile gets repeated.",
        12: "Your presence works underneath everything, unnamed: they dream about you, feel restless without knowing why, and carry a sense of having wanted this before — the pull operates below their explanations. It can be the most compassionate place in a chart, because what is unspoken is understood without being said; it can also be where the whole thing hides, and where the truth never quite reaches the light. Bring one plain sentence into it — say what you want, say what hurts — because Lilith in the 12th is the house that ends in silence.",
      },
    },
    Ceres: {
      name: "Ceres",
      verb: "nourishes",
      principle: "Ceres is the asteroid of nourishment — how one gives and receives care, what one needs in order to feel held, and the losses that taught them to feed themselves.",
      gift: "The care that arrives here is concrete rather than sentimental: old hungers surface to be met, and this part of life learns what it feels like to be looked after without having to earn it. Let the tending stay an offering rather than a duty — Ceres can nourish someone into dependence as easily as into strength.",
    },
    Pallas: {
      name: "Pallas",
      verb: "reads",
      principle: "Pallas is the asteroid of wisdom — strategy, pattern-recognition, and the creative intelligence that sees the shape of a problem before anyone else does.",
      gift: "Your insight moves through this area of their life: you notice the patterns they stand too close to see, and the counsel tends to arrive at the moment they were ready to hear it. Guard against becoming their strategist instead of their equal — this wisdom serves best when it is offered, not imposed.",
    },
    Juno: {
      name: "Juno",
      verb: "binds",
      principle: "Juno is the asteroid of commitment — the soul-contract of partnership, the terms on which a person says yes, and the terms on which they are able to stay.",
      gift: "This is where they feel both the weight and the shelter of covenant, and they begin to measure what partnership means by what they see in you. Where the promise is honoured this house becomes the ground they stand on; where it is taken lightly, this is precisely where they feel the fracture.",
    },
    Vesta: {
      name: "Vesta",
      verb: "consecrates",
      principle: "Vesta is the asteroid of sacred devotion — the flame a person tends, the focus they protect, and the part of the self that refuses to be spent carelessly.",
      gift: "A quiet fire is lit in this area of their life: through you it becomes something they treat as sacred rather than ordinary. The gift asks for respect for what is kept private — devotion freely given purifies, devotion demanded becomes a cage.",
    },
    Eros: {
      name: "Eros",
      verb: "ignites",
      principle: "Eros is the asteroid of soul-desire — the erotic longing that draws a person toward what they most want, and the appetite that lies beneath the appetite.",
      gift: "Desire arrives through you in this part of their life, often sharper and more specific than they expected, and it can lift the whole area into vividness. Handle it honestly — Eros awakens what a person truly hungers for, and desire that is played with leaves the house singed.",
    },
    Industria: {
      name: "Industria",
      verb: "builds into",
      principle: "Industria is the asteroid of vocation — the devoted work, the craft a person is meant to build, and the labour they offer as a form of love.",
      gift: "Your diligence gives this area a shape it did not have, and they learn through you that work can be a form of devotion. Watch that the craftsmanship does not turn into perfectionism — the point here is to build and keep building, not to finish.",
    },
    Karma: {
      name: "Karma",
      verb: "weighs upon",
      principle: "Karma is the asteroid of consequence — the scales of cause and effect, the debts carried in, and the pattern a person keeps meeting until it is understood.",
      gift: "What they have done in this area comes back to be looked at, and you are often the mirror that makes it visible. Nothing here is a sentence — the weight is present to be understood and set down, not to be repaid forever.",
    },
    Destiny: {
      name: "Destiny",
      verb: "calls through",
      principle: "Destiny is the asteroid of purpose — the sense that a life has a direction, and the pull toward the part of it that is meant to be walked.",
      gift: "This is where they feel the tug of a larger direction, and your presence tends to make the calling harder to ignore. Let it be an invitation rather than an appointment — destiny chosen opens, destiny assigned only burdens.",
    },
    Amor: {
      name: "Amor",
      verb: "loves into",
      principle: "Amor is the asteroid of soul-love — the affection that recognises another's essence, and the love that wants the beloved whole more than comfortable.",
      gift: "They are loved here in a way that sees the whole of them, and this area softens under that regard. Its risk is idealisation — a love that sees the soul must also see the ordinary human being standing in front of it.",
    },
    Chiron: {
      name: "Chiron",
      verb: "touches",
      principle: "Chiron is the wounded healer — the place in a person that never quite closes, and the unusual gift that grew around it.",
      gift: "This is delicate ground: your presence here can reopen an old hurt, or give them the first place they have felt honestly understood, and often both at once. The healing belongs to them; your part is to stay steady while it happens, not to perform the cure.",
    },
    Fortuna: {
      name: "Fortuna",
      verb: "turns within",
      principle: "Fortuna is the asteroid of fortune — the wheel of luck and cycles, and the equanimity with which a person rides what cannot be controlled.",
      gift: "Doors open in this area of their life through you, sometimes without effort or explanation, and their relationship with luck is shaped by what they see you do with yours. Keep the ease honest — fortune celebrated and shared grows, fortune gripped runs out.",
    },
    Valentine: {
      name: "Valentine",
      verb: "gives itself in",
      principle: "Valentine is the asteroid of selfless love — devotion that gives without counting, and the boundary where giving becomes the erasure of the self.",
      gift: "They experience a love here that asks for nothing in return, and it can be the most healing thing in the whole area. Hold the line before self-erasure — the gift stays whole only if the giver stays whole.",
    },
    Atlas: {
      name: "Atlas",
      verb: "takes the weight of",
      principle: "Atlas is the asteroid of endurance — the burden a person carries, the strength built by carrying it, and the question of whether that weight was ever theirs to take.",
      gift: "You steady what they have been holding alone, and this part of life becomes bearable in a way it has not been for a long while. Be careful what you volunteer to carry — strength becomes a cage when the weight is never set down.",
    },
    SouthNode: {
      name: "South Node",
      verb: "echoes through",
      principle: "The South Node is the karmic past — the gifts already mastered, the pattern a person falls back into, and the comfort that feels like home because it is old.",
      gift: "This area is remembered through you rather than discovered, and old skill and old habit arrive together. Let the familiarity be a foundation rather than a resting place — the past is where they are strong, not where they are meant to stay.",
    },
  },
};

// ── Italiano ──
const IT = {
  open: (subject, name, verb, possessor, house, realm) =>
    `${subject} ${name} ${verb} ${possessor} ${house}ª casa, ${realm}.`,
  subject: (youToThem, body) =>
    body.fem ? (youToThem ? "La tua" : "La loro") : (youToThem ? "Il tuo" : "Il loro"),
  possessor: (youToThem) => (youToThem ? "la loro" : "la tua"),
  realms: {
    1: "il sé e la prima impressione, la soglia dell'identità",
    2: "i valori e ciò che è custodito, il tesoro dell'anima",
    3: "la comunicazione e la via vicina, le parole tra vicini",
    4: "la casa, le radici e il focolare, il suolo ancestrale",
    5: "la gioia, la creazione e il gioco del cuore, il campo dell'amore",
    6: "il servizio, la salute e il ritmo quotidiano, la devozione dell'ognigiorno",
    7: "la partnership e lo specchio dell'altro, il legame di due",
    8: "la trasformazione e le profondità condivise, le acque profonde del destino",
    9: "il significato, il viaggio e la via lontana, la ricerca della verità",
    10: "la vocazione, la carriera e la vetta pubblica, la corona dello scopo",
    11: "le speranze, i sogni e gli spiriti affini, il cerchio delle stelle",
    12: "l'invisibile e il tempio nascosto, le correnti sotto tutte le cose",
  },
  bodies: {
    Sun: {
      name: "Sole",
      verb: "illumina",
      houses: {
        1: "Il tuo apprezzamento arriva a tutto il loro essere — lo stile, i modi, il modo di camminare nel mondo — e giunge come approvazione: si sentono più sé stessi in tua compagnia e abbassano la guardia senza quasi accorgersene. È una delle sovrapposizioni più calde che esistano: due persone che sembrano semplicemente sulla stessa pagina. L'unico rischio vero è l'inflazione reciproca, ciascuno che sostiene l'immagine dell'altro invece di guardarlo davvero.",
        2: "Qui si sentono valorizzati, e il valore è concreto — la tua stima tocca i loro soldi, il loro comfort e il loro senso di ciò che valgono. Con te lavorano bene verso qualcosa di pratico, e sentirsi necessari a te alza la loro fiducia. L'ombra è essere trattati come una risorsa: se percepiscono che il tuo interesse è per ciò che forniscono, si sentono usati molto prima di dirlo.",
        3: "Il tuo calore cade nelle loro parole quotidiane e nel loro mondo vicino: le conversazioni si allungano, la curiosità torna, la giornata ordinaria si illumina. Ti trovano sensato e chiaro, e in tua presenza si scoprono più lucidi e pronti. L'avvertenza è piccola ma reale — possono iniziare a rimettersi alla tua versione dei fatti invece di fidarsi della propria.",
        4: "È la familiarità più profonda di tutte le sovrapposizioni del Sole: la tua presenza atterra nella loro casa e nelle loro radici, e già dai primi tempi sentono di conoscerti da sempre, fidandosi senza difese. La sicurezza arriva dallo stomaco, non dal conto in banca — sentono che nessuno può far loro del male finché ci sei, e mettere su casa insieme viene naturale. L'ombra è che il focolare si spegne anche quando manchi tu, e tutto il loro senso di sicurezza diventa qualcosa che tieni in mano tu.",
        5: "La tua luce cade sulla loro gioia, e la gioia è ciò che il Sole sa fare meglio: piacere, gioco, romanticismo e delizia creativa vengono facili qui, e ti trovano bello in un modo che ha poco a che fare con la logica. Si sentono adorati, e la vita ha un sapore dolce finché state insieme. L'avvertenza è il velo rosa: questa sovrapposizione ama senza necessariamente costruire, e il piacere può sostituirsi in silenzio all'impegno.",
        6: "La tua luce cade sulle loro giornate di lavoro — routine, salute, la piccola manutenzione di una vita — e la fatica acquista uno scopo. Uno di voi organizza e l'altro aiuta, e insieme siete decisamente produttivi. Attenzione allo squilibrio: chi aiuta può scivolare nel servizio, e il servizio che nessuno nomina diventa risentimento.",
        7: "Qui li incontri come la metà che mancava: sentono di essere fatti per te come con nessun altro, e ti accolgono come una parte di sé a lungo perduta. Il legame è intensamente reale e può essere intensamente scomodo, perché chi ti completa può abitare dentro la tua testa. Il compito di questa casa è l'equilibrio — restare ciascuno sé stesso mentre l'altro vi rende interi.",
        8: "La tua luce entra in ciò che tengono sepolto: intimità, denaro condiviso, le parti di sé che non mostrano. Non è una sovrapposizione comoda — è magnetica, inquietante, difficile da lasciare, e risveglia fame che non sapevano di avere. Affrontata con onestà può trasformarli; affrontata con leggerezza diventa possesso, e per nessuno dei due sarà facile andarsene.",
        9: "La tua luce cade sulle loro convinzioni e sui loro orizzonti: allarghi il loro mondo, con te viaggiano più lontano, e scoprono di vedere la vita in modo molto simile al tuo. Vi insegnate a vicenda, e il terreno qui è di vera amicizia — idee, fede e cause condivise. Bada al discepolato: ammirare una visione del mondo non è la stessa cosa che averne una.",
        10: "La tua luce cade sulla loro vocazione, e vi arriva con autorità: considerano solido il tuo giudizio, danno per scontato che tu veda le cose più chiaramente di loro, e sotto il tuo rispetto acquistano fiducia in sé. È potente per tutto ciò che si costruisce nel mondo insieme — un lavoro, una vita pubblica, uno scopo. L'ombra è una gerarchia silenziosa, dove l'ultima parola è sempre di uno dei due.",
        11: "Qui c'è prima di tutto l'amicizia: la tua luce cade sulle loro speranze e sul loro cerchio, e si sentono accolti, non giudicati, liberi di pensare ad alta voce con te. Nulla qui è pesante — incoraggiate i sogni irrealizzabili l'uno dell'altro invece di smontarli, e la facilità è autentica. Il rischio è che la facilità sostituisca la profondità: il legame resta cordiale mentre le cose tenere restano non dette.",
        12: "La tua luce cade su ciò che nascondono, e il risultato è fascinazione: ti trovano strano, esotico, difficile da leggere, attratti contro il proprio buon senso. C'è vera compassione in questa casa, e vera nebbia — potete mancare completamente il senso l'uno dell'altro e sentire comunque la spinta. Richiede una pazienza oltre la misura di quasi tutti, e ciò che dona è quieto, privato e spesso stranamente fatale.",
      },
    },
    Moon: {
      name: "Luna",
      fem: true,
      verb: "addolcisce",
      houses: {
        1: "Qui i sentimenti sono al sicuro: la tua apertura tocca un punto tenero in loro, e fanno emergere un lato delicato e protettivo di sé che forse non sapevano di avere. Abbassano la guardia con te per istinto, e lo scambio è caldo in entrambe le direzioni — una delle sovrapposizioni più forti per una vita condivisa. Il rischio è la fusione degli umori: in un legame così poroso diventa difficile dire di chi è il sentimento che si prova.",
        2: "Il tuo sentire raggiunge i loro soldi, il loro comfort e il loro senso di valore: essere voluti da te li fa sentire preziosi, e rispondono con una generosità pratica e stabile. È una sovrapposizione tenera più che romantica — la soddisfazione sta nell'essere necessari, e nutre in silenzio. Attento al possesso: se percepiscono che il tuo interesse è per ciò che forniscono, stringono la presa e l'amore ha meno spazio per crescere.",
        3: "I tuoi umori cadono nelle loro parole e nel loro giro quotidiano, e l'ordinario diventa compagnia: trovi sensato il loro modo di fare e glielo dici, loro pensano spesso a te durante la giornata, e parlare tra voi è facile e produttivo. Non è una sovrapposizione romantica, ma è amichevole e alleggerisce qualsiasi legame. L'avvertenza è l'umore come tempo atmosferico — leggono i tuoi silenzi, e ciò che non viene detto arriva con la stessa forza di ciò che viene detto.",
        4: "Il tuo sentire cade sulla loro casa e sulle loro radici, ed è la più familiare di tutte le sovrapposizioni della Luna: ti sentono famiglia, profondamente e per istinto, con la vicinanza e gli attriti che porta la famiglia. Il legame va giù fino al sangue e prima delle parole — conforto, appartenenza e vecchi schemi smossi insieme. L'ombra è la stessa profondità: può essere così intensa che hanno bisogno di distanza per respirare, e fredda nel momento in cui la tua presenza si ritira.",
        5: "Il tuo sentire cade sulla loro gioia: piacere, gioco e romanticismo vengono naturali, ti vedono come qualcosa di bello e sono lusingati dal tuo apprezzamento, e l'affetto si mostra apertamente invece di essere dedotto. È una delle posizioni più calde perché l'amore cresca. L'avvertenza è l'appetito: un legame sempre caldo e sempre divertente ha poca pratica con il tempo ordinario.",
        6: "Il tuo sentire si esprime come cura concreta — pasti, routine, la piccola manutenzione delle giornate di un altro — e si sentono accuditi in un modo che raramente nominano. Insieme siete gentili e produttivi, e uno di voi si prende naturalmente il carico che l'altro porta male. Attenzione ai conti: la cura donata liberamente è un dono, la cura donata senza fine e senza riconoscimento diventa un martirio silenzioso.",
        7: "Il tuo sentire cade sulla partnership stessa: bisogni, umori e comodità diventano un clima condiviso, e stare insieme sembra semplicemente naturale — è una delle sovrapposizioni lunari più forti per il matrimonio. Siete accoglienti e poco esigenti l'uno con l'altra, e il legame guadagna tenuta più che eccitazione. Il rischio è il bollettino meteo: uno tiene i sentimenti e l'altro tiene l'ombrello, e chi tiene l'ombrello prima o poi si stanca.",
        8: "Il tuo sentire entra in ciò che tengono privato — intimità, risorse condivise, acqua profonda — ed è potente e difficile insieme: attrazione a un livello che ignora la logica, più la spinta ad andare oltre quanto entrambi prevedessero. Dove avete misura, questa profondità nutre; dove non l'avete, tira fuori il peggio di entrambi. È un legame difficile da lasciare e difficile da assestare, e tende a tornare anni dopo come se fosse rimasto incompiuto.",
        9: "Il tuo sentire cade sulle loro convinzioni: li idealizzi, li vedi più grandi e migliori di come si vedono, e i loro orizzonti si allargano sotto la tua fiducia. Rispondono diventando più di ciò che erano, e condividete atteggiamenti, cause e direzione più che semplice affetto. Bada al piedistallo — l'ammirazione diventata dipendenza smette di essere un dono, e la distanza (a volte anche fisica) tenta questa casa.",
        10: "Il tuo sentire cade sulla loro posizione nel mondo e sulle loro ambizioni, e il risultato è pratico più che privato: insieme siete una squadra formidabile, e la loro vita pubblica si scalda col tuo sostegno. La vicinanza è reale ma impersonale — il legame funziona meglio quando lavora verso qualcosa. L'ombra è il trofeo: essere voluti per ciò che si rappresenta, o mostrati invece che tenuti.",
        11: "Il tuo sentire cade sulle loro speranze e sul loro cerchio, ed è una sovrapposizione felice: si sentono subito a proprio agio con te, come se ti conoscessero da sempre, e nessuno dei due si preoccupa dell'impressione che fa. Nulla viene recitato, e questa posizione può calmare ciò che tra voi è difficile. L'avvertenza è che può restare un castello in aria — una possibilità bellissima, calda e non realizzata, se nessuno costruisce la strada.",
        12: "Il tuo sentire cade su ciò che nascondono, e la tenerezza è reale ma la fiducia è difficile: percepiscono in te qualcosa che non riescono a leggere, tu lo percepisci in loro, e nel punto in cui l'onestà non è ancora arrivata si forma un legame privato e simile a un sogno. La compassione qui scorre libera — cura data senza essere chiesta, a volte senza essere conosciuta. Se resta non detta, però, questa casa genera dubbio, e il dubbio va più a fondo di qualsiasi rassicurazione.",
      },
    },
    Venus: {
      name: "Venere",
      fem: true,
      verb: "adorna",
      houses: {
        1: "Ti piace il loro aspetto — lo stile, i modi, il portamento — e ti piace essere visto con loro; l'apprezzamento arriva a tutto il loro essere, e sotto quello sguardo fioriscono. È una sovrapposizione profondamente lusinghiera, e il suo rischio è la superficie: l'ammirazione può restare esteriore, e allora finiranno per desiderare di essere amati anche nel loro lato più comune e meno presentabile.",
        2: "Il tuo affetto raggiunge i loro soldi, i loro comfort e il loro senso di valore: li fai sentire preziosi e desiderabili, e insieme godete con facilità delle cose belle della vita. Il lato più duro è l'interesse: il piacere per ciò che questo rapporto ti dà può renderli cauti, e il dare deve essere autentico in entrambe le direzioni.",
        3: "Il tuo calore cade nelle loro parole e nel loro mondo quotidiano: parlare è facile e piacevole, ti trovi a tuo agio con loro nell'essere te stesso, e in tua compagnia si sentono felici e capiti. È amicizia prima che romanticismo, gentile e poco esigente, e alleggerisce qualsiasi legame tocchi, amore compreso.",
        4: "Il tuo affetto va nella loro casa e nelle loro radici, e la spinta è profonda: vuoi dare loro tutto e costruire qualcosa di privato insieme. Accanto c'è spesso un'esitazione, una difesa dal dolore, e loro leggono quella riservatezza come mancanza d'amore. Dove osi aprire la porta per intero, questa posizione crea una casa; dove la lasci socchiusa, la stessa profondità diventa disagio.",
        5: "Qui Venere è al suo massimo incanto: li vedi come la cosa più bella della terra, loro si sentono adorati come da nessuno, e gioco, romanticismo e piacere sono senza sforzo tra voi. Il tuo affetto perdona ogni difetto, che è esattamente il fascino e esattamente il pericolo — conviene tenere un occhio sull'illusione della perfezione.",
        6: "Il tuo affetto si mostra nel quotidiano e nella cura concreta: fare le piccole cose l'uno per l'altra, rendere piacevole la routine, trasformare le faccende di una vita in qualcosa di condiviso — c'è una bellezza reale e poco appariscente in tutto questo. Non è una sovrapposizione passionale, quindi non vivrà di desiderio soltanto: il suo valore emerge sul lungo periodo, o dentro un legame che ha già il fuoco.",
        7: "Qui li vedi come il partner che cercavi, e loro si sentono incontrati invece che assecondati, perché la tua attenzione calza semplicemente su di loro — dove uno è forte, l'altro è debole, e i pezzi si incastrano. È una delle sovrapposizioni romantiche più forti che esistano, e l'avvertenza riguarda l'aspettativa: devono volere davvero ciò che viene offerto, altrimenti l'incastro diventa un'invasione.",
        8: "Il tuo affetto va a fondo e prende presa: questa sovrapposizione è intima, magnetica, raramente casuale, e il legame entra sotto la pelle dei vostri segreti. Il piacere qui è intenso e spesso trasforma entrambi, e altrettanto fa l'attaccamento, che può intrecciarsi tanto da rendere difficile a tutti e due andarsene in modo pulito.",
        9: "Il tuo affetto cade sulle loro convinzioni e sui loro orizzonti: vi piacciono gli stessi piaceri, mostri loro come godersi cose che prendevano sul serio, e tra voi si aprono divertimento, humour e mondi condivisi. Con te vedono un futuro. Non è profondamente emotiva, ma è sinceramente generosa — un'amicizia calda che allarga qualsiasi legame.",
        10: "Il tuo affetto serve il lavoro che condividete: loro vedono in te talento e visione, tu vedi attraverso di loro una strada possibile, e insieme potete costruire nel mondo qualcosa che dura. È una sovrapposizione produttiva e reciprocamente utile — l'incontro di competenze più che di anime. Attenzione ai conti: quando si godono solo i risultati, l'affetto resta senza cura.",
        11: "Il tuo affetto comincia come simpatia: li accetti subito, curioso delle loro speranze e del loro mondo interiore, e loro si sentono al sicuro di essere esattamente strani come sono. Qui non c'è paura del rifiuto, e la facilità è reale e reciproca. Il rischio è restare piacevoli: questa sovrapposizione fa amicizie splendide e può sostenere un amore, ma non farà al posto vostro il lavoro emotivo profondo.",
        12: "Il tuo affetto diventa privato e simile a un sogno: qualcosa qui ti muove in modi che non mostri, e con loro puoi scoprirti più bisognoso e vulnerabile che con chiunque altro. Il legame ha una qualità non detta, quasi ultraterrena, e anche una fragilità, perché non riescono a leggere del tutto ciò che senti. Godi con onestà di ciò che c'è: quello che resta non detto tende a dissolversi da solo.",
      },
    },
    Pluto: {
      name: "Plutone",
      verb: "trasforma",
      houses: {
        1: "La tua presenza atterra su tutto il loro essere, e non c'è neutralità: sei attratto da loro con un'intensità che somiglia alla gravità, e loro la sentono nel corpo — più potenti, più visibili, e in qualche modo messi a nudo. Dove questa sovrapposizione è onesta, rimodella il modo in cui si vedono; dove non lo è, diventa una lotta silenziosa su chi definisce chi.",
        2: "La tua attenzione raggiunge i loro soldi, le loro risorse e il loro senso di valore, e va a fondo: possesso e valori si caricano di intensità, e le finanze condivise possono legare due persone in modo potente o diventare una prova di forza. Vissuta con consapevolezza può ricostruire davvero la loro vita materiale; vissuta inconsapevolmente diventa controllo mascherato da cura.",
        3: "La tua presenza elettrizza le loro parole: con te le conversazioni superano le convenevolezze e arrivano a ciò che di solito non dicono, e possono confidarti verità che non hanno mai pronunciato. È un legame che non può restare sulle chiacchiere, e in cui le parole pesano: una frase detta senza cura lascia un segno che dura.",
        4: "La tua presenza entra nella loro casa e nelle loro radici e smuove ciò che era sepolto: schemi familiari, vecchie lealtà e vecchi dolori riemergono, e il legame appare ancestrale, fatale, impossibile da prendere alla leggera. Può guarire una storia familiare attraverso di voi, e può anche riprodurre proprio lo schema da cui erano fuggiti. Muoviti con delicatezza in questa casa: qui non esiste una via di mezzo.",
        5: "La tua presenza carica la loro gioia, e diventa possessiva: il romanticismo brucia in fretta e forte, il piacere è totalizzante, e sia la vita creativa sia quella amorosa ricevono una potenza che prima non avevano. Il pericolo in questa casa è il possesso — una passione che non sopporta di condividere, o che trasforma una persona in una proprietà. Che resti fuoco, non una stretta.",
        6: "La tua presenza cade sul loro lavoro quotidiano, sulla salute e sulle abitudini, e le rimodella: vedi esattamente dove le loro routine non funzionano, e in questa sovrapposizione c'è una vena riformatrice, il desiderio di migliorare come vivono. Come sostegno può cambiare una vita in meglio; come controllo trasforma il loro corpo e la loro agenda in un territorio — vale la pena chiedersi di chi è la vita che viene cambiata.",
        7: "La tua presenza cade sulla partnership stessa, ed è pesante: vivono il legame come un impegno che li trasforma, che non si può prendere alla leggera né a metà. Questa sovrapposizione dà ai rapporti una tenuta enorme e, insieme, l'ombra del potere nella coppia — chi cede, chi decide, chi porta il peso non detto. Dove scegliete il legame liberamente, diventa la costruzione di entrambi.",
        8: "Questa è la casa di Plutone, e la sovrapposizione tocca il suo estremo: intimità, risorse condivise, segreti e le parti nascoste di una vita vengono tutte spinte a rivelarsi e a rifarsi. L'attrazione è profonda e spesso compulsiva, e nessuno dei due è destinato a uscirne immutato. L'onestà è l'unica via sicura — ciò che qui viene trattenuto non resta nascosto, impiega solo più tempo a emergere.",
        9: "La tua presenza cade sulle loro convinzioni e sui loro orizzonti, e trasforma la fede in intensità: le convinzioni diventano totali, la via lontana diventa pellegrinaggio, e vivono te come qualcuno che cambia il loro modo di vedere il mondo. Può liberarli da una fede ereditata e può anche indurirne una, perché l'intensità non è automaticamente verità. Lascia che la loro visione si allarghi invece di essere sostituita.",
        10: "La tua presenza cade sulla loro vocazione e sulla loro posizione pubblica, e diventa una questione di potere: l'ambizione si accende, e il legame porta spesso una spinta feroce a costruire, ottenere e farsi vedere. È una posizione formidabile per tutto ciò che si edifica nel mondo insieme, e il rischio sta nella gerarchia — qualcuno è l'autorità, qualcuno la forza che sta dietro, e quell'assetto va scelto, non dato per scontato.",
        11: "La tua presenza cade sulle loro speranze e sul loro cerchio, e porta intensità nel collettivo: l'amicizia è profonda, quasi tribale, e il legame può rimodellare un intero gruppo, una causa, un sogno condiviso. Con te sentono di poter essere completamente sé stessi, e qui c'è una libertà insolita accanto alla profondità. L'avvertenza è la gravità del gruppo — una convinzione condivisa può diventare una lealtà che nessuno mette in dubbio.",
        12: "La tua presenza cade su ciò che nascondono, e l'effetto è profondo e non detto: tocchi i loro sogni, la loro compassione e i dolori che non hanno mai nominato, e il legame può sembrare più qualcosa di ricordato che di iniziato. È qui che una persona viene trasformata in privato, e il rischio è la stessa privatezza — un legame che non viene mai alla luce può diventare il luogo in cui uno dei due porta in silenzio il peso dell'altro.",
      },
    },
    Mars: {
      name: "Marte",
      verb: "accende",
      houses: {
        1: "La tua presenza agisce su di loro fisicamente prima ancora di significare qualcosa: la stanza si fa più nitida quando entri, si tengono più dritti, parlano più in fretta, si sentono più vivi e più sfidati di un'ora prima. Il desiderio qui è diretto e senza imbarazzo — di quelli che fanno avvicinare due persone più di quanto volessero, e che raramente hanno bisogno di essere spiegati. La linea da sorvegliare è la forza: lo stesso calore che li risveglia può arrivare come una spinta, e possono cedere sul momento per poi portartelo dentro.",
        2: "La tua spinta raggiunge i loro soldi, il loro corpo e il loro senso di ciò che valgono, e vuole qualcosa di concreto da mostrare — sei tu a dire facciamolo finalmente del piano di risparmio, della riparazione, dell'acquisto che migliorerebbe davvero la loro vita. Con te si sentono più saldi e più fisici, più consapevoli di ciò che vogliono e di ciò che non intendono cedere. Attenzione all'appetito: con Marte qui il desiderio diventa facilmente possesso, e le loro risorse iniziano a sembrare reclamate invece che condivise.",
        3: "La tua energia cade nelle loro parole e nel loro giro quotidiano: le conversazioni diventano rapide e calde, la battuta si fa flirt, e sei tu a scrivere per primo, a fare la domanda, a iniziare il discorso che andava iniziato. Accanto a te ritrovano la propria voce affilata e ti dicono cose che non hanno detto a nessuno. L'attrito è la stessa corrente al contrario — Marte qui può parlare sopra di loro, e un dibattito che per te era divertente per loro può essere stato un essere messi a tacere.",
        4: "La tua spinta va dritta nella loro casa e nel loro mondo privato: sei tu che riorganizzi la cucina, che affronti i parenti di cui si lamentano, che ti presenti alla porta con gli attrezzi. Si sentono smossi alle radici — più protetti, più esposti e più reattivi che in qualsiasi altro posto — e le liti tra voi tendono a succedere in casa e non in pubblico. È passione nella stanza più privata di una vita, quindi tratta le loro fondamenta con delicatezza: ciò che Marte rompe in una casa, Marte poi ci deve abitare.",
        5: "Qui Marte gioca: flirt, sesso, fuoco creativo e quel divertimento che fa ridere due persone per strada. Sei tu a proporre l'uscita, la sfida, il piano assurdo, e in tua compagnia si sentono più audaci e più attraenti del solito. L'ombra è la fame di applausi — un legame con Marte qui può restare entusiasmante senza mai diventare reale, e la gelosia o la competizione si insinuano ovunque l'attenzione venga condivisa.",
        6: "La tua spinta cade sulle loro giornate di lavoro — routine, palestra, burocrazia, la piccola manutenzione di una vita — e le cose si fanno: sei tu che sistemi l'agenda, che li porti dal medico, che non lasci accumulare le carte. Si sentono motivati e ispezionati allo stesso tempo, come se qualcuno controllasse la loro efficienza. Se spingi troppo, Marte qui diventa critica, e la stessa energia che migliora le loro giornate diventa il motivo per cui ti nascondono il disordine.",
        7: "Il tuo calore cade sulla partnership stessa: sei tu che inizi — la conversazione, il chiarimento, il passo successivo — e stare con te lo vivono come qualcosa di attivo e impossibile da ignorare. La chimica è diretta e inequivocabile, di quelle che la prima settimana fanno disdire gli impegni, e non si acquieta col tempo. Il lavoro qui è litigare bene: Marte in settima porta l'attrito subito in superficie, e una coppia che non sa discutere senza segnare punti si consuma.",
        8: "La tua spinta entra in ciò che tengono privato — desiderio, denaro, le parti di una vita che non si mostrano — e lì si muove con forza insolita: l'intimità va a fondo in fretta, e così le conversazioni che nessun altro ascolta. Si sentono esposti e attratti insieme, e qualcosa in loro vuole essere reclamato da te. Maneggia il potere con cura: Marte qui può diventare controllo del loro corpo, dei loro soldi o dei loro segreti, e ciò che viene preso con la pressione non torna mai a essere donato.",
        9: "La tua spinta allarga i loro orizzonti: sei tu che prenoti il viaggio, che apri la discussione su ciò in cui credono, che non li lasci rimpicciolirsi. Con te si sentono irrequieti e più grandi, e spesso prendono una decisione — un trasferimento, un corso di studi, un salto — che giravano da anni. Lascia che sia un invito: con Marte qui l'entusiasmo diventa facilmente insistenza, e la differenza tra ispirare qualcuno e spingerlo è tutta questa casa.",
        10: "La tua spinta cade sul loro nome nel mondo — l'ambizione, la reputazione, il lavoro per cui vogliono essere riconosciuti. Li provochi all'azione; sei tu che dici candidati, e loro salgono invece di accontentarsi. Può anche mettervi in competizione, perché Marte qui vuole merito e posizione, e una coppia che diventa un tabellone perde la facilità con cui era iniziata.",
        11: "La tua energia entra nel loro cerchio e nel loro futuro: sei tu che raduni il gruppo, che spingi avanti il piano condiviso, che tratti i loro amici come tuoi. Si sentono attivati su ciò che vogliono dalla vita, e in tua compagnia il quadro grande sembra raggiungibile. Bada alla pressione — Marte qui può travolgere i membri più quieti di un gruppo, e la lealtà che genera può lasciarli a scegliere tra te e la loro gente.",
        12: "Il tuo calore li raggiunge di traverso: nulla viene detto direttamente e tutto viene sentito — desiderio che affiora nei sogni, nell'irrequietezza, nel non riuscire a smettere di pensare a una conversazione che sembrava ordinaria. Può essere tenero, segreto e stranamente risanante, perché Marte qui agisce su ciò che una persona non ha mai ammesso di volere. Può anche essere il posto dove la rabbia va sottoterra: con Marte in dodicesima, ciò che non viene detto diventa rancore — dillo, o lascialo andare.",
      },
    },
    Lilith: {
      name: "Lilith Luna Nera",
      fem: true,
      verb: "adombra",
      houses: {
        1: "La tua presenza cade su come si vedono, e non è tanto lusinghiera quanto magnetica: qualcosa che avevano messo via — una fame, un'audacia, un modo di occupare lo spazio — riemerge vicino a te, e non riescono a nasconderlo del tutto. Si sentono visti in un modo eccitante e inquietante insieme, e questo cambia come si vestono, come parlano, come entrano in una stanza. Il rischio è che ti consegnino la firma della loro identità — o che ti puniscano per lo specchio che tieni.",
        2: "Il tuo magnetismo raggiunge ciò che vogliono e ciò che credono di potersi permettere: vicino a te l'appetito torna, e il calcolo prudente del loro valore si allenta — dicono il prezzo, chiedono l'aumento, comprano la cosa che si negavano. Possono anche sentirsi giudicati proprio lì, perché Lilith qui espone la fame sotto l'autosufficienza. Resta onesto: nel momento in cui iniziano a nasconderti quanto guadagnano o spendono, questa sovrapposizione è diventata vergogna con un testimone.",
        3: "La tua presenza attraversa le loro parole e va a cercare la frase che nessuno dice: le conversazioni con te arrivano all'indicibile — la confessione, la battuta tabù, la verità travestita da scherzo — e si scoprono a raccontarti ciò che non hanno mai raccontato. Si sentono letti più che ascoltati, il che è elettrizzante finché non diventa esposizione. Di' chiaramente ciò che intendi: con Lilith qui, ciò che è detto a metà diventa sospetto, e iniziate entrambi a riempire i vuoti con la lettura peggiore disponibile.",
        4: "Il tuo richiamo entra nella loro casa, nella loro famiglia e nel terreno da cui vengono — proprio i luoghi dove hanno imparato ciò che era permesso desiderare. Stare con te porta il sé esiliato nell'ambito domestico: la verità su un genitore esce a tavola, una vecchia vergogna trova finalmente un nome, e voi due potete costruire una casa che di proposito non assomiglia a quella in cui è cresciuto. Può anche ripetere la ferita originale, quindi rendi diversa la casa che condividete, di proposito: dite ciò che lì era indicibile, e non usate le vecchie armi.",
        5: "Il tuo magnetismo sveglia il loro piacere — desiderio, gioco, l'impulso di creare qualcosa solo per la gioia di farlo — e vicino a te osano farsi vedere mentre si divertono, che per molti è la cosa più difficile di tutte. Il romanticismo con te ha un bordo proibito, come se vi steste concedendo qualcosa, e il lavoro creativo che ne nasce è spesso il più onesto che abbiano fatto. Il pericolo è l'appetito senza fondo: con Lilith in quinta, il piacere può servire a evitare la conversazione ordinaria, e la gelosia arriva rapida dove l'attenzione si divide.",
        6: "La tua presenza raggiunge la loro vita quotidiana e trova il punto in cui fa silenziosamente male: il superlavoro, il sintomo che non dicono al medico, il risentimento sepolto sotto l'essere disponibili. Vicino a te la routine si crepa — saltano il dovere inutile, lasciano l'impegno che li prosciuga, dicono ad alta voce che sono stanchi. Può sembrare essere colti più che capiti, quindi offri la tua onestà senza l'ispezione: Lilith in sesta non sistema nulla umiliando un corpo fino al cambiamento.",
        7: "Il tuo richiamo cade sulla partnership stessa — ciò che vogliono da un compagno e ciò che è stato detto loro di accettare — e stare con te infrange una regola che non sapevano di seguire. Si sentono riconosciuti come la persona che sono con te e non come quella che si adatta, e per alcuni è la prima relazione che sia mai sembrata davvero onesta. Anche la ferita è proprio qui, quindi metteranno alla prova se li lascerai; non dar loro ragione sparendo, e non restare solo per essere necessario.",
        8: "Questo è il territorio di Lilith: desiderio, segreti, potere condiviso, le cose di cui una persona si vergogna di avere voglia. Li raggiungi a quella profondità senza provarci — l'attrazione è ingovernabile, le conversazioni non hanno fretta, e possono raccontarti cose che non hanno mai detto a nessuno per poi sentirsi esposti per averle dette. Può essere l'intimità più onesta che abbiano avuto, e può anche diventare un'ossessione che nessuno dei due sa nominare; la differenza è se la verità viene condivisa o soltanto usata.",
        9: "La tua presenza mette in discussione la loro fede — non la religione che professano, ma la storia più grande che si raccontano su come funziona la vita. Vicino a te le certezze ereditate iniziano a sembrare opinioni altrui, e cominciano a volere cose che era stato insegnato loro di non volere: un altro paese, un altro dio, un'altra versione di sé. Può essere una liberazione e può scuoterli via da un terreno di cui avevano bisogno, quindi lascia che arrivino alla loro verità: con Lilith qui, una convinzione spinta diventa una convinzione difesa.",
        10: "Il tuo magnetismo cade sul loro nome nel mondo — la persona che hanno costruito per essere accettati — e stare con te mette qualcosa di non approvato in mezzo a tutto questo: la relazione, la scelta, il desiderio che i colleghi o la famiglia non approverebbero. Si sentono più sé stessi in pubblico e più esposti in pubblico, insieme. Custodisci la loro posizione con la stessa cura della tua: Lilith in decima può costare a una persona la reputazione, e un legame che le fa pagare quel prezzo finirà per portartelo dentro.",
        11: "Il tuo richiamo entra nelle loro amicizie e nel loro futuro: sei l'outsider che sta bene dentro — quello che il loro cerchio non sa bene come classificare, il desiderio che avrebbero dovuto superare crescendo. Stare con te li rende più coraggiosi su ciò che vogliono dalla vita e più onesti con la loro gente, e può anche metterli tra te e il gruppo. Lascia loro la loro appartenenza: con Lilith in undicesima, costringere qualcuno a scegliere tra la sua tribù e il suo amore è il modo in cui l'esilio si ripete.",
        12: "La tua presenza lavora sotto tutto, senza nome: sognano di te, si sentono irrequieti senza sapere perché, e portano la sensazione di aver voluto questo prima — il richiamo agisce sotto le loro spiegazioni. Può essere il luogo più compassionevole di un tema, perché ciò che non è detto viene capito senza essere detto; può anche essere il posto dove tutto si nasconde, e dove la verità non arriva mai del tutto alla luce. Portaci dentro una frase semplice — di' cosa vuoi, di' cosa fa male — perché Lilith in dodicesima è la casa che finisce in silenzio.",
      },
    },
    Ceres: {
      name: "Cerere",
      fem: true,
      verb: "nutre",
      principle: "Cerere è l'asteroide del nutrimento — come si dà e si riceve cura, ciò di cui si ha bisogno per sentirsi accolti, e le perdite che hanno insegnato a badare a sé stessi.",
      gift: "La cura che arriva qui è concreta e non sentimentale: vecchie fame riemergono per essere saziate, e questa parte della vita impara cosa significa essere accuditi senza doverlo meritare. Che il prendersi cura resti un'offerta e non un dovere — Cerere può nutrire fino alla dipendenza con la stessa facilità con cui nutre fino alla forza.",
    },
    Pallas: {
      name: "Pallade",
      fem: true,
      verb: "legge",
      principle: "Pallade è l'asteroide della sapienza — la strategia, il riconoscere gli schemi e l'intelligenza creativa che vede la forma di un problema prima di chiunque altro.",
      gift: "Il tuo intuito attraversa questo ambito della loro vita: noti gli schemi a cui sono troppo vicini per vederli, e il consiglio tende ad arrivare nel momento in cui erano pronti a riceverlo. Attento a non diventare il loro stratega invece che un pari — questa sapienza serve meglio quando è offerta, non imposta.",
    },
    Juno: {
      name: "Giunone",
      fem: true,
      verb: "lega",
      principle: "Giunone è l'asteroide dell'impegno — il patto d'anima nella coppia, le condizioni con cui si dice sì e quelle con cui si riesce a restare.",
      gift: "È qui che sentono insieme il peso e il riparo del patto, e cominciano a misurare cosa significa unione da ciò che vedono in te. Dove la promessa è onorata questa casa diventa il terreno su cui stanno in piedi; dove è presa alla leggera, è proprio qui che sentono la crepa.",
    },
    Vesta: {
      name: "Vesta",
      fem: true,
      verb: "consacra",
      principle: "Vesta è l'asteroide della devozione sacra — la fiamma che si custodisce, la concentrazione che si protegge, la parte di sé che non accetta di essere spesa con leggerezza.",
      gift: "Un fuoco silenzioso si accende in questo ambito della loro vita: attraverso di te quest'area diventa qualcosa che trattano come sacro e non come ordinario. Il dono chiede rispetto per ciò che si tiene in privato — la devozione offerta purifica, la devozione pretesa diventa una gabbia.",
    },
    Eros: {
      name: "Eros",
      verb: "accende",
      principle: "Eros è l'asteroide del desiderio dell'anima — la spinta erotica che trascina verso ciò che si vuole davvero, e la fame che sta sotto la fame.",
      gift: "Il desiderio arriva attraverso di te in questa parte della loro vita, spesso più netto e preciso di quanto si aspettassero, e può sollevare l'intero ambito in una luce vivida. Trattalo con onestà — Eros risveglia ciò che una persona desidera davvero, e il desiderio con cui si gioca lascia la casa bruciacchiata.",
    },
    Industria: {
      name: "Industria",
      fem: true,
      verb: "edifica",
      principle: "Industria è l'asteroide della vocazione — il lavoro devoto, il mestiere che si è chiamati a costruire, la fatica offerta come forma d'amore.",
      gift: "La tua diligenza dà a quest'area una forma che prima non aveva, e imparano da te che il lavoro può essere una forma di devozione. Attento a che la cura artigianale non diventi perfezionismo — qui conta costruire e continuare a costruire, non finire.",
    },
    Karma: {
      name: "Karma",
      verb: "segna",
      principle: "Karma è l'asteroide della conseguenza — la bilancia di causa ed effetto, i debiti portati dentro, lo schema che si continua a incontrare finché non lo si comprende.",
      gift: "Ciò che hanno fatto in quest'area torna a farsi guardare, e tu sei spesso lo specchio che lo rende visibile. Nulla qui è una condanna — il peso è presente per essere capito e deposto, non per essere pagato all'infinito.",
    },
    Destiny: {
      name: "Destiny",
      verb: "chiama attraverso",
      principle: "Destiny è l'asteroide dello scopo — il senso che una vita abbia una direzione, e la spinta verso la parte di essa che va percorsa.",
      gift: "È qui che sentono il richiamo di una direzione più grande, e la tua presenza tende a rendere la chiamata difficile da ignorare. Che sia un invito e non un appuntamento — il destino scelto apre, il destino assegnato pesa soltanto.",
    },
    Amor: {
      name: "Amor",
      verb: "avvolge d'amore",
      principle: "Amor è l'asteroide dell'amore dell'anima — l'affetto che riconosce l'essenza dell'altro, e l'amore che vuole l'amato intero più che comodo.",
      gift: "Qui sono amati in un modo che vede tutto di loro, e quest'area si addolcisce sotto quello sguardo. Il rischio è l'idealizzazione — un amore che vede l'anima deve saper vedere anche la persona umana e ordinaria che ha davanti.",
    },
    Chiron: {
      name: "Chirone",
      verb: "sfiora",
      principle: "Chirone è il guaritore ferito — il punto di una persona che non si chiude mai del tutto, e il dono insolito cresciuto intorno a quella ferita.",
      gift: "È terreno delicato: la tua presenza qui può riaprire una vecchia ferita oppure dare loro il primo posto in cui si sono sentiti davvero capiti, e spesso entrambe le cose insieme. La guarigione appartiene a loro; la tua parte è restare saldo mentre accade, non eseguire la cura.",
    },
    Fortuna: {
      name: "Fortuna",
      fem: true,
      verb: "fa girare",
      principle: "Fortuna è l'asteroide della sorte — la ruota della buona sorte e dei cicli, e l'equanimità con cui si cavalca ciò che non si può controllare.",
      gift: "Le porte si aprono in quest'area della loro vita attraverso di te, a volte senza sforzo né spiegazione, e il loro rapporto con la sorte prende forma da ciò che vedono fare a te con la tua. Che la facilità resti onesta — la fortuna celebrata e condivisa cresce, la fortuna stretta finisce.",
    },
    Valentine: {
      name: "Valentine",
      verb: "alimenta",
      principle: "Valentine è l'asteroide dell'amore disinteressato — la devozione che dà senza contare, e il confine oltre il quale il dono diventa cancellazione di sé.",
      gift: "Qui ricevono un amore che non chiede nulla in cambio, ed è forse la cosa più risanante dell'intero ambito. Tieni la linea prima della cancellazione di sé — il dono resta integro solo se resta integro chi dona.",
    },
    Atlas: {
      name: "Atlante",
      verb: "sostiene",
      principle: "Atlante è l'asteroide della resistenza — il peso che si porta, la forza costruita portandolo, e la domanda se quel peso fosse davvero tuo da prendere.",
      gift: "Rendi stabile ciò che portavano da soli, e questa parte della vita diventa sopportabile come non lo era da tempo. Bada a ciò che ti offri di portare — la forza diventa una gabbia quando il peso non viene mai deposto.",
    },
    SouthNode: {
      name: "Nodo Sud",
      verb: "riecheggia in",
      principle: "Il Nodo Sud è il passato karmico — i doni già padroneggiati, lo schema in cui si ricade, la comodità che sembra casa perché è antica.",
      gift: "Quest'area viene ricordata attraverso di te più che scoperta, e vecchia abilità e vecchia abitudine arrivano insieme. Che la familiarità sia un fondamento e non un luogo di riposo — il passato è dove sono forti, non dove sono destinati a restare.",
    },
  },
};

// ── Español ──
const ES = {
  open: (subject, name, verb, possessor, house, realm) =>
    `${subject} ${name} ${verb} ${possessor} ${house}ª casa, ${realm}.`,
  subject: (youToThem) => (youToThem ? "Tu" : "Su"),
  possessor: (youToThem) => (youToThem ? "su" : "tu"),
  realms: {
    1: "el yo y la primera impresión, el umbral de la identidad",
    2: "los valores y lo que se atesora, el tesoro del alma",
    3: "la comunicación y el camino cercano, las palabras entre vecinos",
    4: "el hogar, las raíces y la familia, el suelo ancestral",
    5: "la alegría, la creación y el juego del corazón, el campo del amor",
    6: "el servicio, la salud y el ritmo diario, la devoción de lo cotidiano",
    7: "la pareja y el espejo del otro, el vínculo de dos",
    8: "la transformación y las profundidades compartidas, las aguas hondas del destino",
    9: "el sentido, el viaje y el camino lejano, la búsqueda de la verdad",
    10: "la vocación, la carrera y la cumbre pública, la corona del propósito",
    11: "las esperanzas, los sueños y los espíritus afines, el círculo de estrellas",
    12: "lo invisible y el templo oculto, las corrientes bajo todas las cosas",
  },
  bodies: {
    Sun: {
      name: "Sol",
      verb: "ilumina",
      houses: {
        1: "Tu aprecio llega a todo su ser — su estilo, sus modales, su manera de moverse por el mundo — y lo reciben como aprobación: se sienten más ellos mismos en tu compañía y bajan la guardia sin casi darse cuenta. Es una de las superposiciones más cálidas que existen: dos personas que simplemente parecen estar en la misma página. El único riesgo real es la inflación mutua, cada uno sosteniendo la imagen del otro en lugar de mirarlo de verdad.",
        2: "Aquí se sienten valorados, y el valor es concreto: tu estima alcanza su dinero, su comodidad y su sentido de lo que valen. Contigo trabajan bien hacia algo práctico, y sentirse necesarios para ti eleva su confianza. Su sombra es ser tratados como un recurso: si perciben que tu interés está en lo que aportan, se sentirán usados mucho antes de decirlo.",
        3: "Tu calor cae en sus palabras cotidianas y en su mundo cercano: las conversaciones se alargan, vuelve la curiosidad, el día corriente se ilumina. Te encuentran sensato y claro, y en tu presencia se descubren más lúcidos y rápidos. El aviso es pequeño pero real: pueden empezar a remitirse a tu versión de las cosas en vez de fiarse de la suya.",
        4: "Es la familiaridad más profunda de todas las superposiciones del Sol: tu presencia aterriza en su hogar y sus raíces, y desde el principio sienten que te conocen de siempre, confiando sin defensas. La seguridad llega del estómago, no del banco: sienten que nadie puede hacerles daño mientras estás cerca, y poner casa juntos les sale natural. Su sombra es que el hogar también se apaga cuando faltas, y toda su sensación de seguridad pasa a ser algo que sostienes tú.",
        5: "Tu luz cae en su alegría, y la alegría es lo que el Sol hace mejor: placer, juego, romance y deleite creativo salen fáciles aquí, y te encuentran bello de un modo que tiene poco que ver con la lógica. Se sienten adorados, y la vida les sabe dulce mientras están juntos. El aviso es el velo rosa: esta superposición ama sin construir necesariamente, y el placer puede sustituir en silencio al compromiso.",
        6: "Tu luz cae en sus días de trabajo — rutinas, salud, el pequeño mantenimiento de una vida — y el esfuerzo gana un propósito. Uno de los dos organiza y el otro ayuda, y juntos son notablemente productivos. Cuidado con el desequilibrio: quien ayuda puede deslizarse hacia el servicio, y el servicio que nadie nombra se convierte en resentimiento.",
        7: "Aquí los encuentras como la mitad que faltaba: sienten que encajan contigo como con nadie, y te reciben como una parte perdida de sí mismos. El vínculo es intensamente real y puede ser intensamente incómodo, porque quien te completa puede vivir dentro de tu cabeza. La tarea de esta casa es el equilibrio: sostener quién es cada uno mientras el otro los hace enteros.",
        8: "Tu luz entra en lo que tienen enterrado: intimidad, dinero compartido, las partes de sí que no muestran. No es una superposición cómoda: es magnética, inquietante, difícil de abandonar, y despierta hambres que no sabían que tenían. Afrontada con honestidad puede transformarles; afrontada a la ligera se vuelve posesión, y a ninguno de los dos le resultará fácil irse.",
        9: "Tu luz cae en sus convicciones y sus horizontes: amplías su mundo, contigo viajan más lejos, y descubren que ven la vida de un modo muy parecido al tuyo. Se enseñan mutuamente, y el terreno aquí es de amistad verdadera: ideas, fe y causas compartidas. Ojo con el discipulado: admirar una visión del mundo no es lo mismo que tener una.",
        10: "Tu luz cae en su vocación, y llega con autoridad: consideran sólido tu juicio, dan por hecho que ves las cosas con más claridad que ellos, y bajo tu respeto ganan confianza en sí mismos. Es poderosa para todo lo que se construye en el mundo juntos: un negocio, una vida pública, un propósito. Su sombra es una jerarquía silenciosa, donde la última palabra es siempre de uno.",
        11: "Aquí está primero la amistad: tu luz cae en sus esperanzas y su círculo, y se sienten aceptados, sin juicio, libres de pensar en voz alta contigo. Nada aquí pesa: se animan los sueños imposibles en lugar de desmontarlos, y la facilidad es auténtica. El riesgo es que la facilidad sustituya a la profundidad: el vínculo se queda cordial mientras lo tierno no se dice.",
        12: "Tu luz cae en lo que esconden, y el resultado es fascinación: te encuentran extraño, exótico, difícil de leer, atraídos contra su propio buen juicio. Hay compasión verdadera en esta casa y también verdadera niebla: pueden no entenderse en absoluto y sentir aun así el tirón. Exige una paciencia fuera de lo común, y lo que da es silencioso, privado y a menudo extrañamente fatídico.",
      },
    },
    Moon: {
      name: "Luna",
      verb: "suaviza",
      houses: {
        1: "Aquí los sentimientos están a salvo: tu apertura toca un punto tierno en ellos, y hacen salir un lado delicado y cuidador de sí mismos que quizá no sabían que tenían. Bajan la guardia contigo por instinto, y el intercambio es cálido en las dos direcciones: una de las superposiciones más fuertes para una vida compartida. El riesgo es la fusión de estados de ánimo: en un vínculo tan poroso se vuelve difícil decir de quién es el sentimiento que se siente.",
        2: "Tu sentir alcanza su dinero, su comodidad y su sentido del valor: sentirse queridos por ti les hace sentirse valiosos, y responden con una generosidad práctica y estable. Es una superposición tierna más que romántica: la satisfacción está en ser necesarios, y nutre en silencio. Cuidado con la posesión: si perciben que tu interés está en lo que aportan, aprietan la presa y el amor tiene menos espacio para crecer.",
        3: "Tus estados de ánimo caen en sus palabras y en su ronda diaria, y lo ordinario se vuelve compañía: te parece sensato su modo de hacer las cosas y se lo dices, ellos piensan en ti a menudo durante el día, y hablar entre vosotros es fácil y productivo. No es una superposición romántica, pero sí amistosa y aligera cualquier vínculo. El aviso es el ánimo como clima: leen tus silencios, y lo que no se dice llega con la misma fuerza que lo que se dice.",
        4: "Tu sentir cae en su hogar y sus raíces, y es la más familiar de todas las superposiciones de la Luna: te sienten familia, profunda e instintivamente, con la cercanía y la fricción que trae la familia. El vínculo va hasta la sangre y antes de las palabras: consuelo, pertenencia y viejos patrones removidos a la vez. Su sombra es esa misma profundidad: puede ser tan intensa que necesiten distancia para respirar, y fría en el momento en que tu presencia se retira.",
        5: "Tu sentir cae en su alegría: placer, juego y romance salen naturales, te ven como algo hermoso y les halaga tu aprecio, y el afecto se muestra abiertamente en lugar de deducirse. Es una de las posiciones más cálidas para que el amor crezca. El aviso es el apetito: un vínculo siempre cálido y siempre divertido tiene poca práctica con el tiempo corriente.",
        6: "Tu sentir se expresa como cuidado concreto — comidas, rutinas, el pequeño mantenimiento de los días de otra persona — y se sienten atendidos de un modo que rara vez nombran. Juntos son amables y productivos, y uno de los dos carga naturalmente lo que al otro le pesa. Cuidado con las cuentas: el cuidado dado libremente es un don; el cuidado dado sin fin y sin reconocimiento se vuelve un martirio silencioso.",
        7: "Tu sentir cae sobre la pareja misma: necesidades, ánimos y comodidades se vuelven un clima compartido, y estar juntos simplemente parece natural: una de las superposiciones lunares más fuertes para el matrimonio. Son acogedores y poco exigentes entre sí, y el vínculo gana permanencia más que emoción. El riesgo es el parte meteorológico: uno sostiene los sentimientos y el otro sostiene el paraguas, y quien sostiene el paraguas acaba cansándose.",
        8: "Tu sentir entra en lo que guardan en privado — intimidad, recursos compartidos, agua profunda — y es potente y difícil a la vez: atracción a un nivel que ignora la lógica, más el impulso de ir más lejos de lo que ambos preveían. Donde hay medida, esta profundidad nutre; donde no la hay, saca lo peor de los dos. Es un vínculo difícil de dejar y difícil de asentar, y tiende a volver años después como si estuviera sin terminar.",
        9: "Tu sentir cae en sus convicciones: los idealizas, los ves más grandes y mejores de como se ven, y sus horizontes se ensanchan bajo tu fe. Responden volviéndose más de lo que eran, y comparten actitudes, causas y dirección más que simple afecto. Ojo con el pedestal: la admiración convertida en dependencia deja de ser un don, y la distancia (a veces literal) tienta a esta casa.",
        10: "Tu sentir cae en su posición en el mundo y en sus ambiciones, y el resultado es práctico más que privado: juntos son un equipo formidable, y su vida pública se calienta con tu apoyo. La cercanía es real pero impersonal: el vínculo funciona mejor cuando trabaja hacia algo. Su sombra es el trofeo: ser querido por lo que uno representa, o mostrado en lugar de sostenido.",
        11: "Tu sentir cae en sus esperanzas y su círculo, y es una superposición feliz: se sienten a gusto contigo de inmediato, como si te conocieran de toda la vida, y ninguno se preocupa por la impresión que causa. Nada se interpreta, y esta posición puede calmar lo que entre vosotros es difícil. El aviso es que puede quedarse en un castillo en el aire: una posibilidad hermosísima, cálida y no realizada, si nadie construye el camino.",
        12: "Tu sentir cae en lo que esconden, y la ternura es real pero la confianza es difícil: perciben en ti algo que no logran leer, tú lo percibes en ellos, y en el punto donde la honestidad aún no ha llegado se forma un vínculo privado y parecido a un sueño. La compasión fluye libre aquí: cuidado dado sin que se pida, a veces sin que se conozca. Sin embargo, si queda sin decirse, esta casa engendra duda, y la duda llega más hondo que cualquier consuelo.",
      },
    },
    Venus: {
      name: "Venus",
      verb: "adorna",
      houses: {
        1: "Te gusta su aspecto — su estilo, sus modales, su porte — y te gusta que te vean con ellos; el aprecio llega a todo su ser y bajo esa mirada florecen. Es una superposición profundamente halagadora, y su riesgo es la superficie: la admiración puede quedarse en lo externo, y entonces acabarán deseando ser queridos también en su lado más común y menos presentable.",
        2: "Tu afecto alcanza su dinero, sus comodidades y su sentido del valor: les haces sentirse valiosos y deseables, y juntos disfrutan con facilidad de las cosas buenas de la vida. Su lado más duro es el interés: el placer por lo que esto te aporta puede volverles cautos, y el dar tiene que ser genuino en las dos direcciones.",
        3: "Tu calor cae en sus palabras y en su mundo cotidiano: hablar es fácil y agradable, te sientes cómodo siendo tú mismo con ellos, y en tu compañía se sienten felices y comprendidos. Es amistad antes que romance, amable y poco exigente, y aligera cualquier vínculo que toca, el amor incluido.",
        4: "Tu afecto entra en su hogar y sus raíces, y el impulso es profundo: quieres darles todo y construir algo privado juntos. A su lado hay a menudo una vacilación, una defensa contra el dolor, y ellos leen esa reserva como falta de amor. Donde te atreves a abrir la puerta entera, esta posición crea un hogar; donde la dejas entornada, la misma profundidad se vuelve incomodidad.",
        5: "Aquí Venus está en su máximo encanto: los ves como lo más hermoso de la tierra, ellos se sienten adorados como por nadie, y el juego, el romance y el placer son naturales entre vosotros. Tu afecto perdona cualquier defecto, que es exactamente el encanto y exactamente el peligro: conviene mantener un ojo en la ilusión de perfección.",
        6: "Tu afecto se muestra en lo cotidiano y en el cuidado práctico: hacer las pequeñas cosas el uno por el otro, hacer agradable la rutina, convertir las tareas de una vida en algo compartido; hay una belleza real y nada aparatosa en todo esto. No es una superposición pasional, así que no vivirá solo de deseo: su valor aparece a largo plazo, o dentro de un vínculo que ya tiene fuego.",
        7: "Aquí los ves como la pareja que buscabas, y ellos se sienten encontrados y no acomodados, porque tu atención simplemente encaja en ellos: donde uno es fuerte el otro es débil, y las piezas se acoplan. Es una de las superposiciones románticas más fuertes que existen, y el aviso tiene que ver con la expectativa: deben querer de verdad lo que se les ofrece, o el encaje se convierte en invasión.",
        8: "Tu afecto va al fondo y prende: esta superposición es íntima, magnética, rara vez casual, y el vínculo entra bajo la piel de vuestros secretos. El placer aquí es intenso y a menudo transforma a los dos, y lo mismo hace el apego, que puede enredarse tanto que a ninguno le resulte fácil irse limpiamente.",
        9: "Tu afecto cae en sus convicciones y sus horizontes: os gustan los mismos placeres, les muestras cómo disfrutar de cosas que se tomaban en serio, y entre vosotros se abren diversión, humor y mundos compartidos. Contigo ven un futuro. No es profundamente emocional, pero sí sinceramente generosa: una amistad cálida que agranda cualquier vínculo.",
        10: "Tu afecto sirve al trabajo que compartís: ellos ven en ti talento y visión, tú ves a través de ellos un camino posible, y juntos podéis construir en el mundo algo que dure. Es una superposición productiva y mutuamente útil: el encuentro de competencias más que de almas. Cuidado con las cuentas: cuando solo se disfrutan los resultados, el afecto se queda sin cuidado.",
        11: "Tu afecto empieza como simpatía: los aceptas de inmediato, curioso por sus esperanzas y su mundo interior, y ellos se sienten seguros de ser exactamente tan raros como son. Aquí no hay miedo al rechazo, y la facilidad es real y mutua. Su riesgo es quedarse en lo agradable: esta superposición hace amistades espléndidas y puede sostener un amor, pero no hará por vosotros el trabajo emocional profundo.",
        12: "Tu afecto se vuelve privado y parecido a un sueño: algo aquí te mueve de modos que no muestras, y con ellos puedes descubrirte más necesitado y vulnerable que con nadie. El vínculo tiene una cualidad no dicha, casi de otro mundo, y también una fragilidad, porque no alcanzan a leer lo que sientes. Disfruta con honestidad de lo que hay: lo que queda sin decir tiende a disolverse solo.",
      },
    },
    Pluto: {
      name: "Plutón",
      verb: "transforma",
      houses: {
        1: "Tu presencia aterriza en todo su ser, y no hay neutralidad: te sientes atraído por ellos con una intensidad que se parece a la gravedad, y lo notan en el cuerpo — más poderosos, más visibles y de algún modo expuestos. Donde esta superposición es honesta, remodela cómo se ven a sí mismos; donde no lo es, se vuelve una lucha silenciosa sobre quién define a quién.",
        2: "Tu atención alcanza su dinero, sus recursos y su sentido del valor, y va al fondo: posesión y valores se cargan de intensidad, y las finanzas compartidas pueden unir a dos personas con fuerza o convertirse en una prueba de poder. Vivida con conciencia puede reconstruir de verdad su vida material; vivida sin ella se vuelve control disfrazado de cuidado.",
        3: "Tu presencia electriza sus palabras: contigo las conversaciones pasan de las convenciones a lo que suelen callar, y pueden confiarte verdades que nunca han dicho en voz alta. Es un vínculo que no puede quedarse en la charla, y en el que las palabras pesan: una frase dicha sin cuidado deja una marca que dura.",
        4: "Tu presencia entra en su hogar y sus raíces y remueve lo que estaba enterrado: patrones familiares, viejas lealtades y viejos duelos vuelven a la superficie, y el vínculo se siente ancestral, fatal, imposible de tomar a la ligera. Puede sanar una historia familiar a través de vosotros, y también puede reproducir justo el patrón del que huyeron. Muévete con delicadeza en esta casa: aquí no existe el término medio.",
        5: "Tu presencia carga su alegría, y se vuelve posesiva: el romance arde rápido y fuerte, el placer es total, y tanto la vida creativa como la amorosa reciben una potencia que antes no tenían. El peligro en esta casa es la posesión: una pasión que no soporta compartir, o que convierte a una persona en una propiedad. Que siga siendo fuego y no una presa.",
        6: "Tu presencia cae en su trabajo diario, su salud y sus hábitos, y los remodela: ves exactamente dónde fallan sus rutinas, y hay una vena reformadora en esta superposición, el deseo de mejorar cómo viven. Como apoyo puede cambiar una vida para mejor; como control convierte su cuerpo y su agenda en un territorio: vale la pena preguntarse de quién es la vida que se está cambiando.",
        7: "Tu presencia cae sobre la pareja misma, y es pesada: viven el vínculo como un compromiso que los transforma, que no se puede tomar a la ligera ni a medias. Esta superposición da a las relaciones una permanencia enorme y, a la vez, la sombra del poder en la pareja: quién cede, quién decide, quién carga el peso no dicho. Donde elegís el vínculo libremente, se convierte en la construcción de los dos.",
        8: "Esta es la casa de Plutón, y la superposición toca su extremo: intimidad, recursos compartidos, secretos y las partes ocultas de una vida son empujadas a revelarse y rehacerse. La atracción es profunda y a menudo compulsiva, y ninguno de los dos saldrá sin cambios. La honestidad es la única vía segura: lo que aquí se retiene no se queda escondido, solo tarda más en salir.",
        9: "Tu presencia cae en sus convicciones y sus horizontes, y convierte la fe en intensidad: las creencias se vuelven totales, el camino lejano se vuelve peregrinación, y te viven como alguien que cambia su manera de ver el mundo. Puede liberarles de una fe heredada y también endurecerla, porque la intensidad no es automáticamente verdad. Deja que su visión se amplíe en lugar de ser sustituida.",
        10: "Tu presencia cae en su vocación y su posición pública, y se convierte en una cuestión de poder: la ambición se enciende, y el vínculo suele llevar un impulso feroz por construir, lograr y ser vistos. Es una posición formidable para todo lo que se edifica en el mundo juntos, y el riesgo está en la jerarquía: alguien es la autoridad, alguien la fuerza que está detrás, y ese reparto hay que elegirlo, no darlo por hecho.",
        11: "Tu presencia cae en sus esperanzas y su círculo, y trae intensidad a lo colectivo: la amistad es profunda, casi tribal, y el vínculo puede remodelar todo un grupo, una causa, un sueño compartido. Contigo sienten que pueden ser plenamente ellos mismos, y hay una libertad insólita junto a la profundidad. El aviso es la gravedad del grupo: una convicción compartida puede volverse una lealtad que nadie cuestiona.",
        12: "Tu presencia cae en lo que esconden, y el efecto es profundo y no dicho: tocas sus sueños, su compasión y los duelos que nunca han nombrado, y el vínculo puede parecer más algo recordado que algo empezado. Aquí es donde una persona se transforma en privado, y el riesgo es esa misma privacidad: un vínculo que nunca sale a la luz puede volverse el lugar donde uno de los dos carga en silencio el peso del otro.",
      },
    },
    Mars: {
      name: "Marte",
      verb: "enciende",
      houses: {
        1: "Tu presencia actúa en ellos físicamente antes de significar nada: la habitación se afila cuando entras, se enderezan, hablan más rápido, se sienten más vivos y más desafiados que hace una hora. El deseo aquí es directo y sin vergüenza: de los que hacen que dos personas se acerquen más de lo que pretendían, y que rara vez necesitan interpretación. La línea que hay que vigilar es la fuerza: el mismo calor que los despierta puede sentirse como un empujón, y pueden ceder en el momento para guardártelo después.",
        2: "Tu impulso alcanza su dinero, su cuerpo y su sentido de lo que valen, y quiere algo concreto que mostrar: tú eres quien dice hagámoslo de una vez sobre el plan de ahorro, la reparación, la compra que mejoraría de verdad su vida. Contigo se sienten más firmes y más físicos, más conscientes de lo que quieren y de lo que no piensan ceder. Cuidado con el apetito: con Marte aquí el deseo se vuelve fácilmente posesión, y sus recursos empiezan a parecer reclamados en lugar de compartidos.",
        3: "Tu energía cae en sus palabras y en su ronda diaria: las conversaciones van rápidas y calientes, la broma se vuelve flirteo, y tú eres quien escribe primero, quien pregunta, quien empieza la conversación que había que empezar. A tu lado recuperan su propia voz afilada y te dicen cosas que no han dicho a nadie. La fricción es esa misma corriente al revés: Marte aquí puede hablarles por encima, y un debate que para ti era divertido para ellos puede haber sido quedar en silencio.",
        4: "Tu impulso entra directo en su hogar y su mundo privado: tú eres quien reorganiza la cocina, quien enfrenta a los parientes de los que se quejan, quien aparece en la puerta con herramientas. Se sienten removidos hasta la raíz — más protegidos, más expuestos y más reactivos que en cualquier otro sitio — y las peleas entre vosotros tienden a ocurrir en casa y no en público. Es pasión en la habitación más privada de una vida, así que trata sus cimientos con delicadeza: lo que Marte rompe en una casa, Marte tiene que habitarlo después.",
        5: "Aquí Marte juega: flirteo, sexo, fuego creativo y esa diversión que hace reír a dos personas por la calle. Tú eres quien propone la cita, el reto, el plan absurdo, y en tu compañía se sienten más audaces y más atractivos de lo habitual. Su sombra es el hambre de aplauso: un vínculo con Marte aquí puede quedarse emocionante sin volverse nunca real, y los celos o la competencia se cuelan donde la atención se reparte.",
        6: "Tu impulso cae en sus días de trabajo — rutinas, gimnasio, papeleo, el pequeño mantenimiento de una vida — y las cosas se hacen: tú eres quien arregla la agenda, quien les lleva al médico, quien no deja que se acumulen los papeles. Se sienten motivados e inspeccionados a la vez, como si alguien vigilara su eficiencia. Si empujas demasiado, Marte aquí se vuelve crítica, y la misma energía que mejora sus días es la razón por la que te esconden el desorden.",
        7: "Tu calor cae sobre la pareja misma: tú inicias — la conversación, el careo, el paso siguiente — y estar contigo lo viven como algo activo e imposible de ignorar. La química es directa e inconfundible, de las que la primera semana hacen cancelar planes, y no se apaga con el tiempo. El trabajo aquí es discutir bien: Marte en la séptima saca la fricción a la superficie rápido, y una pareja que no sabe discutir sin apuntar puntos se desgasta.",
        8: "Tu impulso entra en lo que guardan en privado — deseo, dinero, las partes de una vida que no se muestran — y allí se mueve con fuerza inusual: la intimidad llega al fondo rápido, y también las conversaciones que nadie más escucha. Se sienten expuestos y atraídos a la vez, y algo en ellos quiere ser reclamado por ti. Maneja el poder con cuidado: Marte aquí puede volverse control de su cuerpo, su dinero o sus secretos, y lo que se toma por presión nunca vuelve a entregarse libremente.",
        9: "Tu impulso empuja sus horizontes: tú eres quien reserva el viaje, quien abre la discusión sobre lo que creen, quien no les deja quedarse pequeños. Contigo se sienten inquietos y más grandes, y a menudo toman una decisión — una mudanza, unos estudios, un salto — que llevaban años rondando. Déjalo ser una invitación: con Marte aquí el entusiasmo se vuelve fácilmente insistencia, y la diferencia entre inspirar a alguien y empujarlo es toda esta casa.",
        10: "Tu impulso cae en su nombre en el mundo: la ambición, la reputación, el trabajo por el que quieren ser reconocidos. Les provocas a la acción; tú eres quien dice preséntate, y suben en lugar de conformarse. También puede poneros a competir, porque Marte aquí quiere mérito y rango, y una pareja que se convierte en un marcador pierde la facilidad con la que empezó.",
        11: "Tu energía entra en su círculo y en su futuro: tú eres quien reúne al grupo, quien empuja el plan compartido, quien trata a sus amigos como tuyos. Se sienten activados respecto a lo que quieren de la vida, y en tu compañía el cuadro grande parece alcanzable. Cuidado con la presión: Marte aquí puede arrollar a los miembros más callados de un grupo, y la lealtad que genera puede dejarles eligiendo entre tú y los suyos.",
        12: "Tu calor les alcanza de través: nada se dice directamente y todo se siente — deseo que aparece en sueños, en la inquietud, en no poder dejar de pensar en una conversación que parecía corriente. Puede ser tierno, secreto y extrañamente sanador, porque Marte aquí actúa sobre lo que una persona nunca ha admitido querer. También puede ser el lugar donde la rabia se va bajo tierra: con Marte en la duodécima, lo que no se dice se vuelve resentimiento; dilo, o suéltalo.",
      },
    },
    Lilith: {
      name: "Lilith Luna Negra",
      verb: "ensombrece",
      houses: {
        1: "Tu presencia cae en cómo se ven a sí mismos, y no es tanto halagadora como magnética: algo que habían guardado — un hambre, una audacia, una manera de ocupar el espacio — vuelve delante de ti, y no logran esconderlo del todo. Se sienten vistos de un modo excitante e inquietante a la vez, y eso cambia cómo se visten, cómo hablan, cómo entran en una sala. El riesgo es que te entreguen la firma de su identidad, o que te castiguen por el espejo que sostienes.",
        2: "Tu magnetismo alcanza lo que quieren y lo que creen que se les permite tener: cerca de ti el apetito vuelve, y el cálculo prudente de su valor se afloja — dicen el precio, piden el aumento, compran eso que se estaban negando. También pueden sentirse juzgados justo ahí, porque Lilith aquí expone el hambre que hay debajo de la autosuficiencia. Mantenlo honesto: en el momento en que empiezan a esconderte lo que ganan o gastan, esta superposición se ha convertido en vergüenza con testigo.",
        3: "Tu presencia recorre sus palabras y va a buscar la frase que nadie dice: las conversaciones contigo llegan a lo indecible — la confesión, el chiste tabú, la verdad disfrazada de broma — y se descubren contándote lo que nunca han contado. Se sienten leídos más que escuchados, lo cual es electrizante hasta que se vuelve exposición. Di con claridad lo que quieres decir: con Lilith aquí, lo que se dice a medias se vuelve sospecha, y ambos empezáis a llenar los huecos con la peor lectura disponible.",
        4: "Tu tirón entra en su hogar, su familia y el suelo del que vienen — justo los lugares donde aprendieron qué estaba permitido desear. Estar contigo saca al yo desterrado en el ámbito doméstico: la verdad sobre un padre o una madre sale a la mesa, una vieja vergüenza encuentra por fin nombre, y vosotros dos podéis construir un hogar que a propósito no se parece al de su infancia. También puede repetir la herida original, así que haced distinta la casa que compartís, a propósito: decid lo que allí era indecible, y no uséis las viejas armas.",
        5: "Tu magnetismo despierta su placer — deseo, juego, el impulso de crear algo solo por la alegría de hacerlo — y cerca de ti se atreven a dejarse ver disfrutando, que para muchos es lo más difícil de todo. El romance contigo tiene un borde prohibido, como si os estuvierais concediendo algo, y el trabajo creativo que sale de ahí suele ser el más honesto que han hecho. Su peligro es el apetito sin fondo: con Lilith en la quinta, el placer puede servir para evitar la conversación corriente, y los celos llegan rápidos donde la atención se comparte.",
        6: "Tu presencia alcanza su vida diaria y encuentra el punto donde duele en silencio: el exceso de trabajo, el síntoma que no le cuentan al médico, el resentimiento enterrado bajo ser servicial. Cerca de ti la rutina se agrieta: saltan el deber inútil, dejan el compromiso que les drena, dicen en voz alta que están cansados. Puede parecer ser pillados más que comprendidos, así que ofrece tu honestidad sin la inspección: Lilith en la sexta no arregla nada avergonzando a un cuerpo hasta que cambie.",
        7: "Tu tirón cae sobre la pareja misma — lo que quieren de un compañero y lo que se les dijo que aceptaran — y estar contigo rompe una regla que no sabían que seguían. Se sienten reconocidos como la persona que son contigo y no como la que encaja, y para algunos es la primera relación que les ha parecido de verdad honesta. La herida también está aquí, así que pondrán a prueba si vas a marcharte; no les des la razón desapareciendo, y no te quedes solo por ser necesario.",
        8: "Este es el territorio de Lilith: deseo, secretos, poder compartido, las cosas de las que una persona se avergüenza de tener ganas. Les alcanzas a esa profundidad sin proponértelo: la atracción es ingobernable, las conversaciones no tienen prisa, y pueden contarte cosas que no han contado a nadie para luego sentirse expuestos por haberlas dicho. Puede ser la intimidad más honesta que hayan tenido, y también puede volverse una obsesión que ninguno sabe nombrar; la diferencia es si la verdad se comparte o solo se usa.",
        9: "Tu presencia cuestiona su fe — no la religión que profesan, sino la historia mayor que se cuentan sobre cómo funciona la vida. Cerca de ti las certezas heredadas empiezan a parecer opiniones ajenas, y empiezan a querer cosas que se les enseñó a no querer: otro país, otro dios, otra versión de sí mismos. Puede ser una liberación y puede sacudirles de un suelo que necesitaban, así que deja que lleguen a su propia verdad: con Lilith aquí, una creencia empujada se convierte en una creencia defendida.",
        10: "Tu magnetismo cae en su nombre en el mundo — la persona que han construido para ser aceptados — y estar contigo pone algo no aprobado en medio de todo eso: la relación, la elección, el deseo que sus colegas o su familia no aprobarían. Se sienten más ellos mismos en público y más expuestos en público, las dos cosas a la vez. Custodia su posición con el mismo cuidado que la tuya: Lilith en la décima puede costarle a alguien su reputación, y un vínculo que le hace pagar ese precio acabará guardándotelo.",
        11: "Tu tirón entra en sus amistades y su futuro: eres el outsider que encaja — el que su círculo no sabe bien cómo clasificar, el deseo que se supone que debían superar al crecer. Estar contigo les hace más valientes sobre lo que quieren de la vida y más honestos con los suyos, y también puede ponerles entre tú y el grupo. Déjales su pertenencia: con Lilith en la undécima, obligar a alguien a elegir entre su tribu y su amor es la forma en que se repite el destierro.",
        12: "Tu presencia trabaja por debajo de todo, sin nombre: sueñan contigo, se sienten inquietos sin saber por qué, y llevan la sensación de haber querido esto antes; el tirón actúa bajo sus explicaciones. Puede ser el lugar más compasivo de una carta, porque lo que no se dice se entiende sin decirse; también puede ser donde todo se esconde, y donde la verdad nunca llega del todo a la luz. Trae una frase sencilla aquí dentro — di lo que quieres, di lo que duele — porque Lilith en la duodécima es la casa que termina en silencio.",
      },
    },
    Ceres: {
      name: "Ceres",
      verb: "nutre",
      principle: "Ceres es el asteroide del nutrimento — cómo se da y se recibe cuidado, lo que se necesita para sentirse sostenido, y las pérdidas que enseñaron a valerse por uno mismo.",
      gift: "El cuidado que llega aquí es concreto y sin sentimentalismos: viejas hambres salen a la superficie para ser saciadas, y esta parte de la vida aprende qué se siente al ser atendido sin tener que merecerlo. Que el cuidado siga siendo una ofrenda y no un deber — Ceres puede nutrir hasta la dependencia con la misma facilidad con que nutre hasta la fuerza.",
    },
    Pallas: {
      name: "Palas",
      verb: "lee",
      principle: "Palas es el asteroide de la sabiduría — la estrategia, el reconocimiento de patrones y la inteligencia creativa que ve la forma de un problema antes que nadie.",
      gift: "Tu lucidez recorre esta parte de su vida: ves los patrones que ellos tienen demasiado cerca para ver, y el consejo suele llegar en el momento en que estaban listos para escucharlo. Cuida no convertirte en su estratega en lugar de su igual — esta sabiduría sirve mejor cuando se ofrece, no cuando se impone.",
    },
    Juno: {
      name: "Juno",
      verb: "vincula",
      principle: "Juno es el asteroide del compromiso — el pacto del alma en la pareja, las condiciones con las que se dice sí y aquellas con las que se logra quedarse.",
      gift: "Aquí sienten a la vez el peso y el refugio del pacto, y empiezan a medir lo que significa la unión por lo que ven en ti. Donde la promesa se honra esta casa se vuelve el suelo sobre el que se sostienen; donde se toma a la ligera, es justo aquí donde sienten la grieta.",
    },
    Vesta: {
      name: "Vesta",
      verb: "consagra",
      principle: "Vesta es el asteroide de la devoción sagrada — la llama que se custodia, la concentración que se protege y la parte de uno mismo que no acepta gastarse a la ligera.",
      gift: "Un fuego silencioso se enciende en esta área de su vida: a través de ti pasa a ser algo que tratan como sagrado y no como ordinario. El don pide respeto por lo que se guarda en privado — la devoción ofrecida purifica; la devoción exigida se convierte en jaula.",
    },
    Eros: {
      name: "Eros",
      verb: "enciende",
      principle: "Eros es el asteroide del deseo del alma — el impulso erótico que arrastra hacia lo que de verdad se quiere, y el hambre que está debajo del hambre.",
      gift: "El deseo llega a través de ti en esta parte de su vida, a menudo más nítido y preciso de lo que esperaban, y puede levantar todo el ámbito a una luz vívida. Trátalo con honestidad — Eros despierta lo que una persona desea de verdad, y el deseo con el que se juega deja la casa chamuscada.",
    },
    Industria: {
      name: "Industria",
      verb: "edifica",
      principle: "Industria es el asteroide de la vocación — el trabajo devoto, el oficio que uno está llamado a construir y el esfuerzo ofrecido como forma de amor.",
      gift: "Tu diligencia da a esta área una forma que antes no tenía, y aprenden de ti que el trabajo puede ser una forma de devoción. Cuida que el esmero no se vuelva perfeccionismo — aquí lo que cuenta es construir y seguir construyendo, no terminar.",
    },
    Karma: {
      name: "Karma",
      verb: "marca",
      principle: "Karma es el asteroide de la consecuencia — la balanza de causa y efecto, las deudas que se traen dentro y el patrón que se sigue encontrando hasta comprenderlo.",
      gift: "Lo que han hecho en esta área vuelve a ser mirado, y tú eres a menudo el espejo que lo hace visible. Nada aquí es una condena — el peso está presente para ser entendido y depuesto, no para ser pagado sin fin.",
    },
    Destiny: {
      name: "Destiny",
      verb: "llama a través de",
      principle: "Destiny es el asteroide del propósito — la sensación de que una vida tiene una dirección y el tirón hacia la parte de ella que debe recorrerse.",
      gift: "Aquí sienten el tirón de una dirección mayor, y tu presencia suele volver la llamada difícil de ignorar. Que sea una invitación y no una cita obligada — el destino elegido abre; el destino asignado solo pesa.",
    },
    Amor: {
      name: "Amor",
      verb: "envuelve de amor",
      principle: "Amor es el asteroide del amor del alma — el afecto que reconoce la esencia del otro y el amor que quiere al amado entero más que cómodo.",
      gift: "Aquí son amados de un modo que los ve por completo, y esta área se suaviza bajo esa mirada. Su riesgo es la idealización — un amor que ve el alma debe ver también a la persona humana y corriente que tiene delante.",
    },
    Chiron: {
      name: "Quirón",
      verb: "roza",
      principle: "Quirón es el sanador herido — el punto de una persona que nunca cierra del todo y el don insólito que creció alrededor de esa herida.",
      gift: "Es terreno delicado: tu presencia aquí puede reabrir una herida antigua o darles el primer lugar donde se han sentido de verdad comprendidos, y a menudo las dos cosas a la vez. La sanación les pertenece; tu parte es mantenerte firme mientras ocurre, no ejecutar la cura.",
    },
    Fortuna: {
      name: "Fortuna",
      verb: "hace girar",
      principle: "Fortuna es el asteroide de la suerte — la rueda de la fortuna y los ciclos, y la ecuanimidad con la que se cabalga lo que no se puede controlar.",
      gift: "Las puertas se abren en esta área de su vida a través de ti, a veces sin esfuerzo ni explicación, y su relación con la suerte se forma por lo que te ven hacer con la tuya. Que la facilidad siga siendo honesta — la fortuna celebrada y compartida crece; la fortuna agarrada se agota.",
    },
    Valentine: {
      name: "Valentine",
      verb: "alimenta",
      principle: "Valentine es el asteroide del amor desinteresado — la devoción que da sin contar y el límite en el que el don se convierte en borrado de uno mismo.",
      gift: "Aquí reciben un amor que no pide nada a cambio, y es quizá lo más sanador de todo el ámbito. Sostén la línea antes del borrado de uno mismo — el don sigue entero solo si sigue entero quien lo da.",
    },
    Atlas: {
      name: "Atlas",
      verb: "sostiene",
      principle: "Atlas es el asteroide de la resistencia — la carga que se lleva, la fuerza construida al llevarla y la pregunta de si ese peso era realmente tuyo para tomarlo.",
      gift: "Estabilizas lo que venían sosteniendo solos, y esta parte de la vida se vuelve soportable como no lo era desde hacía tiempo. Mira bien qué te ofreces a cargar — la fuerza se vuelve jaula cuando el peso nunca se deja en el suelo.",
    },
    SouthNode: {
      name: "Nodo Sur",
      verb: "resuena en",
      principle: "El Nodo Sur es el pasado kármico — los dones ya dominados, el patrón al que se vuelve y la comodidad que parece hogar porque es antigua.",
      gift: "Esta área se recuerda a través de ti más que se descubre, y la vieja habilidad y el viejo hábito llegan juntos. Que lo familiar sea un fundamento y no un lugar de descanso — el pasado es donde son fuertes, no donde están destinados a quedarse.",
    },
  },
};

const TABLES = { en: EN, it: IT, es: ES };

/**
 * A full interpretation for a body falling into the other person's house —
 * the luminaries house by house, the asteroids by their fixed meaning.
 * Returns null when the body has no entry here (the remaining planets keep
 * their own short entries in synastryInterpretations.js).
 */
export function interpretBodyOverlay(overlay, direction = "youToThem", lang = "en") {
  const table = TABLES[lang] || EN;
  const body = table.bodies[overlay.planet];
  const realm = table.realms[overlay.house];
  if (!body || !realm) return null;
  const youToThem = direction === "youToThem";
  // The Italian readings are written in the owner's voice, so the receiving
  // side has its own set — written there, not turned by machine.
  const italianThem = lang === "it" && !youToThem
    ? BODY_HOUSES_IT_THEM[overlay.planet]
    : null;
  const head = table.open(
    table.subject(youToThem, body),
    body.name,
    body.verb,
    table.possessor(youToThem),
    overlay.house,
    realm
  );
  const reading = italianThem?.[overlay.house]
    || (body.houses ? body.houses[overlay.house] : `${body.principle} ${body.gift}`);
  if (!reading) return null;
  return `${head} ${reading}`;
}