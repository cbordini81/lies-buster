// Interpretations for each planet placed in each of the twelve houses.
// Available in English, Italian, and Spanish. Used by the natal chart
// summary to explain what a planet in a given house means for the native.

const PLANET_HOUSE_MEANINGS = {
  Sun: {
    1: {
      en: "Your vitality and sense of self shine through how you present to the world. You are here to be seen, to lead, and to express your authentic identity boldly.",
      it: "La tua vitalità e il senso di te brillano attraverso come ti presenti al mondo. Sei qui per essere visto, per guidare e per esprimere la tua identità autentica con coraggio.",
      es: "Tu vitalidad y sentido de ti brillan a través de cómo te presentas al mundo. Estás aquí para ser visto, para liderar y para expresar tu identidad auténtica con audacia.",
    },
    2: {
      en: "Your sense of self is tied to what you own, earn, and value. Building personal resources and self-worth is a central life theme.",
      it: "Il tuo senso di te è legato a ciò che possiedi, guadagni e valori. Costruire risorse personali e autostima è un tema centrale della tua vita.",
      es: "Tu sentido de ti está ligado a lo que posees, ganas y valoras. Construir recursos personales y autovalía es un tema central de tu vida.",
    },
    3: {
      en: "You shine through communication, learning, and your immediate environment. Curiosity and sharing ideas feed your vitality.",
      it: "Brilli attraverso la comunicazione, l'apprendimento e il tuo ambiente immediato. La curiosità e la condivisione di idee nutrono la tua vitalità.",
      es: "Brillas a través de la comunicación, el aprendizaje y tu entorno inmediato. La curiosidad y compartir ideas alimentan tu vitalidad.",
    },
    4: {
      en: "Your identity is rooted in home, family, and inner foundations. Finding your place and honouring your roots is essential to your sense of self.",
      it: "La tua identità è radicata nella casa, nella famiglia e nelle fondamenta interiori. Trovare il tuo posto e onorare le tue radici è essenziale per il tuo senso di te.",
      es: "Tu identidad está arraigada en el hogar, la familia y tus cimientos interiores. Encontrar tu lugar y honrar tus raíces es esencial para tu sentido de ti.",
    },
    5: {
      en: "You express yourself through creativity, play, romance, and joy. Following what makes your heart sing is your path to wholeness.",
      it: "Ti esprimi attraverso creatività, gioco, romanticità e gioia. Seguire ciò che fa cantare il tuo cuore è la tua via verso la completezza.",
      es: "Te expresas a través de la creatividad, el juego, el romance y la alegría. Seguir lo que hace cantar a tu corazón es tu camino hacia la plenitud.",
    },
    6: {
      en: "Your purpose is found through meaningful work, service, and daily routines. Taking care of your body and craft brings fulfilment.",
      it: "Il tuo scopo si trova attraverso un lavoro significativo, il servizio e le routine quotidiane. Prenderti cura del tuo corpo e del tuo mestiere porta appagamento.",
      es: "Tu propósito se encuentra a través del trabajo significativo, el servicio y las rutinas di cada día. Cuidar tu cuerpo y tu oficio te trae realización.",
    },
    7: {
      en: "Your sense of self develops through partnerships. Relationships are mirrors that help you discover who you truly are.",
      it: "Il tuo senso di te si sviluppa attraverso le relazioni. I legami sono specchi che ti aiutano a scoprire chi sei veramente.",
      es: "Tu sentido de ti se desarrolla a través de las relaciones. Las parejas son espejos que te ayudan a descubrir quién eres verdaderamente.",
    },
    8: {
      en: "You are drawn to depth, transformation, and shared resources. Embracing change and intimacy is key to your growth.",
      it: "Sei attratto dalla profondità, dalla trasformazione e dalle risorse condivise. Abbracciare il cambiamento e l'intimità è la chiave della tua crescita.",
      es: "Te sientes atraído por la profundidad, la transformación y los recursos compartidos. Abrazar el cambio y la intimidad es clave para tu crecimiento.",
    },
    9: {
      en: "You seek meaning through exploration, philosophy, and higher learning. Expanding your horizons is essential to your vitality.",
      it: "Cerchi significato attraverso l'esplorazione, la filosofia e l'apprendimento superiore. Ampliare i tuoi orizzonti è essenziale per la tua vitalità.",
      es: "Buscas significado a través de la exploración, la filosofía y el aprendizaje superior. Ampliar tus horizontes es esencial para tu vitalidad.",
    },
    10: {
      en: "You are here to be visible in the world, to build a legacy, and to step into authority. Your calling is a core part of your identity.",
      it: "Sei qui per essere visibile nel mondo, per costruire un'eredità e per assumerti l'autorità. La tua vocazione è una parte centrale della tua identità.",
      es: "Estás aquí para ser visible en el mundo, para construir un legado y para asumir autoridad. Tu vocación es una parte central de tu identidad.",
    },
    11: {
      en: "You shine through community, friendship, and shared ideals. Finding your tribe and contributing to collective visions lights you up.",
      it: "Brilli attraverso la comunità, l'amicizia e gli ideali condivisi. Trovare la tua tribù e contribuire alle visioni collettive ti accende.",
      es: "Brillas a través de la comunidad, la amistad y los ideales compartidos. Encontrar a tu tribu y contribuir a visiones colectivas te ilumina.",
    },
    12: {
      en: "Your light turns inward. Solitude, spirituality, and the unconscious are where you recharge and find your truest self.",
      it: "La tua luce si rivolge verso l'interno. Solitudine, spiritualità e l'inconscio sono dove ti ricarichi e trovi il tuo vero sé.",
      es: "Tu luz se vuelve hacia adentro. La soledad, la espiritualidad y el inconsciente son donde te recargas y encuentras tu verdadero ser.",
    },
  },
  Moon: {
    1: {
      en: "Your emotions are visible to others and shape how you are perceived. Emotional authenticity is your signature; honouring your feelings is essential.",
      it: "Le tue emozioni sono visibili agli altri e modellano come vieni percepito. L'autenticità emotiva è la tua firma; onorare i tuoi sentimenti è essenziale.",
      es: "Tus emociones son visibles para los demás y dan forma a cómo te perciben. La autenticidad emocional es tu sello; honrar tus sentimientos es esencial.",
    },
    2: {
      en: "Your sense of security is tied to what you own and earn. Emotional wellbeing flows from feeling materially safe and self-valuing.",
      it: "Il tuo senso di sicurezza è legato a ciò che possiedi e guadagni. Il benessere emotivo scaturisce dal sentirti materialmente al sicuro e valorizzato.",
      es: "Tu sentido de seguridad está ligado a lo que posees y ganas. El bienestar emocional fluye al sentirte materialmente seguro y valorado.",
    },
    3: {
      en: "You process feelings through words, writing, and conversation. Sharing your inner world with those nearby brings comfort.",
      it: "Elabori i sentimenti attraverso parole, scrittura e conversazione. Condividere il tuo mondo interiore con chi ti è vicino porta conforto.",
      es: "Procesas tus sentimientos a través de palabras, escritura y conversación. Compartir tu mundo interior con quienes están cerca te reconforta.",
    },
    4: {
      en: "Home and family are the wellspring of your emotional life. Creating a nurturing base is essential to your sense of safety.",
      it: "Casa e famiglia sono la sorgente della tua vita emotiva. Creare una base accogliente è essenziale per il tuo senso di sicurezza.",
      es: "El hogar y la familia son el manantial de tu vida emocional. Crear una base protectora es esencial para tu sentido de seguridad.",
    },
    5: {
      en: "You express feelings through creativity, play, and romance. Joy and self-expression are how you nourish your heart.",
      it: "Esprimi i sentimenti attraverso creatività, gioco e romanticità. Gioia ed espressione di te sono come nutri il tuo cuore.",
      es: "Expresas tus sentimientos a través de la creatividad, el juego y el romance. La alegría y la autoexpresión son cómo nutres tu corazón.",
    },
    6: {
      en: "Your emotional health is linked to daily routines and habits. Caring for your body and finding rhythm in your days steadies you.",
      it: "La tua salute emotiva è legata alle routine e alle abitudini quotidiane. Prenderti cura del tuo corpo e trovare ritmo nelle tue giornate ti stabilizza.",
      es: "Tu salud emocional está ligada a las rutinas y hábitos de cada día. Cuidar tu cuerpo y encontrar ritmo en tus días te estabiliza.",
    },
    7: {
      en: "You seek emotional security through partnership. Close relationships are where you feel most held and most yourself.",
      it: "Cerchi sicurezza emotiva attraverso la relazione. I legami stretti sono dove ti senti più sostenuto e più te stesso.",
      es: "Buscas seguridad emocional a través de la pareja. Las relaciones cercanas son donde te sientes más sostenido y más tú mismo.",
    },
    8: {
      en: "Your feelings run deep; you are drawn to emotional intensity and transformation. Trust and vulnerability are your path to healing.",
      it: "I tuoi sentimenti sono profondi; sei attratto dall'intensità emotiva e dalla trasformazione. Fiducia e vulnerabilità sono la tua via alla guarigione.",
      es: "Tus sentimientos son profundos; te atrae la intensidad emocional y la transformación. La confianza y la vulnerabilidad son tu camino a la sanación.",
    },
    9: {
      en: "You find emotional nourishment through meaning, travel, and big-picture thinking. Seeking truth feeds your soul.",
      it: "Trovi nutrimento emotivo attraverso il significato, i viaggi e il pensiero d'insieme. Cercare la verità nutre la tua anima.",
      es: "Encuentras nutrición emocional a través del significado, los viajes y el pensamiento amplio. Buscar la verdad alimenta tu alma.",
    },
    10: {
      en: "Your emotional life is tied to your public role and ambitions. Being recognised for who you are matters to your sense of safety.",
      it: "La tua vita emotiva è legata al tuo ruolo pubblico e alle ambizioni. Essere riconosciuto per chi sei conta per il tuo senso di sicurezza.",
      es: "Tu vida emocional está ligada a tu rol público y ambiciones. Ser reconocido por quien eres importa para tu sentido de seguridad.",
    },
    11: {
      en: "You find belonging through friendship and community. Shared hopes and collective dreams are where you feel at home.",
      it: "Trovi appartenenza attraverso l'amicizia e la comunità. Speranze condivise e sogni collettivi sono dove ti senti a casa.",
      es: "Encuentras pertenencia a través de la amistad y la comunidad. Las esperanzas compartidas y los sueños colectivos son donde te sientes en casa.",
    },
    12: {
      en: "Your emotional world is private and vast. Solitude, dreams, and spiritual practice are where you process and replenish.",
      it: "Il tuo mondo emotivo è privato e vasto. Solitudine, sogni e pratica spirituale sono dove elabori e ti rigeneri.",
      es: "Tu mundo emocional es privado y vasto. La soledad, los sueños y la práctica espiritual son donde procesas y te renuevas.",
    },
  },
  Mercury: {
    1: {
      en: "Your mind is quick and visible; you communicate with immediacy and presence. Thinking and speaking are central to your identity.",
      it: "La tua mente è rapida e visibile; comunichi con immediatezza e presenza. Pensare e parlare sono centrali per la tua identità.",
      es: "Tu mente es rápida y visible; comunicas con inmediatez y presencia. Pensar y hablar son centrales para tu identidad.",
    },
    2: {
      en: "You think about resources, value, and practical matters. Your ideas can generate income; you communicate to build security.",
      it: "Pensi a risorse, valore e questioni pratiche. Le tue idee possono generare reddito; comunichi per costruire sicurezza.",
      es: "Piensas en recursos, valor y asuntos prácticos. Tus ideas pueden generar ingresos; comunicas para construir seguridad.",
    },
    3: {
      en: "Mercury is at home here. You are a natural communicator, learner, and connector of ideas within your immediate circle.",
      it: "Mercurio è a casa qui. Sei un comunicatore naturale, un apprendista e un connettore di idee nel tuo cerchio immediato.",
      es: "Mercurio está en casa aquí. Eres un comunicador natural, un aprendiz y un conector de ideas en tu círculo inmediato.",
    },
    4: {
      en: "Your mind turns to home, family, and inner foundations. You think and communicate about roots, belonging, and emotional base.",
      it: "La tua mente si rivolge a casa, famiglia e fondamenta interiori. Pensi e comunichi di radici, appartenenza e base emotiva.",
      es: "Tu mente se vuelve hacia el hogar, la familia y los cimientos interiores. Piensas y comunicas sobre raíces, pertenencia y base emocional.",
    },
    5: {
      en: "You express ideas creatively and playfully. Your words can charm, entertain, and spark joy in others.",
      it: "Esprimi idee in modo creativo e giocoso. Le tue parole possono affascinare, intrattenere e accendere gioia negli altri.",
      es: "Expresas ideas de forma creativa y juguetona. Tus palabras pueden encantar, entretener y despertar alegría en otros.",
    },
    6: {
      en: "You think in terms of systems, routines, and service. Your mental gifts shine through practical problem-solving and craft.",
      it: "Pensi in termini di sistemi, routine e servizio. I tuoi doni mentali brillano attraverso la risoluzione pratica dei problemi e il mestiere.",
      es: "Piensas en términos de sistemas, rutinas y servicio. Tus dones mentales brillan a través de la resolución práctica de problemas y el oficio.",
    },
    7: {
      en: "You think through partnership. Dialogue with others sharpens your mind; you communicate best one-on-one.",
      it: "Pensi attraverso la relazione. Il dialogo con gli altri affila la tua mente; comunichi meglio uno a uno.",
      es: "Piensas a través de la pareja. El diálogo con otros afila tu mente; comunicas mejor uno a uno.",
    },
    8: {
      en: "Your mind probes beneath the surface. You are drawn to research, secrets, and deep investigation of hidden truths.",
      it: "La tua mente scruta sotto la superficie. Sei attratto dalla ricerca, dai segreti e dall'indagine profonda delle verità nascoste.",
      es: "Tu mente indaga bajo la superficie. Te atrae la investigación, los secretos y la indagación profunda de verdades ocultas.",
    },
    9: {
      en: "You think in big pictures. Philosophy, higher learning, and the search for meaning are where your intellect thrives.",
      it: "Pensi in quadri d'insieme. Filosofia, apprendimento superiore e la ricerca di significato sono dove il tuo intelletto prospera.",
      es: "Piensas en panoramas amplios. La filosofía, el aprendizaje superior y la búsqueda de significado son donde tu intelecto prospera.",
    },
    10: {
      en: "Your ideas are meant to be seen. You communicate publicly and may build a reputation through writing, teaching, or speaking.",
      it: "Le tue idee sono fatte per essere viste. Comunichi in pubblico e puoi costruire una reputazione attraverso scrittura, insegnamento o oratoria.",
      es: "Tus ideas están hechas para ser vistas. Comunicas públicamente y puedes construir una reputación a través de la escritura, la enseñanza o el oratoria.",
    },
    11: {
      en: "You think in terms of community and shared futures. Your ideas spark collective progress; you communicate to connect people.",
      it: "Pensi in termini di comunità e futuri condivisi. Le tue idee accendono il progresso collettivo; comunichi per connettere le persone.",
      es: "Piensas en términos de comunidad y futuros compartidos. Tus ideas impulsan el progreso colectivo; comunicas para conectar a las personas.",
    },
    12: {
      en: "Your mind is introspective and intuitive. Insights come through solitude, dreams, and the unconscious; you think in symbols.",
      it: "La tua mente è introspettiva e intuitiva. Le intuizioni arrivano attraverso solitudine, sogni e l'inconscio; pensi per simboli.",
      es: "Tu mente es introspectiva e intuitiva. Las intuiciones llegan a través de la soledad, los sueños y el inconsciente; piensas en símbolos.",
    },
  },
  Venus: {
    1: {
      en: "Love, beauty, and harmony colour how you present to the world. You attract others through charm, warmth, and aesthetic grace.",
      it: "Amore, bellezza e armonia colorano come ti presenti al mondo. Attiri gli altri attraverso fascino, calore e grazia estetica.",
      es: "Amor, belleza y armonía colorean cómo te presentas al mundo. Atraes a otros a través del encanto, la calidez y la gracia estética.",
    },
    2: {
      en: "You value beauty, comfort, and pleasure. Love and money are intertwined; you attract resources through what you cherish.",
      it: "Valori bellezza, comfort e piacere. Amore e denaro sono intrecciati; attiri risorse attraverso ciò che ami.",
      es: "Valoras la belleza, la comodidad y el placer. Amor y dinero están entrelazados; atraes recursos a través de lo que aprecias.",
    },
    3: {
      en: "You express affection through words and shared ideas. Beauty in language and harmony in your immediate circle matter to you.",
      it: "Esprimi affetto attraverso parole e idee condivise. La bellezza nel linguaggio e l'armonia nel tuo cerchio immediato ti importano.",
      es: "Expresas afecto a través de palabras e ideas compartidas. La belleza en el lenguaje y la armonía en tu círculo inmediato te importan.",
    },
    4: {
      en: "Love is rooted in home and family. Creating a beautiful, harmonious living space and nurturing loved ones is your heart's work.",
      it: "L'amore è radicato in casa e famiglia. Creare uno spazio vitale bello e armonioso e nutrire i tuoi cari è il lavoro del tuo cuore.",
      es: "El amor está arraigado en el hogar y la familia. Crear un espacio vital bello y armonioso y nutrir a tus seres queridos es la obra de tu corazón.",
    },
    5: {
      en: "Venus delights here. Romance, creativity, and pleasure are central to your life; you love to play, create, and adore.",
      it: "Venere si compiace qui. Romanticità, creatività e piacere sono centrali nella tua vita; ami giocare, creare e adorare.",
      es: "Venus se deleita aquí. El romance, la creatividad y el placer son centrales en tu vida; amas jugar, crear y adorar.",
    },
    6: {
      en: "You find beauty in daily work and service. Love expresses through acts of care; you seek harmony in routines and craft.",
      it: "Trovi bellezza nel lavoro quotidiano e nel servizio. L'amore si esprime attraverso atti di cura; cerchi armonia nelle routine e nel mestiere.",
      es: "Encuentras belleza en el trabajo diario y el servicio. El amor se expresa a través de actos de cuidado; buscas armonía en las rutinas y el oficio.",
    },
    7: {
      en: "Venus is at home here. Partnership is central to your life; you seek harmony, fairness, and deep connection in relationships.",
      it: "Venere è a casa qui. La relazione è centrale nella tua vita; cerchi armonia, equità e connessione profonda nei legami.",
      es: "Venus está en casa aquí. La pareja es central en tu vida; buscas armonía, equidad y conexión profunda en las relaciones.",
    },
    8: {
      en: "Love runs deep and transformative. You are drawn to intense, intimate bonds; shared resources and vulnerability are your path.",
      it: "L'amore è profondo e trasformativo. Sei attratto da legami intensi e intimi; risorse condivise e vulnerabilità sono la tua via.",
      es: "El amor es profundo y transformador. Te atraen los vínculos intensos e íntimos; los recursos compartidos y la vulnerabilidad son tu camino.",
    },
    9: {
      en: "You find beauty in meaning, travel, and diverse cultures. Love expands your horizons; you seek a partner who shares your quest.",
      it: "Trovi bellezza nel significato, nei viaggi e in culture diverse. L'amore amplia i tuoi orizzonti; cerchi un partner che condivida la tua ricerca.",
      es: "Encuentras belleza en el significado, los viajes y las diversas culturas. El amor expande tus horizontes; buscas una pareja que comparta tu búsqueda.",
    },
    10: {
      en: "You are admired for your grace and aesthetic sense. Love and beauty may shape your public role and reputation.",
      it: "Sei ammirato per la tua grazia e il tuo senso estetico. Amore e bellezza possono modellare il tuo ruolo pubblico e la tua reputazione.",
      es: "Eres admirado por tu gracia y tu sentido estético. El amor y la belleza pueden dar forma a tu rol público y tu reputación.",
    },
    11: {
      en: "You find love through friendship and shared ideals. Social harmony and community bonds are where your heart belongs.",
      it: "Trovi amore attraverso l'amicizia e gli ideali condivisi. L'armonia sociale e i legami comunitari sono dove appartiene il tuo cuore.",
      es: "Encuentras amor a través de la amistad y los ideales compartidos. La armonía social y los lazos comunitarios son donde pertenece tu corazón.",
    },
    12: {
      en: "Your love is quiet, spiritual, and unconditional. You find beauty in solitude, compassion, and hidden acts of kindness.",
      it: "Il tuo amore è quieto, spirituale e incondizionato. Trovi bellezza nella solitudine, nella compassione e in atti nascosti di gentilezza.",
      es: "Tu amor es callado, espiritual e incondicional. Encuentras belleza en la soledad, la compasión y los actos ocultos de bondad.",
    },
  },
  Mars: {
    1: {
      en: "You act with directness, courage, and energy. Your presence is bold; you are here to initiate, lead, and make things happen.",
      it: "Agisci con direttezza, coraggio ed energia. La tua presenza è audace; sei qui per iniziare, guidare e far accadere le cose.",
      es: "Actúas con franqueza, coraje y energía. Tu presencia es audaz; estás aquí para iniciar, liderar y hacer que las cosas sucedan.",
    },
    2: {
      en: "You pursue resources and security with drive. You earn through effort and determination; you fight for what you value.",
      it: "Inseguisci risorse e sicurezza con determinazione. Guadagni attraverso sforzo e tenacia; lotti per ciò che valori.",
      es: "Persigues recursos y seguridad con impulso. Ganas a través del esfuerzo y la determinación; luchas por lo que valoras.",
    },
    3: {
      en: "You act and communicate with energy and directness. You defend your ideas and can be a forceful voice in your circle.",
      it: "Agisci e comunichi con energia e direttezza. Difendi le tue idee e puoi essere una voce decisa nel tuo cerchio.",
      es: "Actúas y comunicas con energía y franqueza. Defiendes tus ideas y puedes ser una voz contundente en tu círculo.",
    },
    4: {
      en: "Your energy is directed toward home and family. You protect your base fiercely; you may channel drive into domestic projects.",
      it: "La tua energia è rivolta verso casa e famiglia. Proteggi la tua base con ferocia; puoi incanalare l'impulso in progetti domestici.",
      es: "Tu energía se dirige hacia el hogar y la familia. Proteges tu base con fiereza; puedes canalizar el impulso en proyectos domésticos.",
    },
    5: {
      en: "You pursue creativity, romance, and play with passion. You are a bold creator and an ardent lover; joy is your fuel.",
      it: "Inseguisci creatività, romanticità e gioco con passione. Sei un creatore audace e un amante ardente; la gioia è il tuo carburante.",
      es: "Persigues la creatividad, el romance y el juego con pasión. Eres un creador audaz y un amante ardiente; la alegría es tu combustible.",
    },
    6: {
      en: "You pour energy into work, craft, and service. You are a dedicated worker; you take action to improve and to help.",
      it: "Immetti energia in lavoro, mestiere e servizio. Sei un lavoratore dedicato; agisci per migliorare e per aiutare.",
      es: "Viertes energía en el trabajo, el oficio y el servicio. Eres un trabajador dedicado; actúas para mejorar y para ayudar.",
    },
    7: {
      en: "You pursue partnership with intensity. You attract dynamic relationships; friction and passion are both part of your bonds.",
      it: "Inseguisci la relazione con intensità. Attiri legami dinamici; attrito e passione sono entrambi parte dei tuoi vincoli.",
      es: "Persigues la pareja con intensidad. Atraes relaciones dinámicas; la fricción y la pasión son ambas parte de tus vínculos.",
    },
    8: {
      en: "You are drawn to intensity, transformation, and deep passions. You act through crisis and change; you fight for what is hidden.",
      it: "Sei attratto da intensità, trasformazione e passioni profonde. Agisci attraverso crisi e cambiamento; lotti per ciò che è nascosto.",
      es: "Te atrae la intensidad, la transformación y las pasiones profundas. Actúas a través de la crisis y el cambio; luchas por lo oculto.",
    },
    9: {
      en: "You pursue meaning, truth, and adventure with passion. You are a crusader for your beliefs; exploration is your fire.",
      it: "Inseguisci significato, verità e avventura con passione. Sei un crociato delle tue convinzioni; l'esplorazione è il tuo fuoco.",
      es: "Persigues el significado, la verdad y la aventura con pasión. Eres un cruzado de tus creencias; la exploración es tu fuego.",
    },
    10: {
      en: "You are driven to achieve and be recognised. Ambition is central; you take bold action to build your place in the world.",
      it: "Sei spinto a realizzare e a essere riconosciuto. L'ambizione è centrale; agisci con audacia per costruire il tuo posto nel mondo.",
      es: "Te impulsa a lograr y ser reconocido. La ambición es central; tomas acciones audaces para construir tu lugar en el mundo.",
    },
    11: {
      en: "You act for causes, communities, and shared ideals. You fight for the group; you are a passionate advocate for collective change.",
      it: "Agisci per cause, comunità e ideali condivisi. Lotti per il gruppo; sei un sostenitore appassionato del cambiamento collettivo.",
      es: "Actúas por causas, comunidades e ideales compartidos. Luchas por el grupo; eres un defensor apasionado del cambio colectivo.",
    },
    12: {
      en: "Your energy works behind the scenes or in hidden ways. You act from the depths; spiritual or private battles shape your path.",
      it: "La tua energia agisce dietro le quinte o in modi nascosti. Agisci dalle profondità; battaglie spirituali o private modellano il tuo cammino.",
      es: "Tu energía actúa tras bambalinas o de formas ocultas. Actúas desde las profundidades; batallas espirituales o privadas dan forma a tu camino.",
    },
  },
  Jupiter: {
    1: {
      en: "You carry an expansive, optimistic presence. Growth, generosity, and a sense of possibility define how you meet the world.",
      it: "Porti una presenza espansiva e ottimista. Crescita, generosità e un senso di possibilità definiscono come incontri il mondo.",
      es: "Llevas una presencia expansiva y optimista. Crecimiento, generosidad y un sentido de posibilidad definen cómo enfrentas el mundo.",
    },
    2: {
      en: "Abundance flows through what you own and earn. You attract resources through generosity and a positive relationship with value.",
      it: "L'abbondanza fluisce attraverso ciò che possiedi e guadagni. Attiri risorse attraverso generosità e una relazione positiva con il valore.",
      es: "La abundancia fluye a través de lo que posees y ganas. Atraes recursos a través de la generosidad y una relación positiva con el valor.",
    },
    3: {
      en: "You grow through learning, teaching, and sharing ideas. Your mind is expansive; you find meaning in communication and connection.",
      it: "Cresci attraverso apprendimento, insegnamento e condivisione di idee. La tua mente è espansiva; trovi significato nella comunicazione e nella connessione.",
      es: "Creces a través del aprendizaje, la enseñanza y compartir ideas. Tu mente es expansiva; encuentras significado en la comunicación y la conexión.",
    },
    4: {
      en: "Your home and family are a source of growth and abundance. A generous foundation supports your life's expansion.",
      it: "Casa e famiglia sono fonte di crescita e abbondanza. Una base generosa sostiene l'espansione della tua vita.",
      es: "El hogar y la familia son fuente de crecimiento y abundancia. Una base generosa sostiene la expansión de tu vida.",
    },
    5: {
      en: "Joy, creativity, and play are avenues of growth. You find abundance through pleasure, romance, and self-expression.",
      it: "Gioia, creatività e gioco sono vie di crescita. Trovi abbondanza attraverso piacere, romanticità ed espressione di te.",
      es: "La alegría, la creatividad y el juego son vías de crecimiento. Encuentras abundancia a través del placer, el romance y la autoexpresión.",
    },
    6: {
      en: "You grow through meaningful work and service. Your daily craft expands; you find purpose in helping and improving.",
      it: "Cresci attraverso un lavoro significativo e il servizio. Il tuo mestiere quotidiano si espande; trovi scopo nell'aiutare e nel migliorare.",
      es: "Creces a través del trabajo significativo y el servicio. Tu oficio cotidiano se expande; encuentras propósito en ayudar y mejorar.",
    },
    7: {
      en: "Partnership brings growth and opportunity. You attract generous, expansive relationships that broaden your life.",
      it: "La relazione porta crescita e opportunità. Attiri legami generosi ed espansivi che allargano la tua vita.",
      es: "La pareja trae crecimiento y oportunidad. Atraes relaciones generosas y expansivas que amplían tu vida.",
    },
    8: {
      en: "Transformation and shared resources are avenues of growth. You find abundance through depth, trust, and renewal.",
      it: "Trasformazione e risorse condivise sono vie di crescita. Trovi abbondanza attraverso profondità, fiducia e rinnovamento.",
      es: "La transformación y los recursos compartidos son vías de crecimiento. Encuentras abundancia a través de la profundidad, la confianza y la renovación.",
    },
    9: {
      en: "Jupiter is at home here. You are a natural philosopher and explorer. Meaning, travel, and higher learning are your great expansion.",
      it: "Giove è a casa qui. Sei un filosofo naturale ed esploratore. Significato, viaggi e apprendimento superiore sono la tua grande espansione.",
      es: "Júpiter está en casa aquí. Eres un filósofo y explorador natural. El significado, los viajes y el aprendizaje superior son tu gran expansión.",
    },
    10: {
      en: "You are meant for a big, visible role. Your career and public life expand; you are recognised for your wisdom and generosity.",
      it: "Sei destinato a un ruolo grande e visibile. La tua carriera e la tua vita pubblica si espandono; sei riconosciuto per la tua saggezza e generosità.",
      es: "Estás destinado a un rol grande y visible. Tu carrera y tu vida pública se expanden; eres reconocido por tu sabiduría y generosidad.",
    },
    11: {
      en: "You grow through community, friendship, and shared dreams. Your circle expands; collective visions bring you opportunity.",
      it: "Cresci attraverso comunità, amicizia e sogni condivisi. Il tuo cerchio si allarga; visioni collettive ti portano opportunità.",
      es: "Creces a través de la comunidad, la amistad y los sueños compartidos. Tu círculo se expande; las visiones colectivas te traen oportunidad.",
    },
    12: {
      en: "Your growth is spiritual and inward. Solitude, compassion, and faith are where you find your greatest expansion.",
      it: "La tua crescita è spirituale e interiore. Solitudine, compassione e fede sono dove trovi la tua più grande espansione.",
      es: "Tu crecimiento es espiritual e interior. La soledad, la compasión y la fe son donde encuentras tu mayor expansión.",
    },
  },
  Saturn: {
    1: {
      en: "You carry yourself with discipline, seriousness, and quiet authority. You are here to build a solid, responsible sense of self.",
      it: "Ti porti con disciplina, serietà e quieta autorità. Sei qui per costruire un senso di te solido e responsabile.",
      es: "Te llevas con disciplina, seriedad y quieta autoridad. Estás aquí para construir un sentido de ti sólido y responsable.",
    },
    2: {
      en: "You build resources through patience and discipline. You learn the value of what you own; security comes through steady effort.",
      it: "Costruisci risorse attraverso pazienza e disciplina. Impari il valore di ciò che possiedi; la sicurezza arriva con uno sforzo costante.",
      es: "Construyes recursos a través de la paciencia y la disciplina. Aprendes el valor de lo que posees; la seguridad llega con el esfuerzo constante.",
    },
    3: {
      en: "You communicate with care and structure. You learn through discipline; your words carry weight and responsibility.",
      it: "Comunichi con cura e struttura. Impari attraverso la disciplina; le tue parole portano peso e responsabilità.",
      es: "Comunicas con cuidado y estructura. Aprendes a través de la disciplina; tus palabras llevan peso y responsabilidad.",
    },
    4: {
      en: "Your foundation is built through duty and endurance. Family responsibilities shape you; you build a lasting base through effort.",
      it: "La tua base è costruita attraverso dovere e resistenza. Le responsabilità familiari ti modellano; costruisci una base duratura con lo sforzo.",
      es: "Tu cimiento se construye a través del deber y la resistencia. Las responsabilidades familiares te dan forma; construyes una base duradera con esfuerzo.",
    },
    5: {
      en: "You approach creativity and joy with discipline. You learn to earn your pleasure; structure and commitment unlock your expression.",
      it: "Affronti creatività e gioia con disciplina. Impari a guadagnarti il piacere; struttura e impegno sbloccano la tua espressione.",
      es: "Abordas la creatividad y la alegría con disciplina. Aprendes a ganarte tu placer; la estructura y el compromiso desbloquean tu expresión.",
    },
    6: {
      en: "You are dedicated to work, service, and craft. Discipline in daily life is your path; you build mastery through consistent effort.",
      it: "Sei dedito al lavoro, al servizio e al mestiere. La disciplina nella vita quotidiana è la tua via; costruisci maestria con uno sforzo costante.",
      es: "Eres dedicado al trabajo, el servicio y el oficio. La disciplina en la vida diaria es tu camino; construyes maestría con esfuerzo constante.",
    },
    7: {
      en: "You take partnership seriously. Commitment, responsibility, and endurance are central to your relationships; you build bonds to last.",
      it: "Prendi la relazione sul serio. Impegno, responsabilità e resistenza sono centrali nei tuoi legami; costruisci vincoli destinati a durare.",
      es: "Tomas la pareja en serio. El compromiso, la responsabilidad y la resistencia son centrales en tus relaciones; construyes vínculos para perdurar.",
    },
    8: {
      en: "You learn through deep transformation and shared vulnerability. Saturn here asks for patience with intimacy and change.",
      it: "Impari attraverso trasformazione profonda e vulnerabilità condivisa. Saturno qui chiede pazienza con l'intimità e il cambiamento.",
      es: "Aprendes a través de la transformación profunda y la vulnerabilidad compartida. Saturno aquí pide paciencia con la intimidad y el cambio.",
    },
    9: {
      en: "You build meaning through disciplined study and lived philosophy. Your beliefs are tested and earned; wisdom comes through time.",
      it: "Costruisci significato attraverso studio disciplinato e filosofia vissuta. Le tue convinzioni sono messe alla prova e guadagnate; la saggezza arriva col tempo.",
      es: "Construyes significado a través del estudio disciplinado y la filosofía vivida. Tus creencias son probadas y ganadas; la sabiduría llega con el tiempo.",
    },
    10: {
      en: "Saturn is at home here. You are here to build a lasting legacy. Discipline, responsibility, and ambition shape your public role.",
      it: "Saturno è a casa qui. Sei qui per costruire un'eredità duratura. Disciplina, responsabilità e ambizione modellano il tuo ruolo pubblico.",
      es: "Saturno está en casa aquí. Estás aquí para construir un legado duradero. Disciplina, responsabilidad y ambición dan forma a tu rol público.",
    },
    11: {
      en: "You build community and friendships through commitment and patience. You take your ideals seriously; you work for lasting change.",
      it: "Costruisci comunità e amicizie attraverso impegno e pazienza. Prendi sul serio i tuoi ideali; lavori per un cambiamento duraturo.",
      es: "Construyes comunidad y amistades a través del compromiso y la paciencia. Tomas en serio tus ideales; trabajas por un cambio duradero.",
    },
    12: {
      en: "Your discipline turns inward. You face private fears and build spiritual strength through solitude, reflection, and endurance.",
      it: "La tua disciplina si rivolge verso l'interno. Affronti paure private e costruisci forza spirituale attraverso solitudine, riflessione e resistenza.",
      es: "Tu disciplina se vuelve hacia adentro. Enfrentas miedos privados y construyes fuerza espiritual a través de la soledad, la reflexión y la resistencia.",
    },
  },
  Uranus: {
    1: {
      en: "You present as original, independent, and unconventional. You are here to break moulds and express a unique, authentic self.",
      it: "Ti presenti come originale, indipendente e anticonvenzionale. Sei qui per rompere gli schemi ed esprimere un sé unico e autentico.",
      es: "Te presentas como original, independiente y poco convencional. Estás aquí para romper moldes y expresar un ser único y auténtico.",
    },
    2: {
      en: "Your relationship to value and resources is innovative and unpredictable. You may earn in unusual ways; freedom matters more than security.",
      it: "La tua relazione con valore e risorse è innovativa e imprevedibile. Puoi guadagnare in modi insoliti; la libertà conta più della sicurezza.",
      es: "Tu relación con el valor y los recursos es innovadora e impredecible. Puedes ganar de formas inusuales; la libertad importa más que la seguridad.",
    },
    3: {
      en: "You think in original, sudden flashes. Your communication is inventive; you disrupt old ideas and bring fresh perspectives.",
      it: "Pensi in lampi originali e improvvisi. La tua comunicazione è inventiva; disruptions vecchie idee e porti prospettive fresche.",
      es: "Piensas en destellos originales y repentinos. Tu comunicación es inventiva; rompes viejas ideas y aportas perspectivas frescas.",
    },
    4: {
      en: "Your home and family life is unconventional or changeable. You seek freedom at your roots; you may break from family patterns.",
      it: "La tua vita domestica e familiare è anticonvenzionale o mutevole. Cerchi libertà alle tue radici; puoi staccarti dai modelli familiari.",
      es: "Tu vida hogareña y familiar es poco convencional o cambiante. Buscas libertad en tus raíces; puedes romper con los patrones familiares.",
    },
    5: {
      en: "You express creativity in original, surprising ways. Your play and romance are unconventional; you follow your own muse.",
      it: "Esprimi creatività in modi originali e sorprendenti. Il tuo gioco e il tuo romanticità sono anticonvenzionali; segui la tua musa.",
      es: "Expresas la creatividad de formas originales y sorprendentes. Tu juego y tu romance son poco convencionales; sigues tu propia musa.",
    },
    6: {
      en: "You bring innovation to work and daily routines. You need freedom and variety in your craft; you disrupt old habits for better ones.",
      it: "Porti innovazione nel lavoro e nelle routine quotidiane. Hai bisogno di libertà e varietà nel tuo mestiere; sostituisci vecchie abitudini con altre migliori.",
      es: "Aportas innovación al trabajo y las rutinas diarias. Necesitas libertad y variedad en tu oficio; rompes viejos hábitos por otros mejores.",
    },
    7: {
      en: "You seek unconventional partnerships. You need freedom within relationship; you attract unique, independent people.",
      it: "Cerchi relazioni anticonvenzionali. Hai bisogno di libertà dentro il legame; attrai persone uniche e indipendenti.",
      es: "Buscas parejas poco convencionales. Necesitas libertad dentro de la relación; atraes a personas únicas e independientes.",
    },
    8: {
      en: "You transform through sudden change and deep insight. Your relationship to intimacy and shared resources is unconventional.",
      it: "Ti trasformi attraverso cambiamenti improvvisi e intuizioni profonde. La tua relazione con l'intimità e le risorse condivise è anticonvenzionale.",
      es: "Te transformas a través del cambio repentino y la intuición profunda. Tu relación con la intimidad y los recursos compartidos es poco convencional.",
    },
    9: {
      en: "You seek truth in original, revolutionary ways. Your beliefs are unconventional; you are drawn to paradigm-shifting ideas.",
      it: "Cerchi la verità in modi originali e rivoluzionari. Le tue convinzioni sono anticonvenzionali; sei attratto da idee che cambiano i paradigmi.",
      es: "Buscas la verdad de formas originales y revolucionarias. Tus creencias son poco convencionales; te atraen las ideas que cambian paradigmas.",
    },
    10: {
      en: "Your public role is unconventional or disruptive. You are here to change the world's structures; your career path is uniquely yours.",
      it: "Il tuo ruolo pubblico è anticonvenzionale o di rottura. Sei qui per cambiare le strutture del mondo; il tuo percorso professionale è unicamente tuo.",
      es: "Tu rol público es poco convencional o disruptivo. Estás aquí para cambiar las estructuras del mundo; tu trayectoria es únicamente tuya.",
    },
    11: {
      en: "Uranus is at home here. You are a natural innovator and change-maker. Community, ideals, and the future are your domain.",
      it: "Urano è a casa qui. Sei un innovatore e un fautore del cambiamento naturale. Comunità, ideali e futuro sono il tuo dominio.",
      es: "Urano está en casa aquí. Eres un innovador y un agente de cambio natural. Comunidad, ideales y futuro son tu dominio.",
    },
    12: {
      en: "Your intuition is electric and visionary. Insights come from the depths; you access universal consciousness in solitude.",
      it: "La tua intuizione è elettrica e visionaria. Le intuizioni arrivano dalle profondità; accedi alla coscienza universale nella solitudine.",
      es: "Tu intuición es eléctrica y visionaria. Las intuiciones llegan desde las profundidades; accedes a la conciencia universal en la soledad.",
    },
  },
  Neptune: {
    1: {
      en: "You carry a dreamy, sensitive, and mystical presence. You absorb the atmosphere around you; compassion and imagination define you.",
      it: "Porti una presenza sognante, sensibile e mistica. Assorbi l'atmosfera che ti circonda; compassione e immaginazione ti definiscono.",
      es: "Llevas una presencia soñadora, sensible y mística. Absorbes la atmósfera a tu alrededor; la compasión y la imaginación te definen.",
    },
    2: {
      en: "Your relationship to value is idealistic and fluid. You may blur lines around money and self-worth; generosity and dreams shape your resources.",
      it: "La tua relazione con il valore è idealistica e fluida. Puoi sfumare i confini di denaro e autostima; generosità e sogni modellano le tue risorse.",
      es: "Tu relación con el valor es idealista y fluida. Puedes difuminar los límites del dinero y la autovalía; la generosidad y los sueños dan forma a tus recursos.",
    },
    3: {
      en: "You communicate with imagination and sensitivity. Your words can be poetic or intuitive; you sense what is left unsaid.",
      it: "Comunichi con immaginazione e sensibilità. Le tue parole possono essere poetiche o intuitive; senti ciò che resta non detto.",
      es: "Comunicas con imaginación y sensibilidad. Tus palabras pueden ser poéticas o intuitivas; percibes lo que queda sin decir.",
    },
    4: {
      en: "Your home and inner life are deeply sensitive and spiritual. You seek a sanctuary; family patterns may be unclear or idealised.",
      it: "La tua casa e la tua vita interiore sono profondamente sensibili e spirituali. Cerchi un santuario; i modelli familiari possono essere poco chiari o idealizzati.",
      es: "Tu hogar y tu vida interior son profundamente sensibles y espirituales. Buscas un santuario; los patrones familiares pueden ser confusos o idealizados.",
    },
    5: {
      en: "You express creativity with dreamlike, visionary beauty. Romance and art are infused with imagination and longing.",
      it: "Esprimi creatività con una bellezza onirica e visionaria. Romanticità e arte sono infuse di immaginazione e desiderio.",
      es: "Expresas la creatividad con una belleza onírica y visionaria. El romance y el arte están infundidos de imaginación y anhelo.",
    },
    6: {
      en: "You bring compassion and sensitivity to your work. You may blur boundaries in service; healing and imagination shape your craft.",
      it: "Porti compassione e sensibilità nel tuo lavoro. Puoi sfumare i confini nel servizio; guarigione e immaginazione modellano il tuo mestiere.",
      es: "Aportas compasión y sensibilidad a tu trabajo. Puedes difuminar los límites en el servicio; la sanación y la imaginación dan forma a tu oficio.",
    },
    7: {
      en: "You seek a soul-level, idealistic partnership. You are drawn to deep, spiritual bonds; you may idealise your relationships.",
      it: "Cerchi una relazione a livello animico e idealistica. Sei attratto da legami profondi e spirituali; puoi idealizzare le tue relazioni.",
      es: "Buscas una pareja a nivel del alma e idealista. Te atraen los vínculos profundos y espirituales; puedes idealizar tus relaciones.",
    },
    8: {
      en: "You are drawn to mystical transformation and deep emotional merging. You sense hidden currents; intimacy is a spiritual experience.",
      it: "Sei attratto dalla trasformazione mistica e dalla fusione emotiva profonda. Senti correnti nascoste; l'intimità è un'esperienza spirituale.",
      es: "Te atrae la transformación mística y la fusión emocional profunda. Percibes corrientes ocultas; la intimidad es una experiencia espiritual.",
    },
    9: {
      en: "You seek meaning through mysticism, art, and spiritual exploration. Your beliefs are visionary; you are drawn to the transcendent.",
      it: "Cerchi significato attraverso misticismo, arte ed esplorazione spirituale. Le tue convinzioni sono visionarie; sei attratto dal trascendente.",
      es: "Buscas significado a través del misticismo, el arte y la exploración espiritual. Tus creencias son visionarias; te atrae lo trascendente.",
    },
    10: {
      en: "Your public role may be idealised or spiritual. You are drawn to healing, art, or service in the world; your path is inspired.",
      it: "Il tuo ruolo pubblico può essere idealizzato o spirituale. Sei attratto da guarigione, arte o servizio nel mondo; il tuo cammino è ispirato.",
      es: "Tu rol público puede ser idealizado o espiritual. Te atrae la sanación, el arte o el servicio en el mundo; tu camino está inspirado.",
    },
    11: {
      en: "You dream of a better world. You are drawn to compassionate community and idealistic visions; you feel the suffering and hopes of all.",
      it: "Sogni un mondo migliore. Sei attratto da una comunità compassionevole e da visioni idealistiche; senti la sofferenza e le speranze di tutti.",
      es: "Sueñas con un mundo mejor. Te atrae la comunidad compasiva y las visiones idealistas; sientes el sufrimiento y las esperanzas de todos.",
    },
    12: {
      en: "Neptune is at home here. You are deeply attuned to the unseen. Solitude, dreams, and spiritual practice are your natural realm.",
      it: "Nettuno è a casa qui. Sei profondamente sintonizzato con l'invisibile. Solitudine, sogni e pratica spirituale sono il tuo regno naturale.",
      es: "Neptuno está en casa aquí. Estás profundamente sintonizado con lo invisible. La soledad, los sueños y la práctica espiritual son tu reino natural.",
    },
  },
  Pluto: {
    1: {
      en: "You carry an intense, magnetic, and transformative presence. You are here to reinvent yourself and others; your power is palpable.",
      it: "Porti una presenza intensa, magnetica e trasformativa. Sei qui per reinventare te stesso e gli altri; il tuo potere è palpabile.",
      es: "Llevas una presencia intensa, magnética y transformadora. Estás aquí para reinventarte a ti y a otros; tu poder es palpable.",
    },
    2: {
      en: "Your relationship to value and resources is deep and transformative. You may experience loss and renewal around what you own and earn.",
      it: "La tua relazione con valore e risorse è profonda e trasformativa. Puoi sperimentare perdita e rinnovamento attorno a ciò che possiedi e guadagni.",
      es: "Tu relación con el valor y los recursos es profunda y transformadora. Puedes experimentar pérdida y renovación en torno a lo que posees y ganas.",
    },
    3: {
      en: "Your communication is probing and intense. You sense hidden truths; your words can uncover what others would rather keep buried.",
      it: "La tua comunicazione è indagatrice e intensa. Senti verità nascoste; le tue parole possono svelare ciò che altri preferirebbero tenere sepolto.",
      es: "Tu comunicación es inquisitiva e intensa. Percibes verdades ocultas; tus palabras pueden revelar lo que otros preferirían mantener enterrado.",
    },
    4: {
      en: "Your roots hold deep power and transformation. Family patterns run to the core; you are here to transform your foundations.",
      it: "Le tue radici tengono un potere profondo e trasformativo. I modelli familiari arrivano al nucleo; sei qui per trasformare le tue fondamenta.",
      es: "Tus raíces contienen un poder profundo y transformador. Los patrones familiares llegan al núcleo; estás aquí para transformar tus cimientos.",
    },
    5: {
      en: "Your creativity and passions are intense and transformative. You create from the depths; romance and play carry deep power.",
      it: "La tua creatività e le tue passioni sono intense e trasformative. Crei dalle profondità; romanticità e gioco portano un potere profondo.",
      es: "Tu creatividad y tus pasiones son intensas y transformadoras. Creas desde las profundidades; el romance y el juego llevan un poder profundo.",
    },
    6: {
      en: "You transform through work, health, and service. You are drawn to deep healing; your craft may involve powerful change for others.",
      it: "Ti trasformi attraverso lavoro, salute e servizio. Sei attratto da una guarigione profonda; il tuo mestiere può implicare un cambiamento potente per gli altri.",
      es: "Te transformas a través del trabajo, la salud y el servicio. Te atrae la sanación profunda; tu oficio puede implicar un cambio poderoso para otros.",
    },
    7: {
      en: "Your partnerships are intense and transformative. You are drawn to deep, powerful bonds; relationships change you at the core.",
      it: "I tuoi legami sono intensi e trasformativi. Sei attratto da vincoli profondi e potenti; le relazioni ti cambiano nel nucleo.",
      es: "Tus relaciones son intensas y transformadoras. Te atraen los vínculos profundos y poderosos; las relaciones te cambian en lo más profundo.",
    },
    8: {
      en: "Pluto is at home here. You are a natural transformer. Depth, intimacy, shared power, and renewal are central to your life's work.",
      it: "Plutone è a casa qui. Sei un trasformatore naturale. Profondità, intimità, potere condiviso e rinnovamento sono centrali nella tua opera di vita.",
      es: "Plutón está en casa aquí. Eres un transformador natural. Profundidad, intimidad, poder compartido y renovación son centrales en tu obra de vida.",
    },
    9: {
      en: "You seek truth at the deepest levels. Your beliefs are transformative; you are drawn to probe the meaning of existence itself.",
      it: "Cerchi la verità ai livelli più profondi. Le tue convinzioni sono trasformative; sei attratto dall'indagare il significato dell'esistenza stessa.",
      es: "Buscas la verdad en los niveles más profundos. Tus creencias son transformadoras; te atrae indagar el significado de la existencia misma.",
    },
    10: {
      en: "Your public role carries deep power and transformation. You are here to change structures and leave a lasting mark on the world.",
      it: "Il tuo ruolo pubblico porta un potere profondo e trasformativo. Sei qui per cambiare le strutture e lasciare un segno duraturo nel mondo.",
      es: "Tu rol público lleva un poder profundo y transformador. Estás aquí para cambiar las estructuras y dejar una huella duradera en el mundo.",
    },
    11: {
      en: "You are drawn to transform communities and collective visions. You sense the hidden currents in groups; you fight for deep change.",
      it: "Sei attratto dal trasformare comunità e visioni collettive. Senti le correnti nascoste nei gruppi; lotti per un cambiamento profondo.",
      es: "Te atrae transformar comunidades y visiones colectivas. Percibes las corrientes ocultas en los grupos; luchas por un cambio profundo.",
    },
    12: {
      en: "Your power works in the depths. You face the darkest parts of the self and the collective; spiritual transformation is your path.",
      it: "Il tuo potere agisce nelle profondità. Affronti le parti più oscure di te e della collettività; la trasformazione spirituale è la tua via.",
      es: "Tu poder actúa en las profundidades. Enfrentas las partes más oscuras de ti y de lo colectivo; la transformación espiritual es tu camino.",
    },
  },
  NorthNode: {
    1: {
      en: "Your path of growth leads toward authentic self-expression and independence. You are learning to claim your identity and lead your own life.",
      it: "Il tuo cammino di crescita porta verso l'espressione autentica di te e l'indipendenza. Stai imparando a rivendicare la tua identità e a guidare la tua vita.",
      es: "Tu camino de crecimiento lleva hacia la autoexpresión auténtica y la independencia. Estás aprendiendo a reclamar tu identidad y a liderar tu propia vida.",
    },
    2: {
      en: "Your growth lies in building self-worth and personal resources. You are learning to value yourself and stand on your own ground.",
      it: "La tua crescita sta nel costruire autostima e risorse personali. Stai imparando a valorizzarti e a reggere sul tuo terreno.",
      es: "Tu crecimiento está en construir la autovalía y los recursos personales. Estás aprendiendo a valorizarte y a sostenerte en tu propio terreno.",
    },
    3: {
      en: "Your path leads toward communication, learning, and connection. You are learning to share your voice and engage with your immediate world.",
      it: "Il tuo cammino porta verso comunicazione, apprendimento e connessione. Stai imparando a condividere la tua voce e a impegnarti nel tuo mondo immediato.",
      es: "Tu camino lleva hacia la comunicación, el aprendizaje y la conexión. Estás aprendiendo a compartir tu voz y a comprometerte con tu mundo inmediato.",
    },
    4: {
      en: "Your growth points toward home, roots, and inner foundations. You are learning to honour your emotional base and find your place.",
      it: "La tua crescita punta verso casa, radici e fondamenta interiori. Stai imparando a onorare la tua base emotiva e a trovare il tuo posto.",
      es: "Tu crecimiento apunta hacia el hogar, las raíces y los cimientos interiores. Estás aprendiendo a honrar tu base emocional y a encontrar tu lugar.",
    },
    5: {
      en: "Your path leads toward creativity, joy, and self-expression. You are learning to play, create, and follow what makes your heart sing.",
      it: "Il tuo cammino porta verso creatività, gioia ed espressione di te. Stai imparando a giocare, creare e seguire ciò che fa cantare il tuo cuore.",
      es: "Tu camino lleva hacia la creatividad, la alegría y la autoexpresión. Estás aprendiendo a jugar, crear y seguir lo que hace cantar a tu corazón.",
    },
    6: {
      en: "Your growth lies in meaningful work, service, and daily craft. You are learning to ground your gifts in practical, helpful action.",
      it: "La tua crescita sta nel lavoro significativo, nel servizio e nel mestiere quotidiano. Stai imparando a radicare i tuoi doni in un'azione pratica e utile.",
      es: "Tu crecimiento está en el trabajo significativo, el servicio y el oficio cotidiano. Estás aprendiendo a arraigar tus dones en una acción práctica y útil.",
    },
    7: {
      en: "Your path leads toward partnership and relationship. You are learning to truly meet another and find balance between self and other.",
      it: "Il tuo cammino porta verso la relazione. Stai imparando a incontrare veramente l'altro e a trovare l'equilibrio tra te e l'altro.",
      es: "Tu camino lleva hacia la pareja y la relación. Estás aprendiendo a encontrar verdaderamente al otro y a hallar el equilibrio entre tú y el otro.",
    },
    8: {
      en: "Your growth points toward transformation, intimacy, and shared depth. You are learning to embrace change and surrender to renewal.",
      it: "La tua crescita punta verso trasformazione, intimità e profondità condivisa. Stai imparando ad abbracciare il cambiamento e ad arrenderti al rinnovamento.",
      es: "Tu crecimiento apunta hacia la transformación, la intimidad y la profundidad compartida. Estás aprendiendo a abrazar el cambio y a entregarte a la renovación.",
    },
    9: {
      en: "Your path leads toward meaning, exploration, and higher truth. You are learning to seek wisdom and expand your horizons.",
      it: "Il tuo cammino porta verso significato, esplorazione e verità superiore. Stai imparando a cercare la saggezza e ad ampliare i tuoi orizzonti.",
      es: "Tu camino lleva hacia el significado, la exploración y la verdad superior. Estás aprendiendo a buscar la sabiduría y a expandir tus horizontes.",
    },
    10: {
      en: "Your growth lies in your calling and public role. You are learning to step into authority and build a visible legacy.",
      it: "La tua crescita sta nella tua vocazione e nel ruolo pubblico. Stai imparando ad assumere l'autorità e a costruire un'eredità visibile.",
      es: "Tu crecimiento está en tu vocación y tu rol público. Estás aprendiendo a asumir autoridad y a construir un legado visible.",
    },
    11: {
      en: "Your path leads toward community, friendship, and shared ideals. You are learning to find your tribe and serve a collective vision.",
      it: "Il tuo cammino porta verso comunità, amicizia e ideali condivisi. Stai imparando a trovare la tua tribù e a servire una visione collettiva.",
      es: "Tu camino lleva hacia la comunidad, la amistad y los ideales compartidos. Estás aprendiendo a encontrar a tu tribu y a servir una visión colectiva.",
    },
    12: {
      en: "Your growth points inward, toward spirituality and the unconscious. You are learning to rest, reflect, and connect with the unseen.",
      it: "La tua crescita punta verso l'interno, verso spiritualità e l'inconscio. Stai imparando a riposare, riflettere e connetterti con l'invisibile.",
      es: "Tu crecimiento apunta hacia adentro, hacia la espiritualidad y el inconsciente. Estás aprendiendo a descansar, reflexionar y conectarte con lo invisible.",
    },
  },
  Vertex: {
    1: {
      en: "Fateful encounters reshape how you see yourself. Unexpected meetings can shift your identity and path.",
      it: "Incontri fatati rimodellano come vedi te stesso. Incontri inaspettati possono spostare la tua identità e il tuo cammino.",
      es: "Encuentros fatídicos reconfiguran cómo te ves a ti mismo. Encuentros inesperados pueden cambiar tu identidad y tu camino.",
    },
    2: {
      en: "Fateful encounters arrive through resources, money, or what you value. Unexpected events reshape your sense of security.",
      it: "Incontri fatati arrivano attraverso risorse, denaro o ciò che valori. Eventi inaspettati rimodellano il tuo senso di sicurezza.",
      es: "Encuentros fatídicos llegan a través de recursos, dinero o lo que valoras. Eventos inesperados reconfiguran tu sentido de seguridad.",
    },
    3: {
      en: "Fateful encounters come through communication, siblings, or your immediate environment. Unexpected meetings shift your thinking.",
      it: "Incontri fatati arrivano attraverso comunicazione, fratelli o il tuo ambiente immediato. Incontri inaspettati spostano il tuo pensiero.",
      es: "Encuentros fatídicos llegan a través de la comunicación, los hermanos o tu entorno inmediato. Encuentros inesperados cambian tu pensamiento.",
    },
    4: {
      en: "Fateful encounters touch your home and family. Unexpected events at your roots can transform your foundations.",
      it: "Incontri fatati toccano la tua casa e la tua famiglia. Eventi inaspettati alle tue radici possono trasformare le tue fondamenta.",
      es: "Encuentros fatídicos tocan tu hogar y tu familia. Eventos inesperados en tus raíces pueden transformar tus cimientos.",
    },
    5: {
      en: "Fateful encounters arrive through romance, creativity, or play. Unexpected meetings can spark joy or change your heart.",
      it: "Incontri fatati arrivano attraverso romanticità, creatività o gioco. Incontri inaspettati possono accendere gioia o cambiare il tuo cuore.",
      es: "Encuentros fatídicos llegan a través del romance, la creatividad o el juego. Encuentros inesperados pueden encender alegría o cambiar tu corazón.",
    },
    6: {
      en: "Fateful encounters come through work or health. Unexpected events in daily life can redirect your path of service.",
      it: "Incontri fatati arrivano attraverso lavoro o salute. Eventi inaspettati nella vita quotidiana possono ridirigere il tuo cammino di servizio.",
      es: "Encuentros fatídicos llegan a través del trabajo o la salud. Eventos inesperados en la vida di cada día pueden redirigir tu camino de servicio.",
    },
    7: {
      en: "Fateful encounters are central here. Unexpected meetings with others can be life-changing; relationships arrive by destiny.",
      it: "Gli incontri fatati sono centrali qui. Incontri inaspettati con altri possono cambiare la vita; le relazioni arrivano per destino.",
      es: "Los encuentros fatídicos son centrales aquí. Encuentros inesperados con otros pueden cambiar la vida; las relaciones llegan por destino.",
    },
    8: {
      en: "Fateful encounters arrive through intimacy, shared resources, or transformation. Unexpected events bring deep renewal.",
      it: "Incontri fatati arrivano attraverso intimità, risorse condivise o trasformazione. Eventi inaspettati portano un rinnovamento profondo.",
      es: "Encuentros fatídicos llegan a través de la intimidad, los recursos compartidos o la transformación. Eventos inesperados traen una renovación profunda.",
    },
    9: {
      en: "Fateful encounters come through travel, learning, or foreign connections. Unexpected meetings expand your horizons.",
      it: "Incontri fatati arrivano attraverso viaggi, apprendimento o connessioni straniere. Incontri inaspettati ampliano i tuoi orizzonti.",
      es: "Encuentros fatídicos llegan a través de los viajes, el aprendizaje o las conexiones extranjeras. Encuentros inesperados expanden tus horizontes.",
    },
    10: {
      en: "Fateful encounters shape your public role and direction. Unexpected events can redirect your calling and legacy.",
      it: "Incontri fatati modellano il tuo ruolo pubblico e la tua direzione. Eventi inaspettati possono ridirigere la tua vocazione e la tua eredità.",
      es: "Encuentros fatídicos dan forma a tu rol público y tu dirección. Eventos inesperados pueden redirigir tu vocación y tu legado.",
    },
    11: {
      en: "Fateful encounters arrive through friends, groups, or shared ideals. Unexpected meetings can change your hopes and dreams.",
      it: "Incontri fatati arrivano attraverso amici, gruppi o ideali condivisi. Incontri inaspettati possono cambiare le tue speranze e i tuoi sogni.",
      es: "Encuentros fatídicos llegan a través de amigos, grupos o ideales compartidos. Encuentros inesperados pueden cambiar tus esperanzas y tus sueños.",
    },
    12: {
      en: "Fateful encounters arrive from hidden or spiritual realms. Unexpected events in solitude can transform your inner world.",
      it: "Incontri fatati arrivano da regni nascosti o spirituali. Eventi inaspettati nella solitudine possono trasformare il tuo mondo interiore.",
      es: "Encuentros fatídicos llegan desde reinos ocultos o espirituales. Eventos inesperados en la soledad pueden transformar tu mundo interior.",
    },
  },
};

export function planetHouseMeaning(planet, house, lang = "en") {
  const houses = PLANET_HOUSE_MEANINGS[planet];
  if (!houses) return null;
  const entry = houses[house];
  if (!entry) return null;
  return entry[lang] || entry.en;
}