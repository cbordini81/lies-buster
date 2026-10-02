// Meanings for natal chart aspects — both the aspect type (the geometry)
// and the planet combination (the archetypes involved).

export const ASPECT_TYPE_MEANINGS = {
  conjunction: {
    label: "Conjunction",
    glyph: "☌",
    nature: "the energy melts together",
    desc: "two planets merge their powers in the same place, blending and amplifying what each represents — they act as one united force in your chart",
  },
  opposition: {
    label: "Opposition",
    glyph: "☍",
    nature: "a tension of opposites",
    desc: "two planets stand across the wheel from each other, creating a push-pull that asks for balance and integration between their competing needs",
  },
  trine: {
    label: "Trine",
    glyph: "△",
    nature: "complete harmony",
    desc: "two planets in harmonious element, offering ease and natural talent — the gifts between them flow without effort, though they can also be taken for granted",
  },
  square: {
    label: "Square",
    glyph: "□",
    nature: "friction",
    desc: "two planets at right angles, creating friction that demands action — the tension between them is a catalyst for growth, pushing you to resolve their conflict",
  },
  sextile: {
    label: "Sextile",
    glyph: "⚹",
    nature: "a gentle aspect of creative endeavor",
    desc: "two planets in complementary element, offering an opportunity that asks for your participation — a small doorway to the gifts between them, if you choose to step through",
  },
};

// What each celestial body represents — used to build combination meanings.
export const PLANET_MEANINGS = {
  Sun: "your core self, vitality, and the conscious spark of who you are",
  Moon: "your emotional nature, instincts, and what you need to feel safe and nurtured",
  Mercury: "your mind, communication, and how you take in and share information",
  Venus: "what you value, how you love, and what brings you pleasure and beauty",
  Mars: "your drive, courage, and how you assert yourself and pursue desire",
  Jupiter: "your faith, growth, and where you seek meaning and expansion",
  Saturn: "your discipline, responsibility, and where you build structure through patience",
  Uranus: "your need for freedom, originality, and the sudden changes that wake you up and break old forms",
  Neptune: "your dreams, intuition, and the longing to dissolve boundaries — mysticism, imagination, illusion, and the unseen currents beneath waking life",
  Pluto: "your deepest power, transformation, and the soul stripped to its core — death and rebirth, control, and the buried truths that remake you",
  NorthNode: "your karmic direction — the soul lessons you are growing toward in this life",
  SouthNode: "your karmic past — the familiar patterns and gifts you carry from before",
  Chiron: "your core wound and the healing gift it holds for yourself and others",
  Vertex: "the electric gate of fateful encounter — where destiny tends to arrive unbidden",
  Ceres: "how you nurture and are nurtured, and your relationship to loss and return",
  Pallas: "your pattern-seeing wisdom, strategy, and creative intelligence",
  Juno: "your longing for committed partnership and the contracts of the heart",
  Vesta: "where you tend a sacred flame — your devotion, focus, and inner fire",
  Karma: "the threads of cause and consequence woven through your journey",
  Valentino: "the soul's romantic longing and the lessons love brings",
  Destiny: "the larger purpose your soul signed up to walk toward",
  Amor: "the kind of love that sees the soul rather than the surface",
  Eros: "desire, passion, and the creative life force that moves through you",
  Atlas: "the burdens you carry and the strength forged in bearing them",
  Industria: "your capacity for devoted work and the craft you are here to refine",
  Fortuna: "the lot of fortune — where luck and abundance tend to find you",
  // The four angles — the chart's structural cross
  Ascendant: "the Ascendant — your rising sign, the lens through which you meet the world and how others first see you",
  Descendant: "the Descendant — the 7th house cusp, what you seek and attract in partnership and one-to-one bonds",
  Midheaven: "the Midheaven — the 10th house cusp, your calling, public role, and the legacy you build in the world",
  IC: "the IC — the 4th house cusp, your roots, home, ancestry, and the private foundation beneath everything",
};

