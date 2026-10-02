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
    conjunction: "Your emotions are generous and warm — you feel things big and you want to share that warmth. Emotional faith: you trust that things will work out, and your optimism is contagious.",
    opposition: "You swing between emotional excess and emotional restraint — sometimes you feel too much, sometimes you detach. Balance is the lesson.",
    trine: "Your emotional nature and your sense of meaning support each other — you find comfort in growth, learning, and generosity, and others feel safe with you.",
    square: "Your feelings and your faith pull against each other — you want to expand but feel held back, or you overextend emotionally and then retreat. Managing the tension grows your wisdom.",
    sextile: "With a little effort, your emotional generosity and your growth support each other — you can nurture your own expansion when you try.",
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
    conjunction: "Your feelings and your drive are fused — you react with passion and your emotions have a physical edge. You feel deeply and act on those feelings quickly, with courage and heat.",
    opposition: "Your emotions and your actions pull in different directions — you feel one thing and do another, creating inner conflict. Aligning your heart and your will is the work.",
    trine: "Your emotional courage and your energy flow together — you act on your feelings with confidence and you can pursue what you need with warmth and directness.",
    square: "Your feelings and your drive clash — you can be quick-tempered, impulsive, or restless when your emotions and actions disagree. Learning to sit with the tension grows your self-mastery.",
    sextile: "With a little effort, your emotional energy and your courage support each other — you can act on your feelings when you choose to.",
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
    conjunction: "Your mind and your feelings are fused — you think with your heart and feel with your head. You're likely articulate about emotions, with a gift for naming what you feel and sensing what others feel.",
    opposition: "Your thoughts and your feelings can clash — you think one thing and feel another, creating inner noise. Learning to honor both your head and your heart is the work.",
    trine: "Your mind and your emotions support each other — you can think clearly about your feelings and communicate them with ease. Natural emotional intelligence.",
    square: "Your thoughts and your feelings create friction — you can overthink your emotions or feel too much about your thoughts, creating mental restlessness. Learning to quiet the noise grows your clarity.",
    sextile: "With a little effort, your mind and your feelings cooperate — you can understand and express your emotions when you try.",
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
    conjunction: "Your emotional nature is vast and porous — you feel everything, sense everything, and the boundary between your feelings and the world's feelings is thin. Deep empathy, imagination, and a need to learn how to ground yourself.",
    opposition: "You can swing between deep feeling and emotional fog — sometimes you're overwhelmed, sometimes you drift. Learning to stay grounded in your body and your boundaries is the work.",
    trine: "Your emotions and your imagination flow together — you have a natural gift for empathy, intuition, and emotional depth. You can sense what others feel and respond with compassion.",
    square: "Your feelings and your dreams create friction — you can be moody, overwhelmed, or lose yourself in fantasy when emotions run high. Learning to stay present grows your emotional clarity.",
    sextile: "With a little effort, your emotions and your intuition cooperate — you can deepen your empathy and imagination when you try.",
  },
  "Moon|Pluto": {
    conjunction: "Your emotional nature is deep and intense — you don't just feel, you transform through feeling. Your feelings run to the core, and you can be passionate, possessive, and capable of profound emotional rebirth.",
    opposition: "You can swing between emotional intensity and emotional control — you feel deeply but can also shut down. Learning to let your feelings move without controlling them is the work.",
    trine: "Your emotions and your capacity for transformation support each other — you can process deep feelings with power and grow through everything you experience.",
    square: "Your feelings and your need for control create friction — you can be obsessive, jealous, or overwhelmed by the depth of your own emotions. Learning to let go grows your emotional freedom.",
    sextile: "With a little effort, your emotions and your depth cooperate — you can transform through your feelings when you commit to the work.",
  },
  "Moon|Saturn": {
    conjunction: "Your emotional nature is serious and reserved — you feel deeply but you don't show it easily. You can carry responsibility for others, and your challenge is to learn to nurture yourself as carefully as you nurture everyone else.",
    opposition: "You can swing between emotional openness and emotional walls — sometimes you feel too much, sometimes you shut down. Learning to let yourself be vulnerable is the work.",
    trine: "Your emotions and your discipline support each other — you can manage your feelings with maturity and provide steady, reliable emotional support to others.",
    square: "Your feelings and your limits create friction — you can feel emotionally blocked, lonely, or burdened by responsibility. Learning to care for your own needs grows your emotional strength.",
    sextile: "With a little effort, your emotions and your discipline cooperate — you can build emotional resilience and steadiness when you try.",
  },
  "Moon|Sun": {
    conjunction: "Your will and your feelings move as one — you know what you want and feel it deeply. A New Moon personality: self-aware, integrated, with a clear sense of identity and purpose.",
    opposition: "Your head and your heart pull in different directions — what you want and what you need aren't always the same. Learning to honor both, rather than choosing one over the other, is the work of your life.",
    trine: "Your conscious self and emotional self support each other effortlessly — you're naturally at ease with who you are, and others sense that inner alignment.",
    square: "Your will and feelings clash — you feel one thing and want another, creating inner tension that pushes you to grow. The friction is the forge of your self-awareness.",
    sextile: "Your identity and emotions cooperate with a little effort — you can usually find the thread between what you want and what you need when you pause to look for it.",
  },
  "Moon|Uranus": {
    conjunction: "Your emotional nature is electric and free — you feel things suddenly and your moods can shift without warning. You need emotional freedom and you can feel trapped by routine or obligation.",
    opposition: "You can swing between emotional closeness and emotional distance — you want connection and freedom at once. Learning to stay present without feeling trapped is the work.",
    trine: "Your emotions and your originality flow together — you can express your feelings in fresh, authentic ways and you're emotionally open to change.",
    square: "Your feelings and your need for freedom create friction — you can be restless, emotionally unpredictable, or pull away when things get close. Learning to stay with discomfort grows your emotional depth.",
    sextile: "With a little effort, your emotions and your originality cooperate — you can find fresh ways to feel and connect when you try.",
  },
  "Moon|Venus": {
    conjunction: "Your emotional nature and your values are fused — you feel what you value and you value what you feel. You're likely warm, affectionate, and your love runs deep and steady.",
    opposition: "Your feelings and your values can clash — you want one thing and need another in love and connection. Learning to align your heart and your values is the work.",
    trine: "Your emotions and your values flow together — you have a natural gift for love, warmth, and creating beauty and comfort. You're easy to love and you love easily.",
    square: "Your feelings and your values create friction — you can be torn between what you want and what you need, creating tension in relationships. Learning to honor both grows your contentment.",
    sextile: "With a little effort, your emotions and your values cooperate — you can deepen your capacity for love and beauty when you try.",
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
  return `With ${aspect.planetA} (${meaningA}) in ${type.nature} with ${aspect.planetB} (${meaningB}), ${type.desc}.`;
}