// Specific, plain-English interpretations for each major planet pair.
// Keyed by alphabetically-sorted planet names joined with "|".
const PAIR_INTERPRETATIONS = {
  "Jupiter|Mars": {
    conjunction: "Your drive and your faith fire each other — you pursue your goals with conviction and enthusiasm. Energy and optimism in one package: you act boldly and believe you'll win.",
    opposition: "You swing between reckless enthusiasm and stalled momentum — sometimes you overreach, sometimes you hold back. Finding the middle pace is your challenge.",
    trine: "Your energy and your confidence flow together smoothly — you act with purpose and your efforts tend to pay off. Natural leadership and athletic or entrepreneurial drive.",
    square: "Your ambition and your beliefs clash — you want more than you can reach at once, and frustration builds when faith outpaces action. Channel the tension into disciplined pursuit.",
    sextile: "With a little effort, your drive and your sense of possibility feed each other — you can turn enthusiasm into action when you choose to.",
  },
  "Jupiter|Mercury": {
    conjunction: "Your mind is expansive — you think in big pictures, grasp concepts quickly, and love to learn and share ideas. Optimistic thinking and a gift for seeing the broader pattern.",
    opposition: "You can over-promise or over-think — your ideas are grand but sometimes outpace the details. Grounding your vision in facts is the work.",
    trine: "Your thinking flows with ease and confidence — you learn quickly, communicate warmly, and can teach and inspire others naturally.",
    square: "Your ideas are bigger than your follow-through — you generate grand plans but can overlook details or skip steps. Discipline turns your vision into reality.",
    sextile: "With a little effort, your curiosity and your mental range expand together — you can deepen your understanding when you apply yourself.",
  },
  "Jupiter|Moon": {
    conjunction: "This is one of the most fortunate placements in the chart — your emotional nature is generous, warm, and expansive. You feel things big, you trust that things will work out, and your optimism is genuine and contagious. You're the person others come to when they need to feel hopeful again. You likely had a nurturing early environment that gave you faith in life, and you carry that gift forward. Your challenge is not overdoing it — you can over-indulge, over-commit emotionally, or assume everyone means well when they don't.",
    opposition: "This is a major emotional axis in your chart. You swing between emotional generosity and emotional restraint — sometimes you give everything, sometimes you pull back and protect yourself. You may have grown up with mixed messages about abundance: one parent or influence expansive, the other cautious. Your lifelong work is learning to give without depleting yourself, and to receive without guilt. When you find that balance, you become a source of genuine emotional abundance for others.",
    trine: "Your emotional nature and your sense of meaning support each other effortlessly — you find comfort in growth, learning, and generosity, and others feel genuinely safe with you. You have a natural gift for nurturing others' confidence and for finding the silver lining without being naive. This is a deep well of emotional resilience — you bounce back because you genuinely believe things will be okay.",
    square: "Your feelings and your faith pull against each other — you want to expand emotionally but feel held back, or you overextend and then retreat into self-protection. This inner tension can show up as emotional excess followed by guilt, or as big plans followed by doubt. The friction is real and it's here to teach you emotional discernment: when to give freely and when to hold back. Learning this makes you emotionally wise, not just emotionally generous.",
    sextile: "With a little effort, your emotional generosity and your capacity for growth support each other — you can nurture your own expansion and others' when you choose to engage. This isn't automatic, but the door is open: small acts of emotional courage and generosity compound into a much richer emotional life over time.",
  },
  "Jupiter|Neptune": {
    conjunction: "Your faith is mystical and boundless — you sense the unseen and believe in something larger than yourself. Spiritual generosity and a powerful imagination, but you can blur the line between vision and illusion.",
    opposition: "You can drift between inspiration and confusion — your dreams are vast but can pull you away from reality. Grounding your spirituality is the work.",
    trine: "Your spiritual nature and your imagination flow together — you have a natural gift for compassion, mysticism, and sensing the unseen currents of life.",
    square: "Your ideals and your reality clash — you see how things should be and feel the gap. The tension can lead to disappointment or to visionary action that closes the gap.",
    sextile: "With a little effort, your imagination and your compassion deepen each other — you can turn your ideals into kindness when you choose to.",
  },
  "Jupiter|Pluto": {
    conjunction: "Your drive for growth is relentless and deep — you don't just expand, you transform. Power and faith fused: you can rebuild yourself and your world from the ground up.",
    opposition: "You wrestle with power and control — your desire to grow can clash with your need to dominate or be dominated. Owning your power without forcing it is the lesson.",
    trine: "Your growth and your transformation support each other — you can reinvent yourself with confidence and your influence runs deep.",
    square: "Your ambition and your need for control create intense pressure — you push hard and can burn through obstacles, but the cost can be high. Channeling the intensity is the work.",
    sextile: "With a little effort, your drive to expand and your capacity for transformation work together — you can remake yourself when you commit to it.",
  },
  "Jupiter|Saturn": {
    conjunction: "You're neither reckless nor cheap — your actions are calculated and strong. You give and show generosity when it matters, but never without purpose. Growth and discipline work as one: you build steadily and expand carefully, your faith backed by structure.",
    opposition: "You swing between caution and risk — sometimes you play it safe, sometimes you bet big. Learning to blend patience with possibility is your lifelong work.",
    trine: "Your optimism and your discipline support each other — you dream big but build carefully, and your plans tend to hold up over time.",
    square: "Your desire to expand clashes with your need for security — you feel pulled between growth and caution. The friction pushes you to build something that lasts.",
    sextile: "With a little effort, your faith and your patience work together — you can turn careful planning into real growth when you apply yourself.",
  },
  "Jupiter|Sun": {
    conjunction: "You're generous, confident, and warm — you carry yourself with a sense of purpose and possibility. Your vitality and your faith in yourself reinforce each other, and you tend to attract opportunity.",
    opposition: "You can swing between over-confidence and self-doubt — sometimes you overreach, sometimes you shrink. Finding your true measure is the work.",
    trine: "Your sense of self and your optimism flow together — you have natural confidence, warmth, and a gift for making others feel good about themselves.",
    square: "Your ego and your faith in yourself create friction — you want more than you can reach at once, and over-reaching can lead to setbacks. Channeling your ambition grows your character.",
    sextile: "With a little effort, your self-confidence and your sense of possibility reinforce each other — you can step into opportunities when you choose to.",
  },
  "Jupiter|Uranus": {
    conjunction: "You're a force for change and originality — your faith is in the future, not the past. You break old forms with enthusiasm and you're drawn to progressive, unconventional paths.",
    opposition: "You swing between excitement and restlessness — you crave freedom but can disrupt what you've built. Learning to innovate without destroying is the lesson.",
    trine: "Your growth and your originality flow together — you can reinvent yourself and your direction with ease, and you're often ahead of your time.",
    square: "Your desire to expand clashes with your need to break free — you want growth and change at once, and the tension can lead to sudden shifts. Directing the restlessness is the work.",
    sextile: "With a little effort, your vision and your inventiveness feed each other — you can find new opportunities in unexpected places.",
  },
  "Jupiter|Venus": {
    conjunction: "You love generously and value beauty and pleasure — your heart is big and your tastes are warm. Love and growth reinforce each other: you expand through connection and generosity.",
    opposition: "You can swing between indulgence and restraint in love and money — sometimes you give too much, sometimes you hold back. Balance is the lesson.",
    trine: "Your warmth and your values flow together — you have a natural gift for love, beauty, and generosity, and others are drawn to your ease.",
    square: "Your desires and your faith in more create tension — you want love and abundance and can over-reach for both. Learning to value what you have grows your contentment.",
    sextile: "With a little effort, your love and your sense of possibility deepen each other — you can expand through generosity when you choose to.",
  },
  "Mars|Mercury": {
    conjunction: "Your words carry fire — you speak with directness and conviction, and your mind moves fast. You think and act as one, and you can be sharp, persuasive, and quick to react.",
    opposition: "Your words and your anger can clash — you say what you feel before you've thought it through, and that can create conflict. Pausing before speaking is the work.",
    trine: "Your mind and your drive support each other — you think quickly, act decisively, and can communicate with energy and purpose.",
    square: "Your words and your anger create friction — you can be argumentative, impatient, or harsh when pushed. Learning to direct your verbal force grows your influence.",
    sextile: "With a little effort, your mental energy and your drive cooperate — you can turn ideas into action when you apply yourself.",
  },
  "Mars|Moon": {
    conjunction: "This is a powerful, high-energy emotional placement. Your feelings and your drive are fused — you don't just feel something, you act on it, often immediately and with heat. You react with passion, courage, and a physical intensity that others can feel. You're not someone who sits with an emotion — you move with it. This can make you brave, decisive, and fiercely protective of those you love. The challenge is that anger and hurt can surface fast and strong; learning to feel before you act, rather than act before you feel, is your lifelong growth.",
    opposition: "This is a major emotional tension in your chart. Your feelings and your actions pull in different directions — you feel one thing and do another, creating real inner conflict. You might feel angry but act calm, or feel hurt but act tough. This often traces back to early experiences where expressing emotion wasn't safe or was met with conflict. Your work is learning to align your heart and your will — to act on what you truly feel rather than what you think you should feel. When you do, you become someone of remarkable emotional honesty and courage.",
    trine: "Your emotional courage and your energy flow together naturally — you act on your feelings with confidence and pursue what you need with warmth and directness. You're not afraid of your emotions and you don't let them stop you; instead they fuel you. This makes you emotionally alive, passionate, and capable of going after what you care about without hesitation. Others are drawn to your emotional directness — you say what you feel and you mean it.",
    square: "Your feelings and your drive clash — this is one of the more challenging emotional aspects. You can be quick-tempered, impulsive, or restless when your emotions and actions disagree. Anger, frustration, or emotional pressure can build fast and come out in bursts. This tension isn't a flaw — it's a forge. It pushes you to develop emotional self-mastery that most people never need to find. Learning to sit with the heat before you act, to feel without immediately reacting, is the work that turns this aspect into genuine strength.",
    sextile: "With a little effort, your emotional energy and your courage support each other — you can act on your feelings when you choose to. This isn't automatic, but the potential is real: when you consciously decide to act on what you feel rather than suppress it, you unlock a well of emotional courage and aliveness that most people never access. The door is there — you just have to step through.",
  },
  "Mars|Neptune": {
    conjunction: "Your drive is charged with imagination and longing — you pursue your desires with a dreamlike intensity, and you can be deeply creative, spiritual, or escapist.",
    opposition: "You can swing between action and drift — sometimes you charge forward, sometimes you lose momentum in fantasy. Grounding your dreams in real action is the work.",
    trine: "Your energy and your imagination flow together — you can pursue your dreams with creativity and your actions carry a sense of purpose beyond the physical.",
    square: "Your drive and your dreams create friction — you want to act but can feel unclear about what you're acting toward, leading to frustration or scattered effort. Clarifying your direction is the work.",
    sextile: "With a little effort, your energy and your imagination cooperate — you can turn your dreams into action when you try.",
  },
  "Mars|Pluto": {
    conjunction: "Your will is deep and relentless — you don't just act, you transform. Power and drive fused: you can push through anything, and your anger is a force of nature.",
    opposition: "You wrestle with power and control — your drive can clash with your need to dominate or be dominated. Owning your power without forcing it on others is the lesson.",
    trine: "Your energy and your capacity for transformation support each other — you can pursue your goals with intensity and reinvent yourself through your actions.",
    square: "Your drive and your need for control create intense pressure — you can be forceful, obsessive, or confrontational when pushed. Channeling the intensity is the work.",
    sextile: "With a little effort, your energy and your depth work together — you can pursue your goals with focus and power when you commit.",
  },
  "Mars|Saturn": {
    conjunction: "Your drive is controlled and disciplined — you don't waste energy, you direct it with precision. You can endure, persist, and build through sheer determination and patience.",
    opposition: "You swing between action and restraint — sometimes you charge ahead, sometimes you stall. Learning to pace your energy is the work.",
    trine: "Your energy and your discipline support each other — you can work hard, persist through difficulty, and your efforts tend to produce lasting results.",
    square: "Your drive and your limits create friction — you want to act but feel blocked, which can build into frustration or anger. Learning to work within constraints grows your strength.",
    sextile: "With a little effort, your energy and your patience cooperate — you can turn discipline into achievement when you apply yourself.",
  },
  "Mars|Sun": {
    conjunction: "You're a force — your will and your drive are one, and you pursue what you want with courage and directness. Vitality and action fused: you don't just think about things, you do them.",
    opposition: "Your will and your drive can clash — you can be your own worst enemy, pushing too hard or fighting yourself. Learning to direct your energy rather than fight it is the work.",
    trine: "Your vitality and your courage flow together — you act with confidence, pursue your goals naturally, and you have a strong sense of what you want and the energy to get it.",
    square: "Your will and your drive create friction — you can be impatient, aggressive, or restless when things don't move fast enough. Learning to pace yourself grows your effectiveness.",
    sextile: "With a little effort, your vitality and your drive support each other — you can turn desire into action when you choose to.",
  },
  "Mars|Uranus": {
    conjunction: "Your drive is electric and unpredictable — you act on impulse, you crave freedom, and you can break through obstacles with sudden force. Restless energy and a need to do things your own way.",
    opposition: "You swing between action and rebellion — you can act rashly and then pull back, or fight for freedom and then feel unsettled. Learning to direct your restlessness is the work.",
    trine: "Your energy and your originality flow together — you can act on your ideas with courage and you're often the first to try something new.",
    square: "Your drive and your need for freedom create friction — you can be impulsive, rebellious, or accident-prone when you feel constrained. Learning to channel your restlessness grows your impact.",
    sextile: "With a little effort, your energy and your inventiveness cooperate — you can act on your original ideas when you try.",
  },
  "Mars|Venus": {
    conjunction: "Your desires and your values are fused — what you want and what you love are one, and you pursue both with passion. Love and drive in one package: you go after what you want with warmth and intensity.",
    opposition: "Your desires and your values can clash — you want one thing and value another, creating tension in love and relationships. Learning to align your heart and your will is the work.",
    trine: "Your warmth and your passion flow together — you love with energy and you pursue what you value with grace. Natural magnetism and ease in attraction.",
    square: "Your desires and your values create friction — you can want too much, or clash with those you love over what matters. Learning to balance your needs with your values grows your relationships.",
    sextile: "With a little effort, your love and your drive support each other — you can pursue what you value with warmth when you try.",
  },
  "Mercury|Moon": {
    conjunction: "This is a deeply personal and important placement — your mind and your feelings are fused, so you think with your heart and feel with your head. You're likely articulate about emotions, with a rare gift for naming what you feel and sensing what others feel but can't say. You process the world through both thought and feeling at once, which makes you perceptive, emotionally intelligent, and often a natural writer or communicator. Your challenge is not getting lost in your own inner world — you can overthink your feelings or feel your thoughts too much.",
    opposition: "This is a major inner tension in your chart. Your thoughts and your feelings pull in different directions — you think one thing and feel another, creating real inner noise. You might know something intellectually but feel the opposite emotionally, and that gap can be exhausting. This often traces back to early experiences where what you were told didn't match what you felt. Your work is learning to honor both your head and your heart — not to choose one over the other, but to let them inform each other. When you do, you become someone of rare emotional clarity.",
    trine: "Your mind and your emotions support each other effortlessly — you can think clearly about your feelings and communicate them with ease. This is natural emotional intelligence: you understand what you feel and you can put it into words, which makes you a gifted communicator, counselor, or confidant. Others come to you because you can help them make sense of their own emotions. You don't get lost in feelings or detached from them — you hold both with clarity.",
    square: "Your thoughts and your feelings create real friction — you can overthink your emotions or feel your thoughts too intensely, creating mental restlessness and emotional noise. You might replay conversations, second-guess your feelings, or struggle to quiet your mind when emotions run high. This tension is here to teach you discernment: learning to distinguish what you think from what you feel, and to let each do its proper work. When you learn to quiet the noise, you gain a level of emotional and mental clarity that few people achieve.",
    sextile: "With a little effort, your mind and your feelings cooperate — you can understand and express your emotions when you choose to engage. The potential for emotional intelligence and clear communication is real, but it asks for your participation. When you consciously take time to name what you feel and think it through, you unlock a gift for emotional clarity and expression that serves you and everyone around you.",
  },
  "Mercury|Neptune": {
    conjunction: "Your mind is imaginative and intuitive — you think in images, sense things before you know them, and your communication can be poetic, musical, or visionary. But you can also blur facts with feelings.",
    opposition: "You can swing between clear thinking and foggy dreaming — your logic and your intuition pull in different directions. Learning to ground your imagination is the work.",
    trine: "Your mind and your imagination flow together — you have a natural gift for creative thinking, intuition, and sensing what's beneath the surface.",
    square: "Your logic and your imagination create friction — you can misunderstand, miscommunicate, or get lost in your own thoughts. Learning to distinguish what you know from what you feel grows your clarity.",
    sextile: "With a little effort, your mind and your intuition cooperate — you can turn your imagination into words when you try.",
  },
  "Mercury|Pluto": {
    conjunction: "Your mind is deep and probing — you don't just think, you investigate. You sense what's hidden, you're drawn to secrets and truths, and your words can be powerful, intense, and transformative.",
    opposition: "You can swing between probing insight and mental obsession — your thoughts can run dark or get stuck. Learning to let go of what you can't control is the work.",
    trine: "Your mind and your depth support each other — you can think with intensity, research with focus, and communicate with power and precision.",
    square: "Your thoughts and your need for control create friction — you can be suspicious, argumentative, or obsessive in your thinking. Learning to trust and let go grows your mental freedom.",
    sextile: "With a little effort, your mind and your depth cooperate — you can uncover truths and communicate them with power when you try.",
  },
  "Mercury|Saturn": {
    conjunction: "Your mind is serious and structured — you think carefully, methodically, and you don't waste words. You can concentrate deeply, plan thoroughly, and your communication is precise and deliberate.",
    opposition: "You can swing between careful thinking and mental rigidity — sometimes you think too much, sometimes you get stuck. Learning to stay flexible in your thinking is the work.",
    trine: "Your mind and your discipline support each other — you can study, plan, and communicate with clarity and depth. A gift for serious, structured thinking.",
    square: "Your thoughts and your limits create friction — you can be overly critical, pessimistic, or get stuck in negative thinking. Learning to challenge your own assumptions grows your mental freedom.",
    sextile: "With a little effort, your mind and your discipline cooperate — you can turn careful thinking into real expertise when you apply yourself.",
  },
  "Mercury|Sun": {
    conjunction: "Your mind and your self are fused — you think clearly about who you are and you express yourself with ease. You're likely articulate, self-aware, and your communication carries your identity.",
    opposition: "Your thoughts and your sense of self can clash — you can overthink your identity or talk yourself in circles. Learning to trust your own voice is the work.",
    trine: "Your mind and your self support each other — you think clearly, express yourself naturally, and you have a gift for communication and self-understanding.",
    square: "Your thoughts and your will create friction — you can be overly opinionated, argumentative, or stuck in your own perspective. Learning to listen grows your understanding.",
    sextile: "With a little effort, your mind and your self cooperate — you can express yourself with clarity when you try.",
  },
  "Mercury|Uranus": {
    conjunction: "Your mind is electric and original — you think fast, make unexpected connections, and you're drawn to new ideas and unconventional thinking. A mental rebel with a gift for insight.",
    opposition: "You can swing between brilliant insight and scattered thinking — your ideas come fast but can be hard to organize. Learning to ground your mental energy is the work.",
    trine: "Your mind and your originality flow together — you think with ease and inventiveness, and you can grasp new concepts quickly and communicate them with flair.",
    square: "Your thoughts and your need for novelty create friction — you can be restless, impatient, or jump to conclusions. Learning to slow down and check your thinking grows your brilliance.",
    sextile: "With a little effort, your mind and your inventiveness cooperate — you can turn your original ideas into clear communication when you try.",
  },
  "Mercury|Venus": {
    conjunction: "Your words and your values are fused — you communicate with grace, warmth, and a sense of beauty. You likely have a gift for writing, art, or diplomacy, and your speech is charming and persuasive.",
    opposition: "Your words and your values can clash — you say one thing and feel another, creating tension in how you relate. Learning to align your speech with your heart is the work.",
    trine: "Your mind and your values flow together — you communicate with ease, warmth, and a natural sense of what's beautiful and fair. A gift for harmonious expression.",
    square: "Your thoughts and your values create friction — you can be indecisive, people-pleasing, or struggle to say what you really think. Learning to value your own voice grows your authenticity.",
    sextile: "With a little effort, your mind and your values cooperate — you can express yourself with grace and warmth when you try.",
  },
  "Moon|Neptune": {
    conjunction: "This is one of the most sensitive and psychic placements in the chart. Your emotional nature is vast and porous — you feel everything, sense everything, and the boundary between your feelings and the world's feelings is almost transparent. You absorb the emotional atmosphere of any room you walk into. This gives you extraordinary empathy, imagination, and intuition — you can sense what others feel before they say a word. Your challenge is learning to ground yourself and protect your emotional boundaries, because without them you can drown in others' feelings or lose yourself in fantasy and escapism.",
    opposition: "This is a major emotional axis in your chart. You can swing between deep, overwhelming feeling and emotional fog — sometimes you're wide open and drowning in sensation, sometimes you drift into numbness or fantasy. You may have grown up in an environment where emotional boundaries were blurred or where you had to absorb others' pain. Your work is learning to stay grounded in your own body and your own feelings — to feel deeply without losing yourself, and to tell the difference between your emotions and everyone else's.",
    trine: "Your emotions and your imagination flow together with rare grace — you have a natural gift for empathy, intuition, and emotional depth that feels almost effortless. You can sense what others feel and respond with genuine compassion, and your inner world is rich, creative, and spiritually alive. This is a beautiful placement for anyone in healing, artistic, or caring work — you meet people in the place where they actually are, without effort.",
    square: "Your feelings and your dreams create real friction — you can be moody, overwhelmed, or lose yourself in fantasy when emotions run high. The line between what you feel and what you imagine can blur, and you might struggle with emotional boundaries, escapism, or feeling like you're absorbing emotions that aren't yours. This tension is here to teach you grounding and discernment — learning to stay present in your body and to tell your feelings from everyone else's. When you do, your sensitivity becomes a gift rather than a burden.",
    sextile: "With a little effort, your emotions and your intuition cooperate — you can deepen your empathy and imagination when you choose to engage. The potential for psychic and emotional sensitivity is real, but it asks for your participation: practices like meditation, journaling, or time in nature help you develop and ground your gifts. When you do the work, you unlock a level of emotional and intuitive depth that few people access.",
  },
  "Moon|Pluto": {
    conjunction: "This is one of the most intense and transformative emotional placements in astrology. Your emotional nature runs to the very core — you don't just feel, you transform through feeling. Your emotions are powerful, passionate, and all-consuming, and you're capable of profound emotional death and rebirth throughout your life. You feel everything at full depth, which can be overwhelming, but it's also the source of your extraordinary emotional power and resilience. Your challenge is learning to let feelings move through you without trying to control them or suppress them — when you do, you become someone of remarkable emotional depth and healing power.",
    opposition: "This is a major emotional axis in your chart, and it runs deep. You can swing between emotional intensity and emotional shutdown — you feel deeply but can also cut off, withdraw, or shut down completely. You may have grown up with emotional experiences that taught you feelings were dangerous or overwhelming. Your work is learning to let your feelings move without controlling them — to stay present with the intensity rather than either drowning in it or walling it off. This is hard, lifelong work, but it unlocks a level of emotional power and authenticity that few people ever reach.",
    trine: "Your emotions and your capacity for transformation support each other with rare power — you can process deep feelings and grow through everything you experience. You have a natural gift for emotional resilience: you don't just survive emotional intensity, you use it to become more of who you are. This makes you someone others sense as deeply real and emotionally powerful. You can hold space for others' darkest feelings because you've learned to hold your own.",
    square: "Your feelings and your need for control create intense, difficult friction — this is one of the harder emotional aspects. You can be obsessive, jealous, or overwhelmed by the depth and power of your own emotions. You might fear losing control, fear being vulnerable, or feel emotions so strong they scare you. This tension is here to teach you emotional surrender — learning to let go, to let feelings move without controlling them or being controlled by them. When you do this work, you gain an emotional depth and power that is genuinely transformative, for yourself and everyone close to you.",
    sextile: "With a little effort, your emotions and your depth cooperate — you can transform through your feelings when you commit to the work. The potential for profound emotional healing and transformation is real, but it asks for your conscious participation. When you choose to face your deepest feelings rather than avoid them, you unlock a level of emotional power and authenticity that changes not just your life but the lives of everyone you touch.",
  },
  "Moon|Saturn": {
    conjunction: "This is a deeply formative emotional placement. Your emotional nature is serious, reserved, and self-contained — you feel deeply but you learned early not to show it. You likely grew up having to be emotionally responsible, mature, or self-sufficient before you were ready, and you carry that quiet strength with you. You're reliable, steady, and you can endure emotional difficulty that would break others. Your challenge — and it's an important one — is learning to nurture yourself as carefully and generously as you nurture everyone else. You give yourself less emotional permission than you give anyone else, and softening toward yourself is your lifelong growth.",
    opposition: "This is a major emotional axis in your chart. You can swing between emotional openness and emotional walls — sometimes you feel too much, sometimes you shut down completely. You may have grown up with one influence that was emotionally warm and another that was emotionally restrained or absent, and you carry both patterns inside you. Your work is learning to let yourself be vulnerable — to feel without judging yourself for feeling, and to let others see what you carry. This is hard because vulnerability wasn't safe early on, but it's the key to the emotional connection and warmth you deeply want.",
    trine: "Your emotions and your discipline support each other with quiet strength — you can manage your feelings with maturity and provide steady, reliable emotional support to others. You're the person people lean on because you don't fall apart when things get hard. This is genuine emotional resilience, not suppression — you feel deeply but you can hold yourself. Your growth is making sure you also let yourself be held sometimes, not just be the one who holds.",
    square: "Your feelings and your limits create real, painful friction — you can feel emotionally blocked, lonely, or burdened by responsibility you didn't ask for. You may have grown up feeling you had to earn love or be useful to be cared for, and that pattern can run your emotional life. This tension is here to teach you that your needs matter — that caring for yourself isn't selfish, it's necessary. Learning to feel without judging yourself, and to ask for what you need without shame, is the work that turns this aspect from a burden into genuine emotional strength.",
    sextile: "With a little effort, your emotions and your discipline cooperate — you can build emotional resilience and steadiness when you choose to engage. The potential for emotional maturity and quiet strength is real, but it asks for your participation. When you consciously practice being gentle with yourself — not just disciplined — you unlock a level of emotional steadiness and self-trust that serves you for life.",
  },
  "Moon|Sun": {
    conjunction: "This is one of the most defining placements in your entire chart. Your will and your feelings move as one — you know what you want and you feel it deeply, and there's no gap between your conscious self and your emotional self. This is a New Moon personality: self-aware, integrated, with a clear and powerful sense of identity and purpose. You don't second-guess who you are. The challenge is that this inner unity can make you fixed in your sense of self — you may resist change because your identity feels so solid. Learning to let yourself evolve, even when it means letting go of who you've been, is your growth.",
    opposition: "This is a Full Moon personality — one of the most important axes in your chart. Your head and your heart pull in different directions: what you want and what you need aren't always the same, and you feel that tension in everything you do. You may have grown up with two very different influences pulling at your sense of self. This isn't a flaw — it's the engine of your self-awareness. Your lifelong work is learning to honor both your will and your feelings, rather than choosing one over the other. When you do, you become someone of remarkable inner balance and self-knowledge, and you can hold complexity that most people can't.",
    trine: "Your conscious self and emotional self support each other effortlessly — you're naturally at ease with who you are, and others sense that inner alignment. This is one of the most supportive aspects in the chart: you don't fight yourself, you trust yourself, and that self-trust shows. You have a clear sense of identity and purpose, and your emotions and your will pull in the same direction. Your growth is not taking this ease for granted — staying curious about who you're becoming, not just comfortable with who you are.",
    square: "This is a major inner tension in your chart. Your will and your feelings clash — you feel one thing and want another, creating real, persistent inner conflict. You might know what you want to do but feel pulled to do something else, or feel one way about a person and want another. This friction isn't a flaw — it's the forge of your self-awareness. It pushes you to know yourself more deeply than people who don't carry this tension. Your work is learning to sit with the conflict without rushing to resolve it, and to let both your will and your feelings have a voice. When you do, you become someone of rare self-knowledge.",
    sextile: "Your identity and emotions cooperate with a little effort — you can usually find the thread between what you want and what you need when you pause to look for it. This isn't automatic, but the alignment is accessible. When you consciously take time to check in with both your will and your feelings before acting, you make decisions that honor all of who you are — and that self-honesty compounds into a life of genuine inner coherence.",
  },
  "Moon|Uranus": {
    conjunction: "This is a highly unusual and electric emotional placement. Your emotional nature is free, sudden, and unpredictable — you feel things in flashes and your moods can shift without warning. You need emotional freedom more than most people need anything, and you can feel suffocated by routine, obligation, or anyone who wants you to be emotionally consistent. You're emotionally original and you feel things others don't. Your challenge is that this intensity and unpredictability can be hard on you and on the people close to you — learning to create enough freedom and space in your life that you don't have to erupt to feel free is your growth.",
    opposition: "This is a major emotional axis in your chart. You can swing between emotional closeness and emotional distance — you want deep connection and total freedom at once, and the tension between them can be intense. You might get close and then suddenly pull away, not because you don't care but because closeness feels like a trap. This often traces back to early experiences where emotional safety and freedom seemed mutually exclusive. Your work is learning to stay present without feeling trapped — to build connections that have enough space in them that you don't have to leave to feel like yourself.",
    trine: "Your emotions and your originality flow together with real freedom — you can express your feelings in fresh, authentic ways and you're emotionally open to change in a way most people aren't. You don't get stuck in old emotional patterns because you can reinvent how you feel and how you relate. This makes you emotionally exciting, authentic, and alive. Your growth is not letting this ease become detachment — staying present with feelings even when you could easily move on from them.",
    square: "Your feelings and your need for freedom create real, restless friction — you can be emotionally unpredictable, sudden, or pull away when things get close. You might crave deep connection and then feel the urge to break free the moment you have it. This tension is here to teach you that freedom and closeness aren't opposites — that you can stay present with discomfort without losing yourself. Learning to stay, even when you want to run, is the work that turns this aspect from restlessness into genuine emotional depth and originality.",
    sextile: "With a little effort, your emotions and your originality cooperate — you can find fresh, authentic ways to feel and connect when you choose to engage. The potential for emotional freedom and originality is real, but it asks for your participation. When you consciously create space for your emotional truth rather than conforming to what others expect, you unlock a level of emotional authenticity and aliveness that most people never access.",
  },
  "Moon|Venus": {
    conjunction: "This is one of the most loving and emotionally rich placements in the chart. Your emotional nature and your values are fused — you feel what you value and you value what you feel. You're warm, affectionate, and your love runs deep, steady, and genuine. You likely have a natural gift for creating beauty, comfort, and emotional warmth wherever you go, and others feel nurtured in your presence. Your challenge is not losing yourself in relationships — because you love so naturally, you can give too much and forget to value your own needs. Learning to love yourself as generously as you love others is your lifelong growth.",
    opposition: "This is a major emotional axis in your chart. Your feelings and your values can clash — you want one thing and need another in love and connection, and that tension can be painful. You might be drawn to people who don't give you what you emotionally need, or you might value a kind of love that doesn't actually nourish you. This often traces back to early experiences where what you were taught to value and what you actually needed emotionally didn't match. Your work is learning to align your heart and your values — to love in a way that actually feeds you, not just in a way that looks like love.",
    trine: "Your emotions and your values flow together with rare grace — you have a natural gift for love, warmth, and creating beauty and comfort. You're easy to love and you love easily, and you have a genuine capacity for emotional and aesthetic pleasure. This is one of the most supportive aspects for relationships and emotional wellbeing. Your growth is not taking this ease for granted — making sure you're giving love to people who truly value it, not just to anyone who's there.",
    square: "Your feelings and your values create real friction — you can be torn between what you want and what you need, creating tension in relationships and in your sense of self-worth. You might love people who don't value you the way you value them, or you might struggle to feel worthy of the love you want. This tension is here to teach you about self-worth — that what you value must include valuing yourself, and that love that costs you yourself isn't love. Learning to honor both your feelings and your worth grows your capacity for the kind of love that actually nourishes you.",
    sextile: "With a little effort, your emotions and your values cooperate — you can deepen your capacity for love and beauty when you choose to engage. The potential for warmth, affection, and emotional richness is real, but it asks for your participation. When you consciously practice valuing your own feelings and needs as much as you value others', you unlock a level of emotional wellbeing and capacity for love that transforms your relationships and your life.",
  },
  "Neptune|Pluto": {
    conjunction: "Your dreams and your power are fused — you sense the deep currents beneath the surface and you can transform through imagination and spirit. A generational aspect that runs through your whole generation.",
    opposition: "You can swing between vision and control — your dreams and your need for power can clash. Learning to surrender to the process is the work.",
    trine: "Your imagination and your capacity for transformation support each other — you can work with deep spiritual and psychological currents with ease.",
    square: "Your dreams and your need for control create friction — you can feel overwhelmed by the depth of your own inner world. Learning to let go grows your power.",
    sextile: "With a little effort, your imagination and your depth cooperate — you can transform through your dreams and visions when you commit.",
  },
  "Neptune|Saturn": {
    conjunction: "Your dreams and your discipline are fused — you can build structure around your visions and bring your imagination down to earth. You can be both practical and mystical, and your challenge is to keep the two in balance.",
    opposition: "You can swing between realism and idealism — sometimes you're grounded, sometimes you drift. Learning to bring your dreams into form is the work.",
    trine: "Your imagination and your discipline support each other — you can turn your visions into reality with patience and structure.",
    square: "Your dreams and your limits create friction — you can feel that reality crushes your ideals or that your structure lacks soul. Learning to build with spirit grows your impact.",
    sextile: "With a little effort, your imagination and your discipline cooperate — you can ground your dreams when you try.",
  },
  "Neptune|Sun": {
    conjunction: "Your sense of self is fluid and imaginative — you don't just live, you dream your way through life. You can be deeply creative, spiritual, or idealistic, and your challenge is to stay grounded in who you are.",
    opposition: "You can swing between clarity and confusion about who you are — your identity can blur with others or with your own ideals. Learning to see yourself clearly is the work.",
    trine: "Your self and your imagination flow together — you have a natural gift for creativity, spirituality, and sensing the unseen. You can inspire others with your vision.",
    square: "Your identity and your dreams create friction — you can lose yourself in fantasy or feel unclear about your direction. Learning to ground your vision grows your selfhood.",
    sextile: "With a little effort, your self and your imagination cooperate — you can turn your creativity into reality when you try.",
  },
  "Neptune|Uranus": {
    conjunction: "Your originality and your imagination are fused — you're a visionary, drawn to the future and the unseen at once. You can sense change before it arrives and dream up new possibilities.",
    opposition: "You can swing between rebellion and drift — you want freedom but can lose direction. Learning to ground your vision for change is the work.",
    trine: "Your originality and your imagination flow together — you can innovate with vision and sense new possibilities with ease.",
    square: "Your need for change and your dreams create friction — you can be restless, unsettled, or pulled in many directions. Learning to focus your vision grows your impact.",
    sextile: "With a little effort, your originality and your imagination cooperate — you can turn your visions into new realities when you try.",
  },
  "Neptune|Venus": {
    conjunction: "Your love and your dreams are fused — you love with a romantic, idealistic, almost otherworldly intensity. You can see beauty everywhere and feel love as a spiritual experience, but you can also idealize those you love.",
    opposition: "You can swing between romantic idealism and disappointment — you see the best in people and then feel let down. Learning to love real people, not ideals, is the work.",
    trine: "Your love and your imagination flow together — you have a natural gift for romance, beauty, art, and sensing the soul of what you love.",
    square: "Your desires and your dreams create friction — you can idealize love, fall for unavailable people, or lose yourself in fantasy. Learning to love with open eyes grows your relationships.",
    sextile: "With a little effort, your love and your imagination cooperate — you can deepen your romantic and artistic life when you try.",
  },
  "Pluto|Saturn": {
    conjunction: "Your discipline and your power are fused — you can build with relentless force and transform the structures around you. Deep authority and the capacity to endure and rebuild through anything.",
    opposition: "You can swing between control and surrender — you want to hold on and let go at once. Learning to work with power rather than against it is the work.",
    trine: "Your discipline and your capacity for transformation support each other — you can build, tear down, and rebuild with patience and power.",
    square: "Your need for control and your need for transformation create intense friction — you can feel blocked, burdened, or forced to change. Learning to work with the pressure grows your power.",
    sextile: "With a little effort, your discipline and your depth cooperate — you can transform your life with patience and power when you commit.",
  },
  "Pluto|Sun": {
    conjunction: "Your sense of self is deep and powerful — you don't just live, you transform through living. You carry intensity, authority, and the capacity to reinvent yourself completely.",
    opposition: "You can swing between power and vulnerability — you want control and then feel exposed. Learning to own your power without dominating is the work.",
    trine: "Your self and your capacity for transformation flow together — you can reinvent yourself with confidence and your presence runs deep.",
    square: "Your identity and your need for control create friction — you can be intense, driven, and confrontational with yourself and others. Learning to direct your power grows your impact.",
    sextile: "With a little effort, your self and your depth cooperate — you can transform through self-awareness when you commit.",
  },
  "Pluto|Uranus": {
    conjunction: "Your need for change and your need for power are fused — you can transform with sudden, revolutionary force. A generational aspect of deep, collective upheaval.",
    opposition: "You can swing between rebellion and transformation — you want freedom and control at once. Learning to work with change rather than fight it is the work.",
    trine: "Your originality and your capacity for transformation support each other — you can reinvent yourself and your world with ease and power.",
    square: "Your need for change and your need for control create intense friction — you can be restless, disruptive, or forced into sudden transformation. Learning to direct the change grows your power.",
    sextile: "With a little effort, your originality and your depth cooperate — you can transform through innovation when you commit.",
  },
  "Pluto|Venus": {
    conjunction: "Your love runs deep and intense — you don't just love, you transform through love. Your relationships carry weight, passion, and the capacity for profound change.",
    opposition: "You can swing between intensity and distance in love — you want deep connection and then feel overwhelmed. Learning to let love be both deep and light is the work.",
    trine: "Your love and your capacity for transformation flow together — you can grow through your relationships and love with depth and power.",
    square: "Your desires and your need for control create friction in love — you can be possessive, intense, or drawn to complicated relationships. Learning to let go grows your capacity for love.",
    sextile: "With a little effort, your love and your depth cooperate — you can transform through your relationships when you commit.",
  },
  "Saturn|Sun": {
    conjunction: "Your sense of self is serious and grounded — you carry responsibility well and you build your identity through discipline and patience. You can be hard on yourself, and your challenge is to grow without crushing your own spirit.",
    opposition: "You can swing between self-assertion and self-doubt — you want to shine and then feel held back. Learning to own your authority without self-judgment is the work.",
    trine: "Your self and your discipline support each other — you can build, achieve, and carry responsibility with natural steadiness and grace.",
    square: "Your identity and your limits create friction — you can feel blocked, self-critical, or burdened by expectations. Learning to work with your inner critic grows your confidence.",
    sextile: "With a little effort, your self and your discipline cooperate — you can turn discipline into achievement when you apply yourself.",
  },
  "Saturn|Uranus": {
    conjunction: "Your need for structure and your need for freedom are fused — you can build and break at once, creating new forms from old ones. A generational aspect of tension between tradition and change.",
    opposition: "You can swing between order and rebellion — you want stability and freedom at once. Learning to build structures that can change is the work.",
    trine: "Your discipline and your originality support each other — you can innovate within structure and build new forms that last.",
    square: "Your need for order and your need for change create friction — you can feel torn between holding on and letting go. Learning to work with both grows your impact.",
    sextile: "With a little effort, your discipline and your originality cooperate — you can build new structures when you try.",
  },
  "Saturn|Venus": {
    conjunction: "Your love is serious and committed — you don't love lightly, you love with intention and patience. You can be cautious with your heart, and your challenge is to let love in as carefully as you give it out.",
    opposition: "You can swing between warmth and reserve in love — you want connection and then pull back. Learning to stay open without losing yourself is the work.",
    trine: "Your love and your discipline support each other — you can build lasting, committed relationships with patience and steadiness.",
    square: "Your desires and your limits create friction in love — you can feel blocked, unloved, or burdened by relationship expectations. Learning to value yourself grows your capacity for love.",
    sextile: "With a little effort, your love and your discipline cooperate — you can build lasting love when you commit.",
  },
  "Sun|Uranus": {
    conjunction: "Your sense of self is original and free — you don't just live, you live on your own terms. You can be restless, brilliant, and drawn to break the mold, and your challenge is to stay grounded while you reinvent yourself.",
    opposition: "You can swing between independence and connection — you want to be yourself and also belong. Learning to be both free and related is the work.",
    trine: "Your self and your originality flow together — you can express yourself with freshness and authenticity, and you're often ahead of your time.",
    square: "Your identity and your need for freedom create friction — you can be restless, disruptive, or feel that you don't fit in. Learning to own your uniqueness grows your confidence.",
    sextile: "With a little effort, your self and your originality cooperate — you can express your true self when you try.",
  },
  "Sun|Venus": {
    conjunction: "Your sense of self and your values are fused — you are what you love, and you love who you are. You carry warmth, charm, and a natural sense of beauty and connection.",
    opposition: "Your identity and your desires can clash — you want to be yourself and also please others. Learning to value your own needs alongside others' is the work.",
    trine: "Your self and your values flow together — you have natural warmth, charm, and a gift for love and beauty. You're easy to like and you like yourself.",
    square: "Your identity and your desires create friction — you can be torn between what you want and what others want from you. Learning to value your own needs grows your authenticity.",
    sextile: "With a little effort, your self and your values cooperate — you can express your warmth and charm when you try.",
  },
  "Uranus|Venus": {
    conjunction: "Your love is unconventional and free — you don't just love, you love on your own terms. You can be drawn to unusual relationships, sudden attractions, and you need excitement and freedom in love.",
    opposition: "You can swing between closeness and distance in love — you want connection and freedom at once. Learning to stay open without feeling trapped is the work.",
    trine: "Your love and your originality flow together — you can love with freshness and authenticity, and you're drawn to unique, exciting connections.",
    square: "Your desires and your need for freedom create friction in love — you can be restless, unpredictable, or drawn to unstable relationships. Learning to balance excitement and stability grows your love.",
    sextile: "With a little effort, your love and your originality cooperate — you can find fresh ways to connect when you try.",
  },
};

// Build a human-readable explanation for a single natal aspect,
// combining the aspect type's nature with both planets' archetypes.
export function explainNatalAspect(aspect) {
  const type = ASPECT_TYPE_MEANINGS[aspect.aspect];
  const meaningA = PLANET_MEANINGS[aspect.planetA];
  const meaningB = PLANET_MEANINGS[aspect.planetB];

  if (!type || !meaningA || !meaningB) {
    return `${aspect.planetA} ${aspect.aspect} ${aspect.planetB}`;
  }

  // Look up a specific interpretation for this planet pair + aspect.
  const pairKey = [aspect.planetA, aspect.planetB].sort().join("|");
  const pairEntry = PAIR_INTERPRETATIONS[pairKey];
  if (pairEntry && pairEntry[aspect.aspect]) {
    return pairEntry[aspect.aspect];
  }

  // Fallback for pairs without a curated entry (asteroids, angles, nodes, etc.)
  // Depth-psychology interpretations in the spirit of Liz Greene — the aspect
  // geometry is woven into a real psychological reading, not stated as boilerplate.
  const FALLBACK_TEMPLATES = {
    conjunction: `With ${aspect.planetA} — ${meaningA} — fused to ${aspect.planetB} — ${meaningB} — these two forces merge into a single current in your psyche and cannot be easily separated. Wherever this conjunction falls, your ${aspect.planetA} energy and your ${aspect.planetB} energy are one: each colours and amplifies the other, and together they form a concentrated point of intensity that demands to be lived. The challenge of any conjunction is integration — these energies are so close they can blur, and you may need to learn to distinguish them even as they work together, so that neither swallows the other.`,
    opposition: `With ${aspect.planetA} — ${meaningA} — standing across the wheel from ${aspect.planetB} — ${meaningB} — you carry a tension between two fundamental needs that pull in opposite directions. Your ${aspect.planetA} nature and your ${aspect.planetB} nature each want different things, and you may find yourself swinging between them or projecting one side onto the people around you. This is not a problem to solve but a polarity to hold. The work is learning to honour both sides — to let each energy inform and balance the other rather than choosing one and repressing the other. When you do, you gain a capacity for nuance and wholeness that most people never develop.`,
    trine: `With ${aspect.planetA} — ${meaningA} — flowing in harmony with ${aspect.planetB} — ${meaningB} — these two energies support each other naturally, and the gifts between them come with ease. Your ${aspect.planetA} nature and your ${aspect.planetB} nature are in sync — what one needs, the other tends to provide. This is a place of natural talent in your chart, and you may take it for granted because it feels so effortless. The challenge is not coasting on this ease but consciously developing it — turning a gift that was given into a mastery that is earned.`,
    square: `With ${aspect.planetA} — ${meaningA} — in friction with ${aspect.planetB} — ${meaningB} — these two energies push against each other, creating inner tension you feel as conflict, frustration, or a sense of being blocked. Your ${aspect.planetA} nature and your ${aspect.planetB} nature want different things and do not easily cooperate. This friction is not a flaw — it is the forge of your growth. It pushes you to develop strengths and self-awareness that people with easier aspects never need to find. Learning to hold the tension, to let both energies have their say, and to find creative resolution rather than suppression is the work that turns this square into genuine character.`,
    sextile: `With ${aspect.planetA} — ${meaningA} — in complementary relationship to ${aspect.planetB} — ${meaningB} — there is a natural affinity between these two energies that offers a doorway, not a guarantee. Your ${aspect.planetA} nature and your ${aspect.planetB} nature can cooperate, but they ask for your participation. This is an opportunity aspect: the potential is real but not automatic. When you consciously choose to engage both energies — to act on the connection rather than merely noticing it — you unlock a gift that compounds over time into something substantial.`,
  };

  return FALLBACK_TEMPLATES[aspect.aspect] || `With ${aspect.planetA} (${meaningA}) in ${type.nature} with ${aspect.planetB} (${meaningB}), ${type.desc}.`;
}