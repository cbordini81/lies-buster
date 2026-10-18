// Interpretations for each planet placed in each of the twelve houses.
// Available in English, Italian, and Spanish. Used by the natal chart
// summary to explain what a planet in a given house means for the native.
// Each entry is an expanded, multi-sentence reflection.

const PLANET_HOUSE_MEANINGS = {
  Sun: {
    1: {
      en: "Your vitality and sense of self shine through how you present to the world. You are here to be seen, to lead, and to express your authentic identity boldly. Others are drawn to your warmth and presence; your challenge is to balance radiance with humility and avoid letting ego overshadow substance.",
      it: "La tua vitalità e il senso di te brillano attraverso come ti presenti al mondo. Sei qui per essere visto, per guidare e per esprimere la tua identità autentica con coraggio. Gli altri sono attratti dal tuo calore e dalla tua presenza; la tua sfida è bilanciare lo splendore con l'umiltà e non lasciare che l'ego oscuri la sostanza.",
      es: "Tu vitalidad y sentido de ti brillan a través de cómo te presentas al mundo. Estás aquí para ser visto, para liderar y para expresar tu identidad auténtica con audacia. Los demás se sienten atraídos por tu calidez y tu presencia; tu reto es equilibrar el resplandor con la humildad y no dejar que el ego eclipse la sustancia.",
    },
    2: {
      en: "Your sense of self is tied to what you own, earn, and value. Building personal resources and self-worth is a central life theme. You may measure your identity through material achievement; true growth comes when you learn that your worth is intrinsic, not earned.",
      it: "Il tuo senso di te è legato a ciò che possiedi, guadagni e valori. Costruire risorse personali e autostima è un tema centrale della tua vita. Puoi misurare la tua identità attraverso i risultati materiali; la vera crescita arriva quando impari che il tuo valore è intrinseco, non guadagnato.",
      es: "Tu sentido de ti está ligado a lo que posees, ganas y valoras. Construir recursos personales y autovalía es un tema central de tu vida. Puedes medir tu identidad a través de los logros materiales; el verdadero crecimiento llega cuando aprendes que tu valor es intrínseco, no ganado.",
    },
    3: {
      en: "You shine through communication, learning, and your immediate environment. Curiosity and sharing ideas feed your vitality. Your voice carries natural authority among siblings, neighbours, and peers; you are meant to be a messenger and a connector.",
      it: "Brilli attraverso la comunicazione, l'apprendimento e il tuo ambiente immediato. La curiosità e la condivisione di idee nutrono la tua vitalità. La tua voce porta un'autorità naturale tra fratelli, vicini e pari; sei destinato a essere un messaggero e un connettore.",
      es: "Brillas a través de la comunicación, el aprendizaje y tu entorno inmediato. La curiosidad y compartir ideas alimentan tu vitalidad. Tu voz lleva una autoridad natural entre hermanos, vecinos y pares; estás destinado a ser un mensajero y un conector.",
    },
    4: {
      en: "Your identity is rooted in home, family, and inner foundations. Finding your place and honouring your roots is essential to your sense of self. You may take on a parental or patriarchal role within the family; your deepest work is creating a home that nourishes the soul.",
      it: "La tua identità è radicata nella casa, nella famiglia e nelle fondamenta interiori. Trovare il tuo posto e onorare le tue radici è essenziale per il tuo senso di te. Puoi assumere un ruolo genitoriale o patriarcale nella famiglia; il tuo lavoro più profondo è creare una casa che nutra l'anima.",
      es: "Tu identidad está arraigada en el hogar, la familia y tus cimientos interiores. Encontrar tu lugar y honrar tus raíces es esencial para tu sentido de ti. Puedes asumir un rol parental o patriarcal en la familia; tu trabajo más profundo es crear un hogar que nutra el alma.",
    },
    5: {
      en: "You express yourself through creativity, play, romance, and joy. Following what makes your heart sing is your path to wholeness. You may be drawn to the arts, performance, or children; your creative self-expression is a gift that lights up others.",
      it: "Ti esprimi attraverso creatività, gioco, romanticità e gioia. Seguire ciò che fa cantare il tuo cuore è la tua via verso la completezza. Puoi essere attratto dalle arti, dalla performance o dai bambini; la tua espressione creativa è un dono che illumina gli altri.",
      es: "Te expresas a través de la creatividad, el juego, el romance y la alegría. Seguir lo que hace cantar a tu corazón es tu camino hacia la plenitud. Puedes sentirte atraído por las artes, la actuación o los niños; tu autoexpresión creativa es un don que ilumina a otros.",
    },
    6: {
      en: "Your purpose is found through meaningful work, service, and daily routines. Taking care of your body and craft brings fulfilment. You identify strongly with what you do; the challenge is to separate your self-worth from your productivity.",
      it: "Il tuo scopo si trova attraverso un lavoro significativo, il servizio e le routine quotidiane. Prenderti cura del tuo corpo e del tuo mestiere porta appagamento. Ti identifichi fortemente con ciò che fai; la sfida è separare il tuo valore personale dalla tua produttività.",
      es: "Tu propósito se encuentra a través del trabajo significativo, el servicio y las rutinas de cada día. Cuidar tu cuerpo y tu oficio te trae realización. Te identificas fuertemente con lo que haces; el reto es separar tu valía personal de tu productividad.",
    },
    7: {
      en: "Your sense of self develops through partnerships. Relationships are mirrors that help you discover who you truly are. You may lose yourself in others or seek too much validation from them; growth comes through balancing selfhood with genuine union.",
      it: "Il tuo senso di te si sviluppa attraverso le relazioni. I legami sono specchi che ti aiutano a scoprire chi sei veramente. Puoi perderti negli altri o cercare troppa validazione da loro; la crescita arriva bilanciando l'individualità con l'unione genuina.",
      es: "Tu sentido de ti se desarrolla a través de las relaciones. Las parejas son espejos que te ayudan a descubrir quién eres verdaderamente. Puedes perderte en los demás o buscar demasiada validación de ellos; el crecimiento llega al equilibrar la individualidad con la unión genuina.",
    },
    8: {
      en: "You are drawn to depth, transformation, and shared resources. Embracing change and intimacy is key to your growth. You may experience profound losses and renewals throughout life; each one strips away what is inauthentic and reveals your core power.",
      it: "Sei attratto dalla profondità, dalla trasformazione e dalle risorse condivise. Abbracciare il cambiamento e l'intimità è la chiave della tua crescita. Puoi sperimentare perdite e rinnovamenti profondi nel corso della vita; ognuno spoglia ciò che è inautentico e rivela il tuo potere essenziale.",
      es: "Te sientes atraído por la profundidad, la transformación y los recursos compartidos. Abrazar el cambio y la intimidad es clave para tu crecimiento. Puedes experimentar pérdidas y renovaciones profundas a lo largo de la vida; cada una despoja lo inauténtico y revela tu poder esencial.",
    },
    9: {
      en: "You seek meaning through exploration, philosophy, and higher learning. Expanding your horizons is essential to your vitality. You may be drawn to travel, teaching, or spiritual seeking; you are here to be a guide who illuminates the bigger picture.",
      it: "Cerchi significato attraverso l'esplorazione, la filosofia e l'apprendimento superiore. Ampliare i tuoi orizzonti è essenziale per la tua vitalità. Puoi essere attratto da viaggi, insegnamento o ricerca spirituale; sei qui per essere una guida che illumina il quadro d'insieme.",
      es: "Buscas significado a través de la exploración, la filosofía y el aprendizaje superior. Ampliar tus horizontes es esencial para tu vitalidad. Puedes sentirte atraído por los viajes, la enseñanza o la búsqueda espiritual; estás aquí para ser una guía que ilumina el panorama amplio.",
    },
    10: {
      en: "You are here to be visible in the world, to build a legacy, and to step into authority. Your calling is a core part of your identity. You may feel a strong drive for recognition and achievement; your deepest fulfilment comes when your ambition serves something greater than yourself.",
      it: "Sei qui per essere visibile nel mondo, per costruire un'eredità e per assumerti l'autorità. La tua vocazione è una parte centrale della tua identità. Puoi sentire una forte spinta verso il riconoscimento e il successo; il tuo appagamento più profondo arriva quando l'ambizione serve qualcosa di più grande di te.",
      es: "Estás aquí para ser visible en el mundo, para construir un legado y para asumir autoridad. Tu vocación es una parte central de tu identidad. Puedes sentir una fuerte impulse hacia el reconocimiento y el logro; tu realización más profunda llega cuando tu ambición sirve a algo más grande que ti mismo.",
    },
    11: {
      en: "You shine through community, friendship, and shared ideals. Finding your tribe and contributing to collective visions lights you up. You may be a natural leader within groups; your gift is inspiring others toward a common future while staying true to your individuality.",
      it: "Brilli attraverso la comunità, l'amicizia e gli ideali condivisi. Trovare la tua tribù e contribuire alle visioni collettive ti accende. Puoi essere un leader naturale nei gruppi; il tuo dono è ispirare gli altri verso un futuro comune rimanendo fedele alla tua individualità.",
      es: "Brillas a través de la comunidad, la amistad y los ideales compartidos. Encontrar a tu tribu y contribuir a visiones colectivas te ilumina. Puedes ser un líder natural dentro de los grupos; tu don es inspirar a otros hacia un futuro común manteniéndote fiel a tu individualidad.",
    },
    12: {
      en: "Your light turns inward. Solitude, spirituality, and the unconscious are where you recharge and find your truest self. You may struggle with visibility or feel called to serve from behind the scenes; your greatest power emerges when you embrace the mystery within.",
      it: "La tua luce si rivolge verso l'interno. Solitudine, spiritualità e l'inconscio sono dove ti ricarichi e trovi il tuo vero sé. Puoi lottare con la visibilità o sentirti chiamato a servire dietro le quinte; il tuo potere più grande emerge quando abbracci il mistero dentro di te.",
      es: "Tu luz se vuelve hacia adentro. La soledad, la espiritualidad y el inconsciente son donde te recargas y encuentras tu verdadero ser. Puedes luchar con la visibilidad o sentirte llamado a servir tras bambalinas; tu mayor poder emerge cuando abrazas el misterio dentro de ti.",
    },
  },
  Moon: {
    1: {
      en: "Your emotions are visible to others and shape how you are perceived. Emotional authenticity is your signature; honouring your feelings is essential. You may wear your heart on your sleeve and react instinctively; learning to steady your emotional tides brings you peace.",
      it: "Le tue emozioni sono visibili agli altri e modellano come vieni percepito. L'autenticità emotiva è la tua firma; onorare i tuoi sentimenti è essenziale. Puoi portare il cuore sulla manica e reagire d'istinto; imparare a calmare le tue maree emotive ti porta pace.",
      es: "Tus emociones son visibles para los demás y dan forma a cómo te perciben. La autenticidad emocional es tu sello; honrar tus sentimientos es esencial. Puedes llevar el corazón en la manga y reaccionar por instinto; aprender a aquietar tus mareas emocionales te trae paz.",
    },
    2: {
      en: "Your sense of security is tied to what you own and earn. Emotional wellbeing flows from feeling materially safe and self-valuing. You may hoard or fluctuate financially based on your mood; true security comes when you root your worth in something deeper than possessions.",
      it: "Il tuo senso di sicurezza è legato a ciò che possiedi e guadagni. Il benessere emotivo scaturisce dal sentirti materialmente al sicuro e valorizzato. Puoi accumulare o fluttuare finanziariamente secondo il tuo umore; la vera sicurezza arriva quando radichi il tuo valore in qualcosa di più profondo dei possessi.",
      es: "Tu sentido de seguridad está ligado a lo que posees y ganas. El bienestar emocional fluye al sentirte materialmente seguro y valorado. Puedes atesorar o fluctuar financieramente según tu estado de ánimo; la verdadera seguridad llega cuando arraigas tu valor en algo más profundo que las posesiones.",
    },
    3: {
      en: "You process feelings through words, writing, and conversation. Sharing your inner world with those nearby brings comfort. You may think and speak with emotional colour; your challenge is to distinguish between what you feel and what is actually true.",
      it: "Elabori i sentimenti attraverso parole, scrittura e conversazione. Condividere il tuo mondo interiore con chi ti è vicino porta conforto. Puoi pensare e parlare con coloritura emotiva; la tua sfida è distinguere tra ciò che senti e ciò che è effettivamente vero.",
      es: "Procesas tus sentimientos a través de palabras, escritura y conversación. Compartir tu mundo interior con quienes están cerca te reconforta. Puedes pensar y hablar con colorido emocional; tu reto es distinguir entre lo que sientes y lo que es realmente verdadero.",
    },
    4: {
      en: "Home and family are the wellspring of your emotional life. Creating a nurturing base is essential to your sense of safety. You may carry deep ancestral patterns; healing your roots allows you to build the sanctuary your soul has always sought.",
      it: "Casa e famiglia sono la sorgente della tua vita emotiva. Creare una base accogliente è essenziale per il tuo senso di sicurezza. Puoi portare modelli ancestrali profondi; guarire le tue radici ti permette di costruire il santuario che la tua anima ha sempre cercato.",
      es: "El hogar y la familia son el manantial de tu vida emocional. Crear una base protectora es esencial para tu sentido de seguridad. Puedes llevar patrones ancestrales profundos; sanar tus raíces te permite construir el santuario que tu alma siempre ha buscado.",
    },
    5: {
      en: "You express feelings through creativity, play, and romance. Joy and self-expression are how you nourish your heart. You may experience dramatic emotional swings in love and art; channelling your feeling-nature into creative work is your medicine.",
      it: "Esprimi i sentimenti attraverso creatività, gioco e romanticità. Gioia ed espressione di te sono come nutri il tuo cuore. Puoi sperimentare oscillazioni emotive drammatiche in amore e nell'arte; incanalare la tua natura emotiva nel lavoro creativo è la tua medicina.",
      es: "Expresas tus sentimientos a través de la creatividad, el juego y el romance. La alegría y la autoexpresión son cómo nutres tu corazón. Puedes experimentar vaivenes emocionales dramáticos en el amor y el arte; canalizar tu naturaleza emocional en el trabajo creativo es tu medicina.",
    },
    6: {
      en: "Your emotional health is linked to daily routines and habits. Caring for your body and finding rhythm in your days steadies you. You may absorb the moods of your environment; creating calming, consistent rituals protects your sensitive nervous system.",
      it: "La tua salute emotiva è legata alle routine e alle abitudini quotidiane. Prenderti cura del tuo corpo e trovare ritmo nelle tue giornate ti stabilizza. Puoi assorbire gli umori del tuo ambiente; creare rituali calmanti e costanti protegge il tuo sistema nervoso sensibile.",
      es: "Tu salud emocional está ligada a las rutinas y hábitos de cada día. Cuidar tu cuerpo y encontrar ritmo en tus días te estabiliza. Puedes absorber los estados de ánimo de tu entorno; crear rituales calmantes y consistentes protege tu sistema nervioso sensible.",
    },
    7: {
      en: "You seek emotional security through partnership. Close relationships are where you feel most held and most yourself. You may merge deeply with others and fear abandonment; growth comes through nurturing yourself as tenderly as you nurture your beloved.",
      it: "Cerchi sicurezza emotiva attraverso la relazione. I legami stretti sono dove ti senti più sostenuto e più te stesso. Puoi fonderti profondamente con gli altri e temere l'abbandono; la crescita arriva nutrendo te stesso con la stessa tenerezza con cui nutri chi ami.",
      es: "Buscas seguridad emocional a través de la pareja. Las relaciones cercanas son donde te sientes más sostenido y más tú mismo. Puedes fundirte profundamente con otros y temer el abandono; el crecimiento llega al nutrirte a ti mismo con la misma ternura con la que nutres a tu amado.",
    },
    8: {
      en: "Your feelings run deep; you are drawn to emotional intensity and transformation. Trust and vulnerability are your path to healing. You may experience profound emotional rebirths throughout life; each descent into the depths returns you renewed and more powerfully yourself.",
      it: "I tuoi sentimenti sono profondi; sei attratto dall'intensità emotiva e dalla trasformazione. Fiducia e vulnerabilità sono la tua via alla guarigione. Puoi sperimentare rinascite emotive profonde nel corso della vita; ogni discesa nelle profondità ti restituisce rinnovato e più potentemente te stesso.",
      es: "Tus sentimientos son profundos; te atrae la intensidad emocional y la transformación. La confianza y la vulnerabilidad son tu camino a la sanación. Puedes experimentar renacimientos emocionales profundos a lo largo de la vida; cada descenso a las profundidades te devuelve renovado y más poderosamente tú mismo.",
    },
    9: {
      en: "You find emotional nourishment through meaning, travel, and big-picture thinking. Seeking truth feeds your soul. You may be a restless wanderer, always seeking a home in philosophy or distant lands; your deepest peace comes when you trust the journey itself.",
      it: "Trovi nutrimento emotivo attraverso il significato, i viaggi e il pensiero d'insieme. Cercare la verità nutre la tua anima. Puoi essere un viandante inquieto, sempre in cerca di una casa nella filosofia o in terre lontane; la tua pace più profonda arriva quando ti fidi del cammino stesso.",
      es: "Encuentras nutrición emocional a través del significado, los viajes y el pensamiento amplio. Buscar la verdad alimenta tu alma. Puedes ser un caminante inquieto, siempre buscando un hogar en la filosofía o en tierras lejanas; tu paz más profundo llega cuando confías en el camino mismo.",
    },
    10: {
      en: "Your emotional life is tied to your public role and ambitions. Being recognised for who you are matters to your sense of safety. You may seek emotional validation through achievement; true fulfilment comes when your public life reflects your inner truth.",
      it: "La tua vita emotiva è legata al tuo ruolo pubblico e alle ambizioni. Essere riconosciuto per chi sei conta per il tuo senso di sicurezza. Puoi cercare validazione emotiva attraverso il successo; il vero appagamento arriva quando la tua vita pubblica riflette la tua verità interiore.",
      es: "Tu vida emocional está ligada a tu rol público y ambiciones. Ser reconocido por quien eres importa para tu sentido de seguridad. Puedes buscar validación emocional a través del logro; la verdadera realización llega cuando tu vida pública refleja tu verdad interior.",
    },
    11: {
      en: "You find belonging through friendship and community. Shared hopes and collective dreams are where you feel at home. You may adopt the emotional tone of your group; growth comes when you honour your own feelings even when they differ from the crowd.",
      it: "Trovi appartenenza attraverso l'amicizia e la comunità. Speranze condivise e sogni collettivi sono dove ti senti a casa. Puoi adottare il tono emotivo del tuo gruppo; la crescita arriva quando onori i tuoi stessi sentimenti anche quando differiscono dalla folla.",
      es: "Encuentras pertenencia a través de la amistad y la comunidad. Las esperanzas compartidas y los sueños colectivos son donde te sientes en casa. Puedes adoptar el tono emocional de tu grupo; el crecimiento llega cuando honras tus propios sentimientos incluso cuando difieren de la multitud.",
    },
    12: {
      en: "Your emotional world is private and vast. Solitude, dreams, and spiritual practice are where you process and replenish. You may feel the sorrows of the world and need retreat to recover; your gift is a compassion that flows from the deepest wells of the psyche.",
      it: "Il tuo mondo emotivo è privato e vasto. Solitudine, sogni e pratica spirituale sono dove elabori e ti rigeneri. Puoi sentire i dolori del mondo e aver bisogno di ritiro per riprenderti; il tuo dono è una compassione che scaturisce dai pozzi più profondi della psiche.",
      es: "Tu mundo emocional es privado y vasto. La soledad, los sueños y la práctica espiritual son donde procesas y te renuevas. Puedes sentir los dolores del mundo y necesitar retiro para recuperarte; tu don es una compasión que fluye de los pozos más profundos de la psique.",
    },
  },
  Mercury: {
    1: {
      en: "Your mind is quick and visible; you communicate with immediacy and presence. Thinking and speaking are central to your identity. You may be restless and talkative; your gift is the ability to name what others only sense, making the invisible visible through words.",
      it: "La tua mente è rapida e visibile; comunichi con immediatezza e presenza. Pensare e parlare sono centrali per la tua identità. Puoi essere irrequieto e loquace; il tuo dono è la capacità di nominare ciò che altri solo intuiscono, rendendo visibile l'invisibile attraverso le parole.",
      es: "Tu mente es rápida y visible; comunicas con inmediatez y presencia. Pensar y hablar son centrales para tu identidad. Puedes ser inquieto y hablador; tu don es la capacidad de nombrar lo que otros solo intuyen, haciendo visible lo invisible a través de las palabras.",
    },
    2: {
      en: "You think about resources, value, and practical matters. Your ideas can generate income; you communicate to build security. You may be a shrewd negotiator or a practical planner; your challenge is to remember that not everything valuable can be counted or measured.",
      it: "Pensi a risorse, valore e questioni pratiche. Le tue idee possono generare reddito; comunichi per costruire sicurezza. Puoi essere un negoziatore astuto o un pianificatore pratico; la tua sfida è ricordare che non tutto ciò che ha valore può essere contato o misurato.",
      es: "Piensas en recursos, valor y asuntos prácticos. Tus ideas pueden generar ingresos; comunicas para construir seguridad. Puedes ser un negociador astuto o un planificador práctico; tu reto es recordar que no todo lo valioso puede ser contado o medido.",
    },
    3: {
      en: "Mercury is at home here. You are a natural communicator, learner, and connector of ideas within your immediate circle. Your mind is agile and curious; you thrive on variety, conversation, and the constant exchange of information with those around you.",
      it: "Mercurio è a casa qui. Sei un comunicatore naturale, un apprendista e un connettore di idee nel tuo cerchio immediato. La tua mente è agile e curiosa; prosperi nella varietà, nella conversazione e nello scambio costante di informazioni con chi ti circonda.",
      es: "Mercurio está en casa aquí. Eres un comunicador natural, un aprendiz y un conector de ideas en tu círculo inmediato. Tu mente es ágil y curiosa; prosperas en la variedad, la conversación y el intercambio constante de información con quienes te rodean.",
    },
    4: {
      en: "Your mind turns to home, family, and inner foundations. You think and communicate about roots, belonging, and emotional base. You may replay family conversations in your head or carry mental patterns inherited from your upbringing; awareness frees you to choose new thoughts.",
      it: "La tua mente si rivolge a casa, famiglia e fondamenta interiori. Pensi e comunichi di radici, appartenenza e base emotiva. Puoi ripercorrere nella mente le conversazioni familiari o portare modelli mentali ereditati dalla tua educazione; la consapevolezza ti libera per scegliere pensieri nuovi.",
      es: "Tu mente se vuelve hacia el hogar, la familia y los cimientos interiores. Piensas y comunicas sobre raíces, pertenencia y base emocional. Puedes reproducir conversaciones familiares en tu mente o llevar patrones mentales heredados de tu crianza; la conciencia te libera para elegir pensamientos nuevos.",
    },
    5: {
      en: "You express ideas creatively and playfully. Your words can charm, entertain, and spark joy in others. You may be a storyteller, a flirt, or a dramatist of thought; your gift is making communication itself a form of art and delight.",
      it: "Esprimi idee in modo creativo e giocoso. Le tue parole possono affascinare, intrattenere e accendere gioia negli altri. Puoi essere un narratore, un seduttore o un drammaturgo del pensiero; il tuo dono è rendere la comunicazione stessa una forma d'arte e di delizia.",
      es: "Expresas ideas de forma creativa y juguetona. Tus palabras pueden encantar, entretener y despertar alegría en otros. Puedes ser un narrador, un seductor o un dramaturgo del pensamiento; tu don es hacer de la comunicación misma una forma de arte y deleite.",
    },
    6: {
      en: "You think in terms of systems, routines, and service. Your mental gifts shine through practical problem-solving and craft. You may worry about details and health; channelling that mental energy into improving systems and helping others is your path to peace.",
      it: "Pensi in termini di sistemi, routine e servizio. I tuoi doni mentali brillano attraverso la risoluzione pratica dei problemi e il mestiere. Puoi preoccuparti dei dettagli e della salute; incanalare quell'energia mentale nel migliorare i sistemi e nell'aiutare gli altri è la tua via alla pace.",
      es: "Piensas en términos de sistemas, rutinas y servicio. Tus dones mentales brillan a través de la resolución práctica de problemas y el oficio. Puedes preocuparte por los detalles y la salud; canalizar esa energía mental en mejorar sistemas y ayudar a otros es tu camino a la paz.",
    },
    7: {
      en: "You think through partnership. Dialogue with others sharpens your mind; you communicate best one-on-one. You may adapt your opinions to please your partner; growth comes through honest exchange where both minds meet as equals.",
      it: "Pensi attraverso la relazione. Il dialogo con gli altri affila la tua mente; comunichi meglio uno a uno. Puoi adattare le tue opinioni per compiacere il partner; la crescita arriva attraverso uno scambio onesto dove entrambe le menti si incontrano da pari.",
      es: "Piensas a través de la pareja. El diálogo con otros afila tu mente; comunicas mejor uno a uno. Puedes adaptar tus opiniones para complacer a tu pareja; el crecimiento llega a través de un intercambio honesto donde ambas mentes se encuentran como iguales.",
    },
    8: {
      en: "Your mind probes beneath the surface. You are drawn to research, secrets, and deep investigation of hidden truths. You may be fascinated by psychology, the occult, or the mysteries of life and death; your intellect is a tool for uncovering what others fear to see.",
      it: "La tua mente scruta sotto la superficie. Sei attratto dalla ricerca, dai segreti e dall'indagine profonda delle verità nascoste. Puoi essere affascinato dalla psicologia, dall'occulto o dai misteri della vita e della morte; il tuo intelletto è uno strumento per svelare ciò che altri temono di vedere.",
      es: "Tu mente indaga bajo la superficie. Te atrae la investigación, los secretos y la indagación profunda de verdades ocultas. Puedes sentirte fascinado por la psicología, lo oculto o los misterios de la vida y la muerte; tu intelecto es una herramienta para revelar lo que otros temen ver.",
    },
    9: {
      en: "You think in big pictures. Philosophy, higher learning, and the search for meaning are where your intellect thrives. You may be a natural teacher or perpetual student; your gift is synthesising diverse ideas into a coherent vision of truth.",
      it: "Pensi in quadri d'insieme. Filosofia, apprendimento superiore e la ricerca di significato sono dove il tuo intelletto prospera. Puoi essere un insegnante naturale o uno studente perpetuo; il tuo dono è sintetizzare idee diverse in una visione coerente della verità.",
      es: "Piensas en panoramas amplios. La filosofía, el aprendizaje superior y la búsqueda de significado son donde tu intelecto prospera. Puedes ser un maestro natural o un estudiante perpetuo; tu don es sintetizar ideas diversas en una visión coherente de la verdad.",
    },
    10: {
      en: "Your ideas are meant to be seen. You communicate publicly and may build a reputation through writing, teaching, or speaking. You may be ambitious about spreading your message; your challenge is to ensure your words carry substance worthy of their audience.",
      it: "Le tue idee sono fatte per essere viste. Comunichi in pubblico e puoi costruire una reputazione attraverso scrittura, insegnamento o oratoria. Puoi essere ambizioso nel diffondere il tuo messaggio; la tua sfida è assicurarti che le tue parole portino una sostanza degna del loro pubblico.",
      es: "Tus ideas están hechas para ser vistas. Comunicas públicamente y puedes construir una reputación a través de la escritura, la enseñanza o el oratoria. Puedes ser ambicioso en difundir tu mensaje; tu reto es asegurar que tus palabras lleven una sustancia digna de su audiencia.",
    },
    11: {
      en: "You think in terms of community and shared futures. Your ideas spark collective progress; you communicate to connect people. You may be a networker or a visionary of social change; your gift is articulating the dreams that unite groups into movements.",
      it: "Pensi in termini di comunità e futuri condivisi. Le tue idee accendono il progresso collettivo; comunichi per connettere le persone. Puoi essere un networker o un visionario del cambiamento sociale; il tuo dono è articolare i sogni che uniscono i gruppi in movimenti.",
      es: "Piensas en términos de comunidad y futuros compartidos. Tus ideas impulsan el progreso colectivo; comunicas para conectar a las personas. Puedes ser un networker o un visionario del cambio social; tu don es articular los sueños que unen a los grupos en movimientos.",
    },
    12: {
      en: "Your mind is introspective and intuitive. Insights come through solitude, dreams, and the unconscious; you think in symbols. You may struggle to articulate the depths of your understanding; your gift is a knowing that transcends logic and speaks to the soul.",
      it: "La tua mente è introspettiva e intuitiva. Le intuizioni arrivano attraverso solitudine, sogni e l'inconscio; pensi per simboli. Puoi faticare a articolare le profondità della tua comprensione; il tuo dono è un sapere che trascende la logica e parla all'anima.",
      es: "Tu mente es introspectiva e intuitiva. Las intuiciones llegan a través de la soledad, los sueños y el inconsciente; piensas en símbolos. Puedes tener dificultad para articular las profundidades de tu comprensión; tu don es un saber que trasciende la lógica y habla al alma.",
    },
  },
  Venus: {
    1: {
      en: "Love, beauty, and harmony colour how you present to the world. You attract others through charm, warmth, and aesthetic grace. You may be concerned with appearances and pleasing others; your deepest growth comes when your outer beauty reflects genuine inner kindness.",
      it: "Amore, bellezza e armonia colorano come ti presenti al mondo. Attiri gli altri attraverso fascino, calore e grazia estetica. Puoi essere attento alle apparenze e a compiacere gli altri; la tua crescita più profonda arriva quando la tua bellezza esteriore riflette una gentilezza interiore genuina.",
      es: "Amor, belleza y armonía colorean cómo te presentas al mundo. Atraes a otros a través del encanto, la calidez y la gracia estética. Puedes preocuparte por las apariencias y complacer a otros; tu crecimiento más profundo llega cuando tu belleza exterior refleja una bondad interior genuina.",
    },
    2: {
      en: "You value beauty, comfort, and pleasure. Love and money are intertwined; you attract resources through what you cherish. You may spend lavishly on beauty or equate love with gifts; true abundance flows when you value yourself beyond what you own.",
      it: "Valori bellezza, comfort e piacere. Amore e denaro sono intrecciati; attiri risorse attraverso ciò che ami. Puoi spendere lautamente in bellezza o equiparare l'amore ai doni; la vera abbondanza fluisce quando ti valorizzi al di là di ciò che possiedi.",
      es: "Valoras la belleza, la comodidad y el placer. Amor y dinero están entrelazados; atraes recursos a través de lo que aprecias. Puedes gastar generosamente en belleza o equiparar el amor con regalos; la verdadera abundancia fluye cuando te valoras más allá de lo que posees.",
    },
    3: {
      en: "You express affection through words and shared ideas. Beauty in language and harmony in your immediate circle matter to you. You may be a charming conversationalist who wins hearts with sweet words; your gift is bringing grace and warmth to everyday exchanges.",
      it: "Esprimi affetto attraverso parole e idee condivise. La bellezza nel linguaggio e l'armonia nel tuo cerchio immediato ti importano. Puoi essere un conversatore affascinante che conquista i cuori con parole dolci; il tuo dono è portare grazia e calore negli scambi quotidiani.",
      es: "Expresas afecto a través de palabras e ideas compartidas. La belleza en el lenguaje y la armonía en tu círculo inmediato te importan. Puedes ser un conversador encantador que gana corazones con palabras dulces; tu don es llevar gracia y calidez a los intercambios cotidianos.",
    },
    4: {
      en: "Love is rooted in home and family. Creating a beautiful, harmonious living space and nurturing loved ones is your heart's work. You may seek emotional security through domestic beauty; your deepest fulfilment comes when your home is a true sanctuary of love.",
      it: "L'amore è radicato in casa e famiglia. Creare uno spazio vitale bello e armonioso e nutrire i tuoi cari è il lavoro del tuo cuore. Puoi cercare sicurezza emotiva attraverso la bellezza domestica; il tuo appagamento più profondo arriva quando la tua casa è un vero santuario d'amore.",
      es: "El amor está arraigado en el hogar y la familia. Crear un espacio vital bello y armonioso y nutrir a tus seres queridos es la obra de tu corazón. Puedes buscar seguridad emocional a través de la belleza doméstica; tu realización más profunda llega cuando tu hogar es un verdadero santuario de amor.",
    },
    5: {
      en: "Venus delights here. Romance, creativity, and pleasure are central to your life; you love to play, create, and adore. You may be a serial romantic or a passionate artist; your gift is infusing the world with beauty, joy, and the thrill of love.",
      it: "Venere si compiace qui. Romanticità, creatività e piacere sono centrali nella tua vita; ami giocare, creare e adorare. Puoi essere un romantico seriale o un artista appassionato; il tuo dono è infondere il mondo di bellezza, gioia e del brivido dell'amore.",
      es: "Venus se deleita aquí. El romance, la creatividad y el placer son centrales en tu vida; amas jugar, crear y adorar. Puedes ser un romántico serial o un artista apasionado; tu don es infundir al mundo belleza, alegría y la emoción del amor.",
    },
    6: {
      en: "You find beauty in daily work and service. Love expresses through acts of care; you seek harmony in routines and craft. You may fall in love at work or pour devotion into your craft; your gift is making the ordinary beautiful through loving attention.",
      it: "Trovi bellezza nel lavoro quotidiano e nel servizio. L'amore si esprime attraverso atti di cura; cerchi armonia nelle routine e nel mestiere. Puoi innamorarti sul lavoro o riversare devozione nel tuo mestiere; il tuo dono è rendere bello l'ordinario attraverso un'attenzione amorevole.",
      es: "Encuentras belleza en el trabajo diario y el servicio. El amor se expresa a través de actos de cuidado; buscas armonía en las rutinas y el oficio. Puedes enamorarte en el trabajo o verter devoción en tu oficio; tu don es hacer bello lo ordinario a través de la atención amorosa.",
    },
    7: {
      en: "Venus is at home here. Partnership is central to your life; you seek harmony, fairness, and deep connection in relationships. You may compromise too much to keep the peace; true love blooms when you bring your whole, authentic self to the union.",
      it: "Venere è a casa qui. La relazione è centrale nella tua vita; cerchi armonia, equità e connessione profonda nei legami. Puoi comprometterti troppo per mantenere la pace; il vero amore sboccia quando porti tutto il tuo sé autentico nell'unione.",
      es: "Venus está en casa aquí. La pareja es central en tu vida; buscas armonía, equidad y conexión profunda en las relaciones. Puedes comprometerte demasiado para mantener la paz; el verdadero amor florece cuando llevas todo tu ser auténtico a la unión.",
    },
    8: {
      en: "Love runs deep and transformative. You are drawn to intense, intimate bonds; shared resources and vulnerability are your path. You may experience love as a crucible that strips away pretence; through surrender and trust, you find your most profound connections.",
      it: "L'amore è profondo e trasformativo. Sei attratto da legami intensi e intimi; risorse condivise e vulnerabilità sono la tua via. Puoi sperimentare l'amore come un crogiolo che spoglia le apparenze; attraverso resa e fiducia, trovi le tue connessioni più profonde.",
      es: "El amor es profundo y transformador. Te atraen los vínculos intensos e íntimos; los recursos compartidos y la vulnerabilidad son tu camino. Puedes experimentar el amor como un crisol que despoja las apariencias; a través de la entrega y la confianza, encuentras tus conexiones más profundas.",
    },
    9: {
      en: "You find beauty in meaning, travel, and diverse cultures. Love expands your horizons; you seek a partner who shares your quest. You may fall in love with people from far away or different backgrounds; your heart opens widest when love and wisdom travel together.",
      it: "Trovi bellezza nel significato, nei viaggi e in culture diverse. L'amore amplia i tuoi orizzonti; cerchi un partner che condivida la tua ricerca. Puoi innamorarti di persone da lontano o di background diversi; il tuo cuore si apre maggiormente quando amore e saggezza viaggiano insieme.",
      es: "Encuentras belleza en el significado, los viajes y las diversas culturas. El amor expande tus horizontes; buscas una pareja que comparta tu búsqueda. Puedes enamorarte de personas de lejos o de diferentes orígenes; tu corazón se abre más cuando el amor y la sabiduría viajan juntos.",
    },
    10: {
      en: "You are admired for your grace and aesthetic sense. Love and beauty may shape your public role and reputation. You may seek social standing through charm or marriage; true admiration comes when your public life radiates authentic warmth and integrity.",
      it: "Sei ammirato per la tua grazia e il tuo senso estetico. Amore e bellezza possono modellare il tuo ruolo pubblico e la tua reputazione. Puoi cercare posizione sociale attraverso il fascino o il matrimonio; la vera ammirazione arriva quando la tua vita pubblica irradia calore autentico e integrità.",
      es: "Eres admirado por tu gracia y tu sentido estético. El amor y la belleza pueden dar forma a tu rol público y tu reputación. Puedes buscar estatus social a través del encanto o el matrimonio; la verdadera admiración llega cuando tu vida pública irradia calidez auténtica e integridad.",
    },
    11: {
      en: "You find love through friendship and shared ideals. Social harmony and community bonds are where your heart belongs. You may fall in love within groups or with friends who share your dreams; your gift is weaving love into the fabric of community.",
      it: "Trovi amore attraverso l'amicizia e gli ideali condivisi. L'armonia sociale e i legami comunitari sono dove appartiene il tuo cuore. Puoi innamorarti nei gruppi o con amici che condividono i tuoi sogni; il tuo dono è tessere l'amore nel tessuto della comunità.",
      es: "Encuentras amor a través de la amistad y los ideales compartidos. La armonía social y los lazos comunitarios son donde pertenece tu corazón. Puedes enamorarte dentro de grupos o con amigos que comparten tus sueños; tu don es tejer el amor en la trama de la comunidad.",
    },
    12: {
      en: "Your love is quiet, spiritual, and unconditional. You find beauty in solitude, compassion, and hidden acts of kindness. You may love from afar or sacrifice for others in secret; your gift is a love that asks nothing in return and touches the divine.",
      it: "Il tuo amore è quieto, spirituale e incondizionato. Trovi bellezza nella solitudine, nella compassione e in atti nascosti di gentilezza. Puoi amare da lontano o sacrificarti per gli altri in segreto; il tuo dono è un amore che non chiede nulla in cambio e tocca il divino.",
      es: "Tu amor es callado, espiritual e incondicional. Encuentras belleza en la soledad, la compasión y los actos ocultos de bondad. Puedes amar de lejos o sacrificarte por otros en secreto; tu don es un amor que no pide nada a cambio y toca lo divino.",
    },
  },
  Mars: {
    1: {
      en: "You act with directness, courage, and energy. Your presence is bold; you are here to initiate, lead, and make things happen. You may be impulsive or quick to anger; channelling your fire into purposeful action makes you a powerful pioneer.",
      it: "Agisci con direttezza, coraggio ed energia. La tua presenza è audace; sei qui per iniziare, guidare e far accadere le cose. Puoi essere impulsivo o pronto alla rabbia; incanalare il tuo fuoco in un'azione mirata ti rende un pioniere potente.",
      es: "Actúas con franqueza, coraje y energía. Tu presencia es audaz; estás aquí para iniciar, liderar y hacer que las cosas sucedan. Puedes ser impulsivo o propenso a la ira; canalizar tu fuego en una acción con propósito te hace un poderoso pionero.",
    },
    2: {
      en: "You pursue resources and security with drive. You earn through effort and determination; you fight for what you value. You may be possessive or competitive about money; true strength comes when you fight for values, not just for possessions.",
      it: "Inseguisci risorse e sicurezza con determinazione. Guadagni attraverso sforzo e tenacia; lotti per ciò che valori. Puoi essere possessivo o competitivo sul denaro; la vera forza arriva quando lotti per i valori, non solo per i possessi.",
      es: "Persigues recursos y seguridad con impulso. Ganas a través del esfuerzo y la determinación; luchas por lo que valoras. Puedes ser posesivo o competitivo con el dinero; la verdadera fuerza llega cuando luchas por valores, no solo por posesiones.",
    },
    3: {
      en: "You act and communicate with energy and directness. You defend your ideas and can be a forceful voice in your circle. You may argue passionately or speak before thinking; your gift is the courage to say what others are afraid to voice.",
      it: "Agisci e comunichi con energia e direttezza. Difendi le tue idee e puoi essere una voce decisa nel tuo cerchio. Puoi discutere con passione o parlare prima di pensare; il tuo dono è il coraggio di dire ciò che altri temono di esprimere.",
      es: "Actúas y comunicas con energía y franqueza. Defiendes tus ideas y puedes ser una voz contundente en tu círculo. Puedes discutir con pasión o hablar antes de pensar; tu don es el coraje de decir lo que otros temen expresar.",
    },
    4: {
      en: "Your energy is directed toward home and family. You protect your base fiercely; you may channel drive into domestic projects. You may have had conflict in your early home or carry ancestral anger; transforming that fire into protective love heals your roots.",
      it: "La tua energia è rivolta verso casa e famiglia. Proteggi la tua base con ferocia; puoi incanalare l'impulso in progetti domestici. Puoi aver avuto conflitti nella casa d'origine o portare rabbia ancestrale; trasformare quel fuoco in amore protettivo guarisce le tue radici.",
      es: "Tu energía se dirige hacia el hogar y la familia. Proteges tu base con fiereza; puedes canalizar el impulso en proyectos domésticos. Puedes haber tenido conflictos en tu hogar temprano o llevar ira ancestral; transformar ese fuego en amor protector sana tus raíces.",
    },
    5: {
      en: "You pursue creativity, romance, and play with passion. You are a bold creator and an ardent lover; joy is your fuel. You may be prone to dramatic passions or creative risk-taking; your gift is the courage to throw yourself wholeheartedly into what you love.",
      it: "Inseguisci creatività, romanticità e gioco con passione. Sei un creatore audace e un amante ardente; la gioia è il tuo carburante. Puoi essere incline a passioni drammatiche o a rischi creativi; il tuo dono è il coraggio di lanciarti con tutto il cuore in ciò che ami.",
      es: "Persigues la creatividad, el romance y el juego con pasión. Eres un creador audaz y un amante ardiente; la alegría es tu combustible. Puedes ser propenso a pasiones dramáticas o a riesgos creativos; tu don es el coraje de lanzarte de lleno en lo que amas.",
    },
    6: {
      en: "You pour energy into work, craft, and service. You are a dedicated worker; you take action to improve and to help. You may push yourself to exhaustion or fight at work; learning to pace your effort makes your labour sustainable and deeply rewarding.",
      it: "Immetti energia in lavoro, mestiere e servizio. Sei un lavoratore dedicato; agisci per migliorare e per aiutare. Puoi spingerti allo sfinimento o lottare sul lavoro; imparare a dosare lo sforzo rende il tuo lavoro sostenibile e profondamente gratificante.",
      es: "Viertes energía en el trabajo, el oficio y el servicio. Eres un trabajador dedicado; actúas para mejorar y para ayudar. Puedes llevarte al agotamiento o luchar en el trabajo; aprender a dosar tu esfuerzo hace tu labor sostenible y profundamente gratificante.",
    },
    7: {
      en: "You pursue partnership with intensity. You attract dynamic relationships; friction and passion are both part of your bonds. You may attract combative partners or project your own assertiveness onto others; growth comes through fighting for the relationship, not against it.",
      it: "Inseguisci la relazione con intensità. Attiri legami dinamici; attrito e passione sono entrambi parte dei tuoi vincoli. Puoi attrarre partner combattivi o proiettare la tua assertività sugli altri; la crescita arriva lottando per la relazione, non contro di essa.",
      es: "Persigues la pareja con intensidad. Atraes relaciones dinámicas; la fricción y la pasión son ambas parte de tus vínculos. Puedes atraer parejas combativas o proyectar tu propia asertividad en otros; el crecimiento llega luchando por la relación, no contra ella.",
    },
    8: {
      en: "You are drawn to intensity, transformation, and deep passions. You act through crisis and change; you fight for what is hidden. You may experience power struggles or profound rebirths; your gift is the courage to face darkness and emerge stronger from every trial.",
      it: "Sei attratto da intensità, trasformazione e passioni profonde. Agisci attraverso crisi e cambiamento; lotti per ciò che è nascosto. Puoi sperimentare lotte di potere o rinascite profonde; il tuo dono è il coraggio di affrontare l'oscurità ed emergere più forte da ogni prova.",
      es: "Te atrae la intensidad, la transformación y las pasiones profundas. Actúas a través de la crisis y el cambio; luchas por lo oculto. Puedes experimentar luchas de poder o renacimientos profundos; tu don es el coraje de enfrentar la oscuridad y emerger más fuerte de cada prueba.",
    },
    9: {
      en: "You pursue meaning, truth, and adventure with passion. You are a crusader for your beliefs; exploration is your fire. You may be zealous or restless for new horizons; your gift is the courage to seek truth wherever it leads, even into the unknown.",
      it: "Inseguisci significato, verità e avventura con passione. Sei un crociato delle tue convinzioni; l'esplorazione è il tuo fuoco. Puoi essere zelante o inquieto per nuovi orizzonti; il tuo dono è il coraggio di cercare la verità ovunque conduca, anche nell'ignoto.",
      es: "Persigues el significado, la verdad y la aventura con pasión. Eres un cruzado de tus creencias; la exploración es tu fuego. Puedes ser celoso o inquieto por nuevos horizontes; tu don es el coraje de buscar la verdad a dondequiera que conduzca, incluso a lo desconocido.",
    },
    10: {
      en: "You are driven to achieve and be recognised. Ambition is central; you take bold action to build your place in the world. You may be a workaholic or a natural leader; your deepest fulfilment comes when your ambition serves a purpose you truly believe in.",
      it: "Sei spinto a realizzare e a essere riconosciuto. L'ambizione è centrale; agisci con audacia per costruire il tuo posto nel mondo. Puoi essere un workaholic o un leader naturale; il tuo appagamento più profondo arriva quando l'ambizione serve uno scopo in cui credi davvero.",
      es: "Te impulsa a lograr y ser reconocido. La ambición es central; tomas acciones audaces para construir tu lugar en el mundo. Puedes ser un adicto al trabajo o un líder natural; tu realización más profunda llega cuando tu ambición sirve un propósito en el que verdaderamente crees.",
    },
    11: {
      en: "You act for causes, communities, and shared ideals. You fight for the group; you are a passionate advocate for collective change. You may be rebellious or impatient with the status quo; your gift is the fire that ignites movements and rallies others to action.",
      it: "Agisci per cause, comunità e ideali condivisi. Lotti per il gruppo; sei un sostenitore appassionato del cambiamento collettivo. Puoi essere ribelle o impaziente con lo status quo; il tuo dono è il fuoco che accende i movimenti e raduna gli altri all'azione.",
      es: "Actúas por causas, comunidades e ideales compartidos. Luchas por el grupo; eres un defensor apasionado del cambio colectivo. Puedes ser rebelde o impaciente con el status quo; tu don es el fuego que enciende los movimientos y convoca a otros a la acción.",
    },
    12: {
      en: "Your energy works behind the scenes or in hidden ways. You act from the depths; spiritual or private battles shape your path. You may suppress anger or fight invisible enemies; your gift is the quiet strength that endures and transforms in secret.",
      it: "La tua energia agisce dietro le quinte o in modi nascosti. Agisci dalle profondità; battaglie spirituali o private modellano il tuo cammino. Puoi reprimere la rabbia o combattere nemici invisibili; il tuo dono è la forza silenziosa che resiste e si trasforma in segreto.",
      es: "Tu energía actúa tras bambalinas o de formas ocultas. Actúas desde las profundidades; batallas espirituales o privadas dan forma a tu camino. Puedes reprimir la ira o luchar contra enemigos invisibles; tu don es la fuerza silenciosa que resiste y se transforma en secreto.",
    },
  },
  Jupiter: {
    1: {
      en: "You carry an expansive, optimistic presence. Growth, generosity, and a sense of possibility define how you meet the world. You may be larger than life or prone to excess; your gift is the ability to inspire faith and confidence in others wherever you go.",
      it: "Porti una presenza espansiva e ottimista. Crescita, generosità e un senso di possibilità definiscono come incontri il mondo. Puoi essere più grande della vita o incline all'eccesso; il tuo dono è la capacità di ispirare fede e fiducia negli altri ovunque tu vada.",
      es: "Llevas una presencia expansiva y optimista. Crecimiento, generosidad y un sentido de posibilidad definen cómo enfrentas el mundo. Puedes ser más grande que la vida o propenso al exceso; tu don es la capacidad de inspirar fe y confianza en otros a dondequiera que vayas.",
    },
    2: {
      en: "Abundance flows through what you own and earn. You attract resources through generosity and a positive relationship with value. You may be philanthropic or prone to overspending; true wealth comes when you trust the flow of giving and receiving without clinging.",
      it: "L'abbondanza fluisce attraverso ciò che possiedi e guadagni. Attiri risorse attraverso generosità e una relazione positiva con il valore. Puoi essere filantropo o incline a spendere troppo; la vera ricchezza arriva quando ti fidi del flusso di dare e ricevere senza aggrapparti.",
      es: "La abundancia fluye a través de lo que posees y ganas. Atraes recursos a través de la generosidad y una relación positiva con el valor. Puedes ser filántropo o propenso a gastar de más; la verdadera riqueza llega cuando confías en el flujo de dar y recibir sin aferrarte.",
    },
    3: {
      en: "You grow through learning, teaching, and sharing ideas. Your mind is expansive; you find meaning in communication and connection. You may be a storyteller or a lifelong student of everything; your gift is the ability to open minds and broaden perspectives.",
      it: "Cresci attraverso apprendimento, insegnamento e condivisione di idee. La tua mente è espansiva; trovi significato nella comunicazione e nella connessione. Puoi essere un narratore o uno studente perpetuo di tutto; il tuo dono è la capacità di aprire le menti e ampliare le prospettive.",
      es: "Creces a través del aprendizaje, la enseñanza y compartir ideas. Tu mente es expansiva; encuentras significado en la comunicación y la conexión. Puedes ser un narrador o un estudiante perpetuo de todo; tu don es la capacidad de abrir mentes y ampliar perspectivas.",
    },
    4: {
      en: "Your home and family are a source of growth and abundance. A generous foundation supports your life's expansion. You may have been blessed with a warm, supportive upbringing or create one yourself; your gift is making your home a gathering place of warmth and plenty.",
      it: "Casa e famiglia sono fonte di crescita e abbondanza. Una base generosa sostiene l'espansione della tua vita. Puoi essere stato benedetto da un'educazione calda e supportiva o crearne una tu stesso; il tuo dono è rendere la tua casa un luogo di raccolta di calore e abbondanza.",
      es: "El hogar y la familia son fuente de crecimiento y abundancia. Una base generosa sostiene la expansión de tu vida. Puedes haber sido bendecido con una crianza cálida y protectora o crear una tú mismo; tu don es hacer de tu hogar un lugar de reunión de calidez y abundancia.",
    },
    5: {
      en: "Joy, creativity, and play are avenues of growth. You find abundance through pleasure, romance, and self-expression. You may be a generous lover or a joyful creator; your gift is the ability to celebrate life and inspire others to do the same.",
      it: "Gioia, creatività e gioco sono vie di crescita. Trovi abbondanza attraverso piacere, romanticità ed espressione di te. Puoi essere un amante generoso o un creatore gioioso; il tuo dono è la capacità di celebrare la vita e ispirare gli altri a fare lo stesso.",
      es: "La alegría, la creatividad y el juego son vías de crecimiento. Encuentras abundancia a través del placer, el romance y la autoexpresión. Puedes ser un amante generoso o un creador alegre; tu don es la capacidad de celebrar la vida e inspirar a otros a hacer lo mismo.",
    },
    6: {
      en: "You grow through meaningful work and service. Your daily craft expands; you find purpose in helping and improving. You may take on too much or neglect your own health for the sake of duty; balance brings sustainable growth and genuine wellbeing.",
      it: "Cresci attraverso un lavoro significativo e il servizio. Il tuo mestiere quotidiano si espande; trovi scopo nell'aiutare e nel migliorare. Puoi assumere troppo o trascurare la tua salute per dovere; l'equilibrio porta una crescita sostenibile e un benessere genuino.",
      es: "Creces a través del trabajo significativo y el servicio. Tu oficio cotidiano se expande; encuentras propósito en ayudar y mejorar. Puedes asumir demasiado o descuidar tu propia salud por deber; el equilibrio trae un crecimiento sostenible y un bienestar genuino.",
    },
    7: {
      en: "Partnership brings growth and opportunity. You attract generous, expansive relationships that broaden your life. You may benefit through marriage or partnerships that open doors; your gift is bringing optimism and good fortune to those you join with.",
      it: "La relazione porta crescita e opportunità. Attiri legami generosi ed espansivi che allargano la tua vita. Puoi beneficiare attraverso matrimoni o partnership che aprono porte; il tuo dono è portare ottimismo e buona fortuna a chi ti unisci.",
      es: "La pareja trae crecimiento y oportunidad. Atraes relaciones generosas y expansivas que amplían tu vida. Puedes beneficiarte a través de matrimonios o sociedades que abren puertas; tu don es llevar optimismo y buena fortuna a quienes te unes.",
    },
    8: {
      en: "Transformation and shared resources are avenues of growth. You find abundance through depth, trust, and renewal. You may benefit from inheritances, joint ventures, or profound personal transformations; your gift is the faith to trust the dark and emerge into light.",
      it: "Trasformazione e risorse condivise sono vie di crescita. Trovi abbondanza attraverso profondità, fiducia e rinnovamento. Puoi beneficiare di eredità, joint venture o trasformazioni personali profonde; il tuo dono è la fede di fidarsi del buio ed emergere nella luce.",
      es: "La transformación y los recursos compartidos son vías de crecimiento. Encuentras abundancia a través de la profundidad, la confianza y la renovación. Puedes beneficiarte de herencias, empresas conjuntas o transformaciones personales profundas; tu don es la fe de confiar en la oscuridad y emerger a la luz.",
    },
    9: {
      en: "Jupiter is at home here. You are a natural philosopher and explorer. Meaning, travel, and higher learning are your great expansion. You may be a teacher, a traveller, or a seeker of truth; your gift is the ability to see the grand design and share its wisdom.",
      it: "Giove è a casa qui. Sei un filosofo naturale ed esploratore. Significato, viaggi e apprendimento superiore sono la tua grande espansione. Puoi essere un insegnante, un viaggiatore o un cercatore di verità; il tuo dono è la capacità di vedere il grande disegno e condividerne la saggezza.",
      es: "Júpiter está en casa aquí. Eres un filósofo y explorador natural. El significado, los viajes y el aprendizaje superior son tu gran expansión. Puedes ser un maestro, un viajero o un buscador de verdad; tu don es la capacidad de ver el gran diseño y compartir su sabiduría.",
    },
    10: {
      en: "You are meant for a big, visible role. Your career and public life expand; you are recognised for your wisdom and generosity. You may rise to prominence or become an authority figure; your gift is the ability to lead with vision and uplift those around you.",
      it: "Sei destinato a un ruolo grande e visibile. La tua carriera e la tua vita pubblica si espandono; sei riconosciuto per la tua saggezza e generosità. Puoi salire alla ribalta o diventare una figura autorevole; il tuo dono è la capacità di guidare con visione e sollevare chi ti circonda.",
      es: "Estás destinado a un rol grande y visible. Tu carrera y tu vida pública se expanden; eres reconocido por tu sabiduría y generosidad. Puedes ascender a la prominencia o convertirse en una figura de autoridad; tu don es la capacidad de liderar con visión y elevar a quienes te rodean.",
    },
    11: {
      en: "You grow through community, friendship, and shared dreams. Your circle expands; collective visions bring you opportunity. You may be a connector who brings people together around shared hopes; your gift is the optimism that makes the impossible seem within reach.",
      it: "Cresci attraverso comunità, amicizia e sogni condivisi. Il tuo cerchio si allarga; visioni collettive ti portano opportunità. Puoi essere un connettore che riunisce le persone attorno a speranze condivise; il tuo dono è l'ottimismo che fa sembrare l'impossibile a portata di mano.",
      es: "Creces a través de la comunidad, la amistad y los sueños compartidos. Tu círculo se expande; las visiones colectivas te traen oportunidad. Puedes ser un conector que reúne a las personas en torno a esperanzas compartidas; tu don es el optimismo que hace que lo imposible parezca al alcance.",
    },
    12: {
      en: "Your growth is spiritual and inward. Solitude, compassion, and faith are where you find your greatest expansion. You may be a mystic or a quiet philanthropist; your gift is the ability to touch the divine and bring its compassion back to the world.",
      it: "La tua crescita è spirituale e interiore. Solitudine, compassione e fede sono dove trovi la tua più grande espansione. Puoi essere un mistico o un filantropo silenzioso; il tuo dono è la capacità di toccare il divino e riportarne la compassione nel mondo.",
      es: "Tu crecimiento es espiritual e interior. La soledad, la compasión y la fe son donde encuentras tu mayor expansión. Puedes ser un místico o un filántropo silencioso; tu don es la capacidad de tocar lo divino y traer su compasión de vuelta al mundo.",
    },
  },
  Saturn: {
    1: {
      en: "You carry yourself with discipline, seriousness, and quiet authority. You are here to build a solid, responsible sense of self. You may have faced early hardships that shaped your character; your gift is the resilience and integrity that come from earning your selfhood.",
      it: "Ti porti con disciplina, serietà e quieta autorità. Sei qui per costruire un senso di te solido e responsabile. Puoi aver affrontato difficoltà precoci che hanno modellato il tuo carattere; il tuo dono è la resilienza e l'integrità che derivano dal guadagnare la tua identità.",
      es: "Te llevas con disciplina, seriedad y quieta autoridad. Estás aquí para construir un sentido de ti sólido y responsable. Puedes haber enfrentado dificultades tempranas que dieron forma a tu carácter; tu don es la resiliencia y la integridad que provienen de ganarte tu propia identidad.",
    },
    2: {
      en: "You build resources through patience and discipline. You learn the value of what you own; security comes through steady effort. You may experience financial lessons or delays; your gift is the wisdom to build lasting wealth on a foundation of prudence.",
      it: "Costruisci risorse attraverso pazienza e disciplina. Impari il valore di ciò che possiedi; la sicurezza arriva con uno sforzo costante. Puoi sperimentare lezioni finanziarie o ritardi; il tuo dono è la saggezza di costruire una ricchezza duratura su fondamenta di prudenza.",
      es: "Construyes recursos a través de la paciencia y la disciplina. Aprendes el valor de lo que posees; la seguridad llega con el esfuerzo constante. Puedes experimentar lecciones financieras o retrasos; tu don es la sabiduría de construir una riqueza duradera sobre cimientos de prudencia.",
    },
    3: {
      en: "You communicate with care and structure. You learn through discipline; your words carry weight and responsibility. You may have struggled with self-expression or shyness early in life; your gift is the ability to speak with authority and say exactly what you mean.",
      it: "Comunichi con cura e struttura. Impari attraverso la disciplina; le tue parole portano peso e responsabilità. Puoi aver lottato con l'espressione di te o con la timidezza all'inizio della vita; il tuo dono è la capacità di parlare con autorità e dire esattamente ciò che intendi.",
      es: "Comunicas con cuidado y estructura. Aprendes a través de la disciplina; tus palabras llevan peso y responsabilidad. Puedes haber luchado con la autoexpresión o la timidez al principio de la vida; tu don es la capacidad de hablar con autoridad y decir exactamente lo que quieres decir.",
    },
    4: {
      en: "Your foundation is built through duty and endurance. Family responsibilities shape you; you build a lasting base through effort. You may carry family karma or have had a heavy home life; your gift is the ability to create the stable, loving home you may not have had.",
      it: "La tua base è costruita attraverso dovere e resistenza. Le responsabilità familiari ti modellano; costruisci una base duratura con lo sforzo. Puoi portare karma familiare o aver avuto una vita domestica pesante; il tuo dono è la capacità di creare la casa stabile e amorevole che potresti non aver avuto.",
      es: "Tu cimiento se construye a través del deber y la resistencia. Las responsabilidades familiares te dan forma; construyes una base duradera con esfuerzo. Puedes llevar karma familiar o haber tenido una vida hogareña pesada; tu don es la capacidad de crear el hogar estable y amoroso que quizás no tuviste.",
    },
    5: {
      en: "You approach creativity and joy with discipline. You learn to earn your pleasure; structure and commitment unlock your expression. You may feel blocked creatively or take art very seriously; your gift is the ability to create work of lasting depth and substance.",
      it: "Affronti creatività e gioia con disciplina. Impari a guadagnarti il piacere; struttura e impegno sbloccano la tua espressione. Puoi sentirti bloccato creativamente o prendere l'arte molto sul serio; il tuo dono è la capacità di creare un'opera di profondità e sostanza durature.",
      es: "Abordas la creatividad y la alegría con disciplina. Aprendes a ganarte tu placer; la estructura y el compromiso desbloquean tu expresión. Puedes sentirte bloqueado creativamente o tomar el arte muy en serio; tu don es la capacidad de crear una obra de profundidad y sustancia duraderas.",
    },
    6: {
      en: "You are dedicated to work, service, and craft. Discipline in daily life is your path; you build mastery through consistent effort. You may be a perfectionist or struggle with health; your gift is the ability to create order and excellence through patient, devoted work.",
      it: "Sei dedito al lavoro, al servizio e al mestiere. La disciplina nella vita quotidiana è la tua via; costruisci maestria con uno sforzo costante. Puoi essere un perfezionista o lottare con la salute; il tuo dono è la capacità di creare ordine ed eccellenza attraverso un lavoro paziente e devoto.",
      es: "Eres dedicado al trabajo, el servicio y el oficio. La disciplina en la vida diaria es tu camino; construyes maestría con esfuerzo constante. Puedes ser un perfeccionista o luchar con la salud; tu don es la capacidad de crear orden y excelencia a través de un trabajo paciente y devoto.",
    },
    7: {
      en: "You take partnership seriously. Commitment, responsibility, and endurance are central to your relationships; you build bonds to last. You may marry later in life or face lessons through relationships; your gift is the ability to create enduring, faithful love.",
      it: "Prendi la relazione sul serio. Impegno, responsabilità e resistenza sono centrali nei tuoi legami; costruisci vincoli destinati a durare. Puoi sposarti più tardi nella vita o affrontare lezioni attraverso le relazioni; il tuo dono è la capacità di creare un amore duraturo e fedele.",
      es: "Tomas la pareja en serio. El compromiso, la responsabilidad y la resistencia son centrales en tus relaciones; construyes vínculos para perdurar. Puedes casarte más tarde en la vida o enfrentar lecciones a través de las relaciones; tu don es la capacidad de crear un amor duradero y fiel.",
    },
    8: {
      en: "You learn through deep transformation and shared vulnerability. Saturn here asks for patience with intimacy and change. You may face fears around loss, death, or shared resources; your gift is the courage to face the deepest fears and build unshakable trust.",
      it: "Impari attraverso trasformazione profonda e vulnerabilità condivisa. Saturno qui chiede pazienza con l'intimità e il cambiamento. Puoi affrontare paure attorno alla perdita, alla morte o alle risorse condivise; il tuo dono è il coraggio di affrontare le paure più profonde e costruire una fiducia incrollabile.",
      es: "Aprendes a través de la transformación profunda y la vulnerabilidad compartida. Saturno aquí pide paciencia con la intimidad y el cambio. Puedes enfrentar miedos en torno a la pérdida, la muerte o los recursos compartidos; tu don es el coraje de enfrentar los miedos más profundos y construir una confianza inquebrantable.",
    },
    9: {
      en: "You build meaning through disciplined study and lived philosophy. Your beliefs are tested and earned; wisdom comes through time. You may be a serious student of life or hold conservative beliefs; your gift is the ability to embody and teach wisdom born of experience.",
      it: "Costruisci significato attraverso studio disciplinato e filosofia vissuta. Le tue convinzioni sono messe alla prova e guadagnate; la saggezza arriva col tempo. Puoi essere uno studente serio della vita o avere convinzioni conservatrici; il tuo dono è la capacità di incarnare e insegnare una saggezza nata dall'esperienza.",
      es: "Construyes significado a través del estudio disciplinado y la filosofía vivida. Tus creencias son probadas y ganadas; la sabiduría llega con el tiempo. Puedes ser un estudiante serio de la vida o tener creencias conservadoras; tu don es la capacidad de encarnar y enseñar una sabiduría nacida de la experiencia.",
    },
    10: {
      en: "Saturn is at home here. You are here to build a lasting legacy. Discipline, responsibility, and ambition shape your public role. You may face delays or obstacles before achieving success; your gift is the ability to build something that stands the test of time.",
      it: "Saturno è a casa qui. Sei qui per costruire un'eredità duratura. Disciplina, responsabilità e ambizione modellano il tuo ruolo pubblico. Puoi affrontare ritardi o ostacoli prima di raggiungere il successo; il tuo dono è la capacità di costruire qualcosa che resista alla prova del tempo.",
      es: "Saturno está en casa aquí. Estás aquí para construir un legado duradero. Disciplina, responsabilidad y ambición dan forma a tu rol público. Puedes enfrentar retrasos u obstáculos antes de alcanzar el éxito; tu don es la capacidad de construir algo que resista la prueba del tiempo.",
    },
    11: {
      en: "You build community and friendships through commitment and patience. You take your ideals seriously; you work for lasting change. You may have few but deeply loyal friends or feel like an outsider; your gift is the ability to build structures that serve collective futures.",
      it: "Costruisci comunità e amicizie attraverso impegno e pazienza. Prendi sul serio i tuoi ideali; lavori per un cambiamento duraturo. Puoi avere pochi amici ma profondamente fedeli o sentirti un estraneo; il tuo dono è la capacità di costruire strutture che servano futuri collettivi.",
      es: "Construyes comunidad y amistades a través del compromiso y la paciencia. Tomas en serio tus ideales; trabajas por un cambio duradero. Puedes tener pocos amigos pero profundamente leales o sentirte un forastero; tu don es la capacidad de construir estructuras que sirvan a futuros colectivos.",
    },
    12: {
      en: "Your discipline turns inward. You face private fears and build spiritual strength through solitude, reflection, and endurance. You may carry hidden burdens or karmic patterns; your gift is the ability to transform suffering into wisdom through patient inner work.",
      it: "La tua disciplina si rivolge verso l'interno. Affronti paure private e costruisci forza spirituale attraverso solitudine, riflessione e resistenza. Puoi portare fardelli nascosti o modelli karmici; il tuo dono è la capacità di trasformare la sofferenza in saggezza attraverso un lavoro interiore paziente.",
      es: "Tu disciplina se vuelve hacia adentro. Enfrentas miedos privados y construyes fuerza espiritual a través de la soledad, la reflexión y la resistencia. Puedes llevar cargas ocultas o patrones kármicos; tu don es la capacidad de transformar el sufrimiento en sabiduría a través de un trabajo interior paciente.",
    },
  },
  Uranus: {
    1: {
      en: "You present as original, independent, and unconventional. You are here to break moulds and express a unique, authentic self. You may be a rebel or a trendsetter; your gift is the ability to awaken others to their own uniqueness and freedom.",
      it: "Ti presenti come originale, indipendente e anticonvenzionale. Sei qui per rompere gli schemi ed esprimere un sé unico e autentico. Puoi essere un ribelle o un pioniere di tendenze; il tuo dono è la capacità di risvegliare gli altri alla loro unicità e libertà.",
      es: "Te presentas como original, independiente y poco convencional. Estás aquí para romper moldes y expresar un ser único y auténtico. Puedes ser un rebelde o un pionero de tendencias; tu don es la capacidad de despertar a otros a su propia singularidad y libertad.",
    },
    2: {
      en: "Your relationship to value and resources is innovative and unpredictable. You may earn in unusual ways; freedom matters more than security. You may experience sudden gains and losses; your gift is the ability to liberate yourself and others from material attachment.",
      it: "La tua relazione con valore e risorse è innovativa e imprevedibile. Puoi guadagnare in modi insoliti; la libertà conta più della sicurezza. Puoi sperimentare guadagni e perdite improvvise; il tuo dono è la capacità di liberare te stesso e gli altri dall'attaccamento materiale.",
      es: "Tu relación con el valor y los recursos es innovadora e impredecible. Puedes ganar de formas inusuales; la libertad importa más que la seguridad. Puedes experimentar ganancias y pérdidas repentinas; tu don es la capacidad de liberarte a ti y a otros del apego material.",
    },
    3: {
      en: "You think in original, sudden flashes. Your communication is inventive; you disrupt old ideas and bring fresh perspectives. You may be a brilliant but erratic thinker; your gift is the ability to spark insight and awaken minds to new possibilities.",
      it: "Pensi in lampi originali e improvvisi. La tua comunicazione è inventiva; rompi vecchie idee e porti prospettive fresche. Puoi essere un pensatore brillante ma irregolare; il tuo dono è la capacità di accendere intuizioni e risvegliare le menti a nuove possibilità.",
      es: "Piensas en destellos originales y repentinos. Tu comunicación es inventiva; rompes viejas ideas y aportas perspectivas frescas. Puedes ser un pensador brillante pero errático; tu don es la capacidad de despertar la perspicacia y abrir mentes a nuevas posibilidades.",
    },
    4: {
      en: "Your home and family life is unconventional or changeable. You seek freedom at your roots; you may break from family patterns. You may have moved often or felt like the odd one out in your family; your gift is the ability to redefine what home and belonging mean.",
      it: "La tua vita domestica e familiare è anticonvenzionale o mutevole. Cerchi libertà alle tue radici; puoi staccarti dai modelli familiari. Puoi esserti trasferito spesso o esserti sentito l'eccezione nella tua famiglia; il tuo dono è la capacità di ridefinire ciò che casa e appartenenza significano.",
      es: "Tu vida hogareña y familiar es poco convencional o cambiante. Buscas libertad en tus raíces; puedes romper con los patrones familiares. Puedes haberte mudado a menudo o haberte sentido como el raro en tu familia; tu don es la capacidad de redefinir lo que hogar y pertenencia significan.",
    },
    5: {
      en: "You express creativity in original, surprising ways. Your play and romance are unconventional; you follow your own muse. You may be an avant-garde artist or an unpredictable lover; your gift is the ability to awaken others to the joy of authentic self-expression.",
      it: "Esprimi creatività in modi originali e sorprendenti. Il tuo gioco e il tuo romanticità sono anticonvenzionali; segui la tua musa. Puoi essere un artista d'avanguardia o un amante imprevedibile; il tuo dono è la capacità di risvegliare gli altri alla gioia dell'espressione autentica di sé.",
      es: "Expresas la creatividad de formas originales y sorprendentes. Tu juego y tu romance son poco convencionales; sigues tu propia musa. Puedes ser un artista de vanguardia o un amante impredecible; tu don es la capacidad de despertar a otros a la alegría de la autoexpresión auténtica.",
    },
    6: {
      en: "You bring innovation to work and daily routines. You need freedom and variety in your craft; you disrupt old habits for better ones. You may change jobs often or pioneer new methods; your gift is the ability to liberate work from stagnation and routine.",
      it: "Porti innovazione nel lavoro e nelle routine quotidiane. Hai bisogno di libertà e varietà nel tuo mestiere; sostituisci vecchie abitudini con altre migliori. Puoi cambiare lavoro spesso o pionierare nuovi metodi; il tuo dono è la capacità di liberare il lavoro dalla stagnazione e dalla routine.",
      es: "Aportas innovación al trabajo y las rutinas diarias. Necesitas libertad y variedad en tu oficio; rompes viejos hábitos por otros mejores. Puedes cambiar de trabajo a menudo o ser pionero de nuevos métodos; tu don es la capacidad de liberar el trabajo del estancamiento y la rutina.",
    },
    7: {
      en: "You seek unconventional partnerships. You need freedom within relationship; you attract unique, independent people. You may experience sudden attractions or breakups; your gift is the ability to redefine relationship and love on your own authentic terms.",
      it: "Cerchi relazioni anticonvenzionali. Hai bisogno di libertà dentro il legame; attrai persone uniche e indipendenti. Puoi sperimentare attrazioni o rotture improvvise; il tuo dono è la capacità di ridefinire la relazione e l'amore nei tuoi termini autentici.",
      es: "Buscas parejas poco convencionales. Necesitas libertad dentro de la relación; atraes a personas únicas e independientes. Puedes experimentar atracciones o rupturas repentinas; tu don es la capacidad de redefinir la relación y el amor en tus propios términos auténticos.",
    },
    8: {
      en: "You transform through sudden change and deep insight. Your relationship to intimacy and shared resources is unconventional. You may experience sudden losses or profound awakenings; your gift is the ability to embrace change as a path to liberation.",
      it: "Ti trasformi attraverso cambiamenti improvvisi e intuizioni profonde. La tua relazione con l'intimità e le risorse condivise è anticonvenzionale. Puoi sperimentare perdite improvvise o risvegli profondi; il tuo dono è la capacità di abbracciare il cambiamento come via alla liberazione.",
      es: "Te transformas a través del cambio repentino y la intuición profunda. Tu relación con la intimidad y los recursos compartidos es poco convencional. Puedes experimentar pérdidas repentinas o despertares profundos; tu don es la capacidad de abrazar el cambio como camino a la liberación.",
    },
    9: {
      en: "You seek truth in original, revolutionary ways. Your beliefs are unconventional; you are drawn to paradigm-shifting ideas. You may be a visionary philosopher or a spiritual rebel; your gift is the ability to awaken others to new ways of seeing reality.",
      it: "Cerchi la verità in modi originali e rivoluzionari. Le tue convinzioni sono anticonvenzionali; sei attratto da idee che cambiano i paradigmi. Puoi essere un filosofo visionario o un ribelle spirituale; il tuo dono è la capacità di risvegliare gli altri a nuovi modi di vedere la realtà.",
      es: "Buscas la verdad de formas originales y revolucionarias. Tus creencias son poco convencionales; te atraen las ideas que cambian paradigmas. Puedes ser un filósofo visionario o un rebelde espiritual; tu don es la capacidad de despertar a otros a nuevas formas de ver la realidad.",
    },
    10: {
      en: "Your public role is unconventional or disruptive. You are here to change the world's structures; your career path is uniquely yours. You may be an innovator or a change-maker in your field; your gift is the ability to break old systems and build new, freer ones.",
      it: "Il tuo ruolo pubblico è anticonvenzionale o di rottura. Sei qui per cambiare le strutture del mondo; il tuo percorso professionale è unicamente tuo. Puoi essere un innovatore o un fautore del cambiamento nel tuo campo; il tuo dono è la capacità di rompere vecchi sistemi e costruirne di nuovi e più liberi.",
      es: "Tu rol público es poco convencional o disruptivo. Estás aquí para cambiar las estructuras del mundo; tu trayectoria es únicamente tuya. Puedes ser un innovador o un agente de cambio en tu campo; tu don es la capacidad de romper viejos sistemas y construir otros nuevos y más libres.",
    },
    11: {
      en: "Uranus is at home here. You are a natural innovator and change-maker. Community, ideals, and the future are your domain. You may be a visionary or a revolutionary; your gift is the ability to awaken groups to their highest collective potential.",
      it: "Urano è a casa qui. Sei un innovatore e un fautore del cambiamento naturale. Comunità, ideali e futuro sono il tuo dominio. Puoi essere un visionario o un rivoluzionario; il tuo dono è la capacità di risvegliare i gruppi al loro potenziale collettivo più alto.",
      es: "Urano está en casa aquí. Eres un innovador y un agente de cambio natural. Comunidad, ideales y futuro son tu dominio. Puedes ser un visionario o un revolucionario; tu don es la capacidad de despertar a los grupos a su más alto potencial colectivo.",
    },
    12: {
      en: "Your intuition is electric and visionary. Insights come from the depths; you access universal consciousness in solitude. You may be a mystic or a channel for revolutionary spiritual ideas; your gift is the ability to bridge the seen and unseen worlds.",
      it: "La tua intuizione è elettrica e visionaria. Le intuizioni arrivano dalle profondità; accedi alla coscienza universale nella solitudine. Puoi essere un mistico o un canale per idee spirituali rivoluzionarie; il tuo dono è la capacità di gettare un ponte tra il visibile e l'invisibile.",
      es: "Tu intuición es eléctrica y visionaria. Las intuiciones llegan desde las profundidades; accedes a la conciencia universal en la soledad. Puedes ser un místico o un canal para ideas espirituales revolucionarias; tu don es la capacidad de tender un puente entre lo visible y lo invisible.",
    },
  },
  Neptune: {
    1: {
      en: "You carry a dreamy, sensitive, and mystical presence. You absorb the atmosphere around you; compassion and imagination define you. You may struggle with boundaries or identity; your gift is the ability to dissolve ego and channel divine compassion into the world.",
      it: "Porti una presenza sognante, sensibile e mistica. Assorbi l'atmosfera che ti circonda; compassione e immaginazione ti definiscono. Puoi lottare con i confini o con l'identità; il tuo dono è la capacità di dissolvere l'ego e incanalare la compassione divina nel mondo.",
      es: "Llevas una presencia soñadora, sensible y mística. Absorbes la atmósfera a tu alrededor; la compasión y la imaginación te definen. Puedes luchar con los límites o la identidad; tu don es la capacidad de disolver el ego y canalizar la compasión divina al mundo.",
    },
    2: {
      en: "Your relationship to value is idealistic and fluid. You may blur lines around money and self-worth; generosity and dreams shape your resources. You may be financially idealistic or prone to self-deception about worth; your gift is the ability to value the intangible and sacred.",
      it: "La tua relazione con il valore è idealistica e fluida. Puoi sfumare i confini di denaro e autostima; generosità e sogni modellano le tue risorse. Puoi essere idealista finanziariamente o incline all'autoinganno sul valore; il tuo dono è la capacità di valorizzare l'intangibile e il sacro.",
      es: "Tu relación con el valor es idealista y fluida. Puedes difuminar los límites del dinero y la autovalía; la generosidad y los sueños dan forma a tus recursos. Puedes ser idealista financieramente o propenso al autoengaño sobre tu valía; tu don es la capacidad de valorar lo intangible y lo sagrado.",
    },
    3: {
      en: "You communicate with imagination and sensitivity. Your words can be poetic or intuitive; you sense what is left unsaid. You may be a poet, a musician, or a channel of subtle truths; your gift is the ability to give voice to the soul's whispers.",
      it: "Comunichi con immaginazione e sensibilità. Le tue parole possono essere poetiche o intuitive; senti ciò che resta non detto. Puoi essere un poeta, un musicista o un canale di verità sottili; il tuo dono è la capacità di dare voce ai sussurri dell'anima.",
      es: "Comunicas con imaginación y sensibilidad. Tus palabras pueden ser poéticas o intuitivas; percibes lo que queda sin decir. Puedes ser un poeta, un músico o un canal de verdades sutiles; tu don es la capacidad de dar voz a los susurros del alma.",
    },
    4: {
      en: "Your home and inner life are deeply sensitive and spiritual. You seek a sanctuary; family patterns may be unclear or idealised. You may carry ancestral dreams or wounds; your gift is the ability to create a home that is a true spiritual refuge.",
      it: "La tua casa e la tua vita interiore sono profondamente sensibili e spirituali. Cerchi un santuario; i modelli familiari possono essere poco chiari o idealizzati. Puoi portare sogni o ferite ancestrali; il tuo dono è la capacità di creare una casa che sia un vero rifugio spirituale.",
      es: "Tu hogar y tu vida interior son profundamente sensibles y espirituales. Buscas un santuario; los patrones familiares pueden ser confusos o idealizados. Puedes llevar sueños o heridas ancestrales; tu don es la capacidad de crear un hogar que sea un verdadero refugio espiritual.",
    },
    5: {
      en: "You express creativity with dreamlike, visionary beauty. Romance and art are infused with imagination and longing. You may be a romantic dreamer or a channel of divine inspiration; your gift is the ability to create art that touches the soul and awakens longing for the transcendent.",
      it: "Esprimi creatività con una bellezza onirica e visionaria. Romanticità e arte sono infuse di immaginazione e desiderio. Puoi essere un sognatore romantico o un canale di ispirazione divina; il tuo dono è la capacità di creare un'arte che tocchi l'anima e risvegli il desiderio del trascendente.",
      es: "Expresas la creatividad con una belleza onírica y visionaria. El romance y el arte están infundidos de imaginación y anhelo. Puedes ser un soñador romántico o un canal de inspiración divina; tu don es la capacidad de crear un arte que toque el alma y despierte el anhelo de lo trascendente.",
    },
    6: {
      en: "You bring compassion and sensitivity to your work. You may blur boundaries in service; healing and imagination shape your craft. You may be drawn to healing professions or struggle with energetic boundaries at work; your gift is the ability to serve with devotion and spiritual grace.",
      it: "Porti compassione e sensibilità nel tuo lavoro. Puoi sfumare i confini nel servizio; guarigione e immaginazione modellano il tuo mestiere. Puoi essere attratto da professioni di guarigione o lottare con i confini energetici al lavoro; il tuo dono è la capacità di servire con devozione e grazia spirituale.",
      es: "Aportas compasión y sensibilidad a tu trabajo. Puedes difuminar los límites en el servicio; la sanación y la imaginación dan forma a tu oficio. Puedes sentirte atraído por profesiones de sanación o luchar con los límites energéticos en el trabajo; tu don es la capacidad de servir con devoción y gracia espiritual.",
    },
    7: {
      en: "You seek a soul-level, idealistic partnership. You are drawn to deep, spiritual bonds; you may idealise your relationships. You may sacrifice yourself for love or see partners through rose-coloured glasses; your gift is the ability to love with unconditional, soul-deep devotion.",
      it: "Cerchi una relazione a livello animico e idealistica. Sei attratto da legami profondi e spirituali; puoi idealizzare le tue relazioni. Puoi sacrificarti per amore o vedere i partner attraverso lenti rosa; il tuo dono è la capacità di amare con devozione incondizionata e profonda come l'anima.",
      es: "Buscas una pareja a nivel del alma e idealista. Te atraen los vínculos profundos y espirituales; puedes idealizar tus relaciones. Puedes sacrificarte por amor o ver a tus parejas a través de lentes de color de rosa; tu don es la capacidad de amar con devoción incondicional y profunda como el alma.",
    },
    8: {
      en: "You are drawn to mystical transformation and deep emotional merging. You sense hidden currents; intimacy is a spiritual experience. You may experience profound psychic bonds or fear of losing yourself in another; your gift is the ability to surrender to the mystery of deep union.",
      it: "Sei attratto dalla trasformazione mistica e dalla fusione emotiva profonda. Senti correnti nascoste; l'intimità è un'esperienza spirituale. Puoi sperimentare legami psichici profondi o la paura di perderti in un altro; il tuo dono è la capacità di arrenderti al mistero dell'unione profonda.",
      es: "Te atrae la transformación mística y la fusión emocional profunda. Percibes corrientes ocultas; la intimidad es una experiencia espiritual. Puedes experimentar vínculos psíquicos profundos o el miedo a perderte en otro; tu don es la capacidad de entregarte al misterio de la unión profunda.",
    },
    9: {
      en: "You seek meaning through mysticism, art, and spiritual exploration. Your beliefs are visionary; you are drawn to the transcendent. You may be a mystic, a spiritual seeker, or a devotee of universal love; your gift is the ability to dissolve boundaries and touch the infinite.",
      it: "Cerchi significato attraverso misticismo, arte ed esplorazione spirituale. Le tue convinzioni sono visionarie; sei attratto dal trascendente. Puoi essere un mistico, un cercatore spirituale o un devoto dell'amore universale; il tuo dono è la capacità di dissolvere i confini e toccare l'infinito.",
      es: "Buscas significado a través del misticismo, el arte y la exploración espiritual. Tus creencias son visionarias; te atrae lo trascendente. Puedes ser un místico, un buscador espiritual o un devoto del amor universal; tu don es la capacidad de disolver los límites y tocar lo infinito.",
    },
    10: {
      en: "Your public role may be idealised or spiritual. You are drawn to healing, art, or service in the world; your path is inspired. You may be a visionary leader or struggle with worldly ambition; your gift is the ability to bring compassion and imagination into public life.",
      it: "Il tuo ruolo pubblico può essere idealizzato o spirituale. Sei attratto da guarigione, arte o servizio nel mondo; il tuo cammino è ispirato. Puoi essere un leader visionario o lottare con l'ambizione mondana; il tuo dono è la capacità di portare compassione e immaginazione nella vita pubblica.",
      es: "Tu rol público puede ser idealizado o espiritual. Te atrae la sanación, el arte o el servicio en el mundo; tu camino está inspirado. Puedes ser un líder visionario o luchar con la ambición mundana; tu don es la capacidad de llevar compasión e imaginación a la vida pública.",
    },
    11: {
      en: "You dream of a better world. You are drawn to compassionate community and idealistic visions; you feel the suffering and hopes of all. You may be a utopian or a spiritual activist; your gift is the ability to envision and inspire a world of universal love.",
      it: "Sogni un mondo migliore. Sei attratto da una comunità compassionevole e da visioni idealistiche; senti la sofferenza e le speranze di tutti. Puoi essere un utopista o un attivista spirituale; il tuo dono è la capacità di immaginare e ispirare un mondo di amore universale.",
      es: "Sueñas con un mundo mejor. Te atrae la comunidad compasiva y las visiones idealistas; sientes el sufrimiento y las esperanzas de todos. Puedes ser un utópico o un activista espiritual; tu don es la capacidad de vislumbrar e inspirar un mundo de amor universal.",
    },
    12: {
      en: "Neptune is at home here. You are deeply attuned to the unseen. Solitude, dreams, and spiritual practice are your natural realm. You may be a mystic, an artist of the invisible, or a compassionate servant of all; your gift is direct access to the divine.",
      it: "Nettuno è a casa qui. Sei profondamente sintonizzato con l'invisibile. Solitudine, sogni e pratica spirituale sono il tuo regno naturale. Puoi essere un mistico, un artista dell'invisibile o un servitore compassionevole di tutti; il tuo dono è l'accesso diretto al divino.",
      es: "Neptuno está en casa aquí. Estás profundamente sintonizado con lo invisible. La soledad, los sueños y la práctica espiritual son tu reino natural. Puedes ser un místico, un artista de lo invisible o un servidor compasivo de todos; tu don es el acceso directo a lo divino.",
    },
  },
  Pluto: {
    1: {
      en: "You carry an intense, magnetic, and transformative presence. You are here to reinvent yourself and others; your power is palpable. You may intimidate or fascinate people; your gift is the ability to catalyse profound change in yourself and everyone you encounter.",
      it: "Porti una presenza intensa, magnetica e trasformativa. Sei qui per reinventare te stesso e gli altri; il tuo potere è palpabile. Puoi intimidire o affascinare le persone; il tuo dono è la capacità di catalizzare un cambiamento profondo in te stesso e in chiunque incontri.",
      es: "Llevas una presencia intensa, magnética y transformadora. Estás aquí para reinventarte a ti y a otros; tu poder es palpable. Puedes intimidar o fascinar a las personas; tu don es la capacidad de catalizar un cambio profundo en ti y en todos los que encuentras.",
    },
    2: {
      en: "Your relationship to value and resources is deep and transformative. You may experience loss and renewal around what you own and earn. You may go through cycles of financial death and rebirth; your gift is the ability to transform your relationship to power and worth at the deepest level.",
      it: "La tua relazione con valore e risorse è profonda e trasformativa. Puoi sperimentare perdita e rinnovamento attorno a ciò che possiedi e guadagni. Puoi attraversare cicli di morte e rinascita finanziaria; il tuo dono è la capacità di trasformare la tua relazione con potere e valore al livello più profondo.",
      es: "Tu relación con el valor y los recursos es profunda y transformadora. Puedes experimentar pérdida y renovación en torno a lo que posees y ganas. Puedes atravesar ciclos de muerte y renacimiento financiero; tu don es la capacidad de transformar tu relación con el poder y el valor al nivel más profundo.",
    },
    3: {
      en: "Your communication is probing and intense. You sense hidden truths; your words can uncover what others would rather keep buried. You may be a natural psychologist or investigator; your gift is the ability to speak truths that penetrate to the core of any matter.",
      it: "La tua comunicazione è indagatrice e intensa. Senti verità nascoste; le tue parole possono svelare ciò che altri preferirebbero tenere sepolto. Puoi essere uno psicologo o un investigatore naturale; il tuo dono è la capacità di pronunciare verità che penetrano al nucleo di ogni questione.",
      es: "Tu comunicación es inquisitiva e intensa. Percibes verdades ocultas; tus palabras pueden revelar lo que otros preferirían mantener enterrado. Puedes ser un psicólogo o investigador natural; tu don es la capacidad de pronunciar verdades que penetran al núcleo de cualquier asunto.",
    },
    4: {
      en: "Your roots hold deep power and transformation. Family patterns run to the core; you are here to transform your foundations. You may carry ancestral trauma or wield enormous emotional power; your gift is the ability to heal entire family lineages through your own transformation.",
      it: "Le tue radici tengono un potere profondo e trasformativo. I modelli familiari arrivano al nucleo; sei qui per trasformare le tue fondamenta. Puoi portare traumi ancestrali o esercitare un enorme potere emotivo; il tuo dono è la capacità di guarire intere linee familiari attraverso la tua stessa trasformazione.",
      es: "Tus raíces contienen un poder profundo y transformador. Los patrones familiares llegan al núcleo; estás aquí para transformar tus cimientos. Puedes llevar traumas ancestrales o ejercer un enorme poder emocional; tu don es la capacidad de sanar linajes familiares enteros a través de tu propia transformación.",
    },
    5: {
      en: "Your creativity and passions are intense and transformative. You create from the depths; romance and play carry deep power. You may experience obsessive passions or profound creative rebirths; your gift is the ability to channel raw life-force into art and love that transforms.",
      it: "La tua creatività e le tue passioni sono intense e trasformative. Crei dalle profondità; romanticità e gioco portano un potere profondo. Puoi sperimentare passioni ossessive o rinascite creative profonde; il tuo dono è la capacità di incanalare la forza vitale grezza in arte e amore che trasformano.",
      es: "Tu creatividad y tus pasiones son intensas y transformadoras. Creas desde las profundidades; el romance y el juego llevan un poder profundo. Puedes experimentar pasiones obsesivas o renacimientos creativos profundos; tu don es la capacidad de canalizar la fuerza vital en bruto hacia un arte y un amor que transforman.",
    },
    6: {
      en: "You transform through work, health, and service. You are drawn to deep healing; your craft may involve powerful change for others. You may face health crises or be drawn to healing professions; your gift is the ability to bring about profound transformation through dedicated service.",
      it: "Ti trasformi attraverso lavoro, salute e servizio. Sei attratto da una guarigione profonda; il tuo mestiere può implicare un cambiamento potente per gli altri. Puoi affrontare crisi di salute o essere attratto da professioni di guarigione; il tuo dono è la capacità di portare una trasformazione profonda attraverso un servizio dedicato.",
      es: "Te transformas a través del trabajo, la salud y el servicio. Te atrae la sanación profunda; tu oficio puede implicar un cambio poderoso para otros. Puedes enfrentar crisis de salud o sentirte atraído por profesiones de sanación; tu don es la capacidad de provocar una transformación profunda a través del servicio dedicado.",
    },
    7: {
      en: "Your partnerships are intense and transformative. You are drawn to deep, powerful bonds; relationships change you at the core. You may experience power struggles or profound transformation through love; your gift is the ability to forge bonds that catalyse mutual evolution.",
      it: "I tuoi legami sono intensi e trasformativi. Sei attratto da vincoli profondi e potenti; le relazioni ti cambiano nel nucleo. Puoi sperimentare lotte di potere o trasformazione profonda attraverso l'amore; il tuo dono è la capacità di forgiare vincoli che catalizzano un'evoluzione reciproca.",
      es: "Tus relaciones son intensas y transformadoras. Te atraen los vínculos profundos y poderosos; las relaciones te cambian en lo más profundo. Puedes experimentar luchas de poder o transformación profunda a través del amor; tu don es la capacidad de forjar vínculos que catalizan una evolución mutua.",
    },
    8: {
      en: "Pluto is at home here. You are a natural transformer. Depth, intimacy, shared power, and renewal are central to your life's work. You may experience profound cycles of death and rebirth; your gift is the ability to guide yourself and others through the darkest transformations into new life.",
      it: "Plutone è a casa qui. Sei un trasformatore naturale. Profondità, intimità, potere condiviso e rinnovamento sono centrali nella tua opera di vita. Puoi sperimentare cicli profondi di morte e rinascita; il tuo dono è la capacità di guidare te stesso e gli altri attraverso le trasformazioni più oscure verso una nuova vita.",
      es: "Plutón está en casa aquí. Eres un transformador natural. Profundidad, intimidad, poder compartido y renovación son centrales en tu obra de vida. Puedes experimentar ciclos profundos de muerte y renacimiento; tu don es la capacidad de guiar a ti y a otros a través de las transformaciones más oscuras hacia una nueva vida.",
    },
    9: {
      en: "You seek truth at the deepest levels. Your beliefs are transformative; you are drawn to probe the meaning of existence itself. You may be a philosophical revolutionary or a spiritual seeker of ultimate truths; your gift is the ability to transform worldviews and awaken profound meaning.",
      it: "Cerchi la verità ai livelli più profondi. Le tue convinzioni sono trasformative; sei attratto dall'indagare il significato dell'esistenza stessa. Puoi essere un rivoluzionario filosofico o un cercatore spirituale di verità ultime; il tuo dono è la capacità di trasformare visioni del mondo e risvegliare un significato profondo.",
      es: "Buscas la verdad en los niveles más profundos. Tus creencias son transformadoras; te atrae indagar el significado de la existencia misma. Puedes ser un revolucionario filosófico o un buscador espiritual de verdades últimas; tu don es la capacidad de transformar visiones del mundo y despertar un significado profundo.",
    },
    10: {
      en: "Your public role carries deep power and transformation. You are here to change structures and leave a lasting mark on the world. You may rise to positions of great influence or tear down corrupt systems; your gift is the ability to transform the world's structures from within.",
      it: "Il tuo ruolo pubblico porta un potere profondo e trasformativo. Sei qui per cambiare le strutture e lasciare un segno duraturo nel mondo. Puoi salire a posizioni di grande influenza o abbattere sistemi corrotti; il tuo dono è la capacità di trasformare le strutture del mondo dall'interno.",
      es: "Tu rol público lleva un poder profundo y transformador. Estás aquí para cambiar las estructuras y dejar una huella duradera en el mundo. Puedes ascender a posiciones de gran influencia o derribar sistemas corruptos; tu don es la capacidad de transformar las estructuras del mundo desde dentro.",
    },
    11: {
      en: "You are drawn to transform communities and collective visions. You sense the hidden currents in groups; you fight for deep change. You may be a revolutionary or a behind-the-scenes power in movements; your gift is the ability to reshape collective futures at the deepest level.",
      it: "Sei attratto dal trasformare comunità e visioni collettive. Senti le correnti nascoste nei gruppi; lotti per un cambiamento profondo. Puoi essere un rivoluzionario o un potere dietro le quinte nei movimenti; il tuo dono è la capacità di rimodellare i futuri collettivi al livello più profondo.",
      es: "Te atrae transformar comunidades y visiones colectivas. Percibes las corrientes ocultas en los grupos; luchas por un cambio profundo. Puedes ser un revolucionario o un poder tras bambalinas en los movimientos; tu don es la capacidad de rediseñar los futuros colectivos al nivel más profundo.",
    },
    12: {
      en: "Your power works in the depths. You face the darkest parts of the self and the collective; spiritual transformation is your path. You may carry deep karmic patterns or do profound inner shadow work; your gift is the ability to transmute darkness into spiritual power and light.",
      it: "Il tuo potere agisce nelle profondità. Affronti le parti più oscure di te e della collettività; la trasformazione spirituale è la tua via. Puoi portare modelli karmici profondi o fare un profondo lavoro interiore con l'ombra; il tuo dono è la capacità di trasmutare l'oscurità in potere e luce spirituale.",
      es: "Tu poder actúa en las profundidades. Enfrentas las partes más oscuras de ti y de lo colectivo; la transformación espiritual es tu camino. Puedes llevar patrones kármicos profundos o hacer un profundo trabajo interior con la sombra; tu don es la capacidad de transmutar la oscuridad en poder y luz espiritual.",
    },
  },
  NorthNode: {
    1: {
      en: "Your path of growth leads toward authentic self-expression and independence. You are learning to claim your identity and lead your own life. You may have spent past energy merging with others or losing yourself in partnerships; your soul's work now is to become fully, unapologetically yourself.",
      it: "Il tuo cammino di crescita porta verso l'espressione autentica di te e l'indipendenza. Stai imparando a rivendicare la tua identità e a guidare la tua vita. Puoi aver speso energia passata fondendoti con gli altri o perdendoti nelle relazioni; il lavoro della tua anima ora è diventare pienamente e senza scuse te stesso.",
      es: "Tu camino de crecimiento lleva hacia la autoexpresión auténtica y la independencia. Estás aprendiendo a reclamar tu identidad y a liderar tu propia vida. Puedes haber gastado energía del pasado fundiéndote con otros o perdiéndote en las relaciones; el trabajo de tu alma ahora es convertirte plena y sin disculpas en ti mismo.",
    },
    2: {
      en: "Your growth lies in building self-worth and personal resources. You are learning to value yourself and stand on your own ground. You may have relied too much on others or on shared resources; your soul's work now is to earn your own worth and build your own foundation.",
      it: "La tua crescita sta nel costruire autostima e risorse personali. Stai imparando a valorizzarti e a reggere sul tuo terreno. Puoi aver fatto troppo affidamento sugli altri o su risorse condivise; il lavoro della tua anima ora è guadagnare il tuo valore e costruire le tue fondamenta.",
      es: "Tu crecimiento está en construir la autovalía y los recursos personales. Estás aprendiendo a valorizarte y a sostenerte en tu propio terreno. Puedes haber dependido demasiado de otros o de recursos compartidos; el trabajo de tu alma ahora es ganarte tu propio valor y construir tus propios cimientos.",
    },
    3: {
      en: "Your path leads toward communication, learning, and connection. You are learning to share your voice and engage with your immediate world. You may have been too withdrawn or focused on grand abstractions; your soul's work now is to speak, listen, and learn in your everyday environment.",
      it: "Il tuo cammino porta verso comunicazione, apprendimento e connessione. Stai imparando a condividere la tua voce e a impegnarti nel tuo mondo immediato. Puoi essere stato troppo ritirato o concentrato su grandi astrazioni; il lavoro della tua anima ora è parlare, ascoltare e imparare nel tuo ambiente quotidiano.",
      es: "Tu camino lleva hacia la comunicación, el aprendizaje y la conexión. Estás aprendiendo a compartir tu voz y a comprometerte con tu mundo inmediato. Puedes haber sido demasiado retraído o enfocado en grandes abstracciones; el trabajo de tu alma ahora es hablar, escuchar y aprender en tu entorno cotidiano.",
    },
    4: {
      en: "Your growth points toward home, roots, and inner foundations. You are learning to honour your emotional base and find your place. You may have over-invested in career or public life; your soul's work now is to root yourself in family, home, and the inner sanctuary of your heart.",
      it: "La tua crescita punta verso casa, radici e fondamenta interiori. Stai imparando a onorare la tua base emotiva e a trovare il tuo posto. Puoi aver investito troppo in carriera o vita pubblica; il lavoro della tua anima ora è radicarti nella famiglia, nella casa e nel santuario interiore del tuo cuore.",
      es: "Tu crecimiento apunta hacia el hogar, las raíces y los cimientos interiores. Estás aprendiendo a honrar tu base emocional y a encontrar tu lugar. Puedes haber invertido demasiado en la carrera o la vida pública; el trabajo de tu alma ahora es arraigarte en la familia, el hogar y el santuario interior de tu corazón.",
    },
    5: {
      en: "Your path leads toward creativity, joy, and self-expression. You are learning to play, create, and follow what makes your heart sing. You may have been too serious or overly focused on work and duty; your soul's work now is to reclaim the joy, play, and creative fire of your inner child.",
      it: "Il tuo cammino porta verso creatività, gioia ed espressione di te. Stai imparando a giocare, creare e seguire ciò che fa cantare il tuo cuore. Puoi essere stato troppo serio o troppo concentrato su lavoro e dovere; il lavoro della tua anima ora è rivendicare la gioia, il gioco e il fuoco creativo del tuo bambino interiore.",
      es: "Tu camino lleva hacia la creatividad, la alegría y la autoexpresión. Estás aprendiendo a jugar, crear y seguir lo que hace cantar a tu corazón. Puedes haber sido demasiado serio o enfocado en exceso en el trabajo y el deber; el trabajo de tu alma ahora es reclamar la alegría, el juego y el fuego creativo de tu niño interior.",
    },
    6: {
      en: "Your growth lies in meaningful work, service, and daily craft. You are learning to ground your gifts in practical, helpful action. You may have been lost in dreams or grand visions; your soul's work now is to show up daily, serve others, and build mastery through humble, consistent effort.",
      it: "La tua crescita sta nel lavoro significativo, nel servizio e nel mestiere quotidiano. Stai imparando a radicare i tuoi doni in un'azione pratica e utile. Puoi esserti perso nei sogni o in visioni grandiose; il lavoro della tua anima ora è presentarti ogni giorno, servire gli altri e costruire maestria attraverso uno sforzo umile e costante.",
      es: "Tu crecimiento está en el trabajo significativo, el servicio y el oficio cotidiano. Estás aprendiendo a arraigar tus dones en una acción práctica y útil. Puedes haberte perdido en sueños o visiones grandiosas; el trabajo de tu alma ahora es presentarte cada día, servir a otros y construir maestría a través de un esfuerzo humilde y constante.",
    },
    7: {
      en: "Your path leads toward partnership and relationship. You are learning to truly meet another and find balance between self and other. You may have been too independent or self-reliant; your soul's work now is to open your heart, commit, and discover yourself through the mirror of relationship.",
      it: "Il tuo cammino porta verso la relazione. Stai imparando a incontrare veramente l'altro e a trovare l'equilibrio tra te e l'altro. Puoi essere stato troppo indipendente o autosufficiente; il lavoro della tua anima ora è aprire il cuore, impegnarti e scoprire te stesso attraverso lo specchio della relazione.",
      es: "Tu camino lleva hacia la pareja y la relación. Estás aprendiendo a encontrar verdaderamente al otro y a hallar el equilibrio entre tú y el otro. Puedes haber sido demasiado independiente o autosuficiente; el trabajo de tu alma ahora es abrir tu corazón, comprometerte y descubrirte a través del espejo de la relación.",
    },
    8: {
      en: "Your growth points toward transformation, intimacy, and shared depth. You are learning to embrace change and surrender to renewal. You may have clung to surface-level security or avoided the depths; your soul's work now is to dive into intimacy, face your fears, and be reborn through surrender.",
      it: "La tua crescita punta verso trasformazione, intimità e profondità condivisa. Stai imparando ad abbracciare il cambiamento e ad arrenderti al rinnovamento. Puoi esserti aggrappato a una sicurezza di superficie o aver evitato le profondità; il lavoro della tua anima ora è tuffarti nell'intimità, affrontare le paure e rinascere attraverso la resa.",
      es: "Tu crecimiento apunta hacia la transformación, la intimidad y la profundidad compartida. Estás aprendiendo a abrazar el cambio y a entregarte a la renovación. Puedes haberte aferrado a la seguridad superficial o haber evitado las profundidades; el trabajo de tu alma ahora es sumergirte en la intimidad, enfrentar tus miedos y renacer a través de la entrega.",
    },
    9: {
      en: "Your path leads toward meaning, exploration, and higher truth. You are learning to seek wisdom and expand your horizons. You may have been too narrow in your focus or stuck in the familiar; your soul's work now is to travel, study, and seek the bigger picture that gives life meaning.",
      it: "Il tuo cammino porta verso significato, esplorazione e verità superiore. Stai imparando a cercare la saggezza e ad ampliare i tuoi orizzonti. Puoi essere stato troppo ristretto nel focus o bloccato nel familiare; il lavoro della tua anima ora è viaggiare, studiare e cercare il quadro più grande che dà significato alla vita.",
      es: "Tu camino lleva hacia el significado, la exploración y la verdad superior. Estás aprendiendo a buscar la sabiduría y a expandir tus horizontes. Puedes haber sido demasiado estrecho en tu enfoque o atascado en lo familiar; el trabajo de tu alma ahora es viajar, estudiar y buscar el panorama más amplio que da significado a la vida.",
    },
    10: {
      en: "Your growth lies in your calling and public role. You are learning to step into authority and build a visible legacy. You may have hidden in the background or avoided responsibility; your soul's work now is to claim your place in the world and contribute your gifts on a grand scale.",
      it: "La tua crescita sta nella tua vocazione e nel ruolo pubblico. Stai imparando ad assumere l'autorità e a costruire un'eredità visibile. Puoi esserti nascosto sullo sfondo o aver evitato le responsabilità; il lavoro della tua anima ora è rivendicare il tuo posto nel mondo e contribuire i tuoi doni su larga scala.",
      es: "Tu crecimiento está en tu vocación y tu rol público. Estás aprendiendo a asumir autoridad y a construir un legado visible. Puedes haberte escondido tras bambalinas o haber evitado la responsabilidad; el trabajo de tu alma ahora es reclamar tu lugar en el mundo y contribuir tus dones a gran escala.",
    },
    11: {
      en: "Your path leads toward community, friendship, and shared ideals. You are learning to find your tribe and serve a collective vision. You may have been too focused on personal ambition or individual achievement; your soul's work now is to join with others and co-create a better future for all.",
      it: "Il tuo cammino porta verso comunità, amicizia e ideali condivisi. Stai imparando a trovare la tua tribù e a servire una visione collettiva. Puoi esserti concentrato troppo sull'ambizione personale o sul risultato individuale; il lavoro della tua anima ora è unirti agli altri e co-creare un futuro migliore per tutti.",
      es: "Tu camino lleva hacia la comunidad, la amistad y los ideales compartidos. Estás aprendiendo a encontrar a tu tribu y a servir una visión colectiva. Puedes haberte enfocado demasiado en la ambición personal o el logro individual; el trabajo de tu alma ahora es unirte a otros y co-crear un futuro mejor para todos.",
    },
    12: {
      en: "Your growth points inward, toward spirituality and the unconscious. You are learning to rest, reflect, and connect with the unseen. You may have been too caught up in the material world or external achievement; your soul's work now is to turn within, find stillness, and trust the guidance of the deep.",
      it: "La tua crescita punta verso l'interno, verso spiritualità e l'inconscio. Stai imparando a riposare, riflettere e connetterti con l'invisibile. Puoi esserti troppo impigliato nel mondo materiale o nel risultato esteriore; il lavoro della tua anima ora è rivolgersi dentro, trovare la quiete e fidarsi della guida delle profondità.",
      es: "Tu crecimiento apunta hacia adentro, hacia la espiritualidad y el inconsciente. Estás aprendiendo a descansar, reflexionar y conectarte con lo invisible. Puedes haberte enredado demasiado en el mundo material o el logro externo; el trabajo de tu alma ahora es volverte hacia dentro, encontrar la quietud y confiar en la guía de las profundidades.",
    },
  },
  Vertex: {
    1: {
      en: "Fateful encounters reshape how you see yourself. Unexpected meetings can shift your identity and path. You may meet people who act as catalysts, cracking open your self-concept and pushing you toward a more authentic version of who you are.",
      it: "Incontri fatati rimodellano come vedi te stesso. Incontri inaspettati possono spostare la tua identità e il tuo cammino. Puoi incontrare persone che agiscono come catalizzatori, spaccando la tua immagine di te e spingendoti verso una versione più autentica di chi sei.",
      es: "Encuentros fatídicos reconfiguran cómo te ves a ti mismo. Encuentros inesperados pueden cambiar tu identidad y tu camino. Puedes conocer a personas que actúan como catalizadores, abriendo tu autoconcepto y empujándote hacia una versión más auténtica de quien eres.",
    },
    2: {
      en: "Fateful encounters arrive through resources, money, or what you value. Unexpected events reshape your sense of security. You may meet people who change your financial path or teach you profound lessons about what is truly worth holding onto.",
      it: "Incontri fatati arrivano attraverso risorse, denaro o ciò che valori. Eventi inaspettati rimodellano il tuo senso di sicurezza. Puoi incontrare persone che cambiano il tuo percorso finanziario o ti insegnano lezioni profonde su ciò che vale davvero la pena conservare.",
      es: "Encuentros fatídicos llegan a través de recursos, dinero o lo que valoras. Eventos inesperados reconfiguran tu sentido de seguridad. Puedes conocer a personas que cambian tu camino financiero o te enseñan lecciones profundas sobre lo que verdaderamente vale la pena conservar.",
    },
    3: {
      en: "Fateful encounters come through communication, siblings, or your immediate environment. Unexpected meetings shift your thinking. A chance conversation, a message, or a sibling may open a door of perception that alters the direction of your mind and life.",
      it: "Incontri fatati arrivano attraverso comunicazione, fratelli o il tuo ambiente immediato. Incontri inaspettati spostano il tuo pensiero. Una conversazione casuale, un messaggio o un fratello possono aprire una porta di percezione che altera la direzione della tua mente e della tua vita.",
      es: "Encuentros fatídicos llegan a través de la comunicación, los hermanos o tu entorno inmediato. Encuentros inesperados cambian tu pensamiento. Una conversación casual, un mensaje o un hermano pueden abrir una puerta de percepción que altera la dirección de tu mente y tu vida.",
    },
    4: {
      en: "Fateful encounters touch your home and family. Unexpected events at your roots can transform your foundations. You may meet someone who becomes family or experience a turning point at home that redefines where you belong and what home means to you.",
      it: "Incontri fatati toccano la tua casa e la tua famiglia. Eventi inaspettati alle tue radici possono trasformare le tue fondamenta. Puoi incontrare qualcuno che diventa famiglia o sperimentare un punto di svolta a casa che ridefinisce dove appartieni e cosa significa casa per te.",
      es: "Encuentros fatídicos tocan tu hogar y tu familia. Eventos inesperados en tus raíces pueden transformar tus cimientos. Puedes conocer a alguien que se convierte en familia o experimentar un punto de inflexión en el hogar que redefine dónde perteneces y qué significa el hogar para ti.",
    },
    5: {
      en: "Fateful encounters arrive through romance, creativity, or play. Unexpected meetings can spark joy or change your heart. You may meet a fated lover, a creative muse, or a child who reshapes your capacity for joy and self-expression in ways you never anticipated.",
      it: "Incontri fatati arrivano attraverso romanticità, creatività o gioco. Incontri inaspettati possono accendere gioia o cambiare il tuo cuore. Puoi incontrare un amante fatato, una musa creativa o un bambino che rimodella la tua capacità di gioia ed espressione di te in modi mai previsti.",
      es: "Encuentros fatídicos llegan a través del romance, la creatividad o el juego. Encuentros inesperados pueden encender alegría o cambiar tu corazón. Puedes conocer a un amante fatídico, una musa creativa o un niño que reconfigura tu capacidad de alegría y autoexpresión de formas que nunca anticipaste.",
    },
    6: {
      en: "Fateful encounters come through work or health. Unexpected events in daily life can redirect your path of service. You may meet a colleague, a healer, or a client who changes your relationship to work, health, or service in a profound and lasting way.",
      it: "Incontri fatati arrivano attraverso lavoro o salute. Eventi inaspettati nella vita quotidiana possono ridirigere il tuo cammino di servizio. Puoi incontrare un collega, un guaritore o un cliente che cambia la tua relazione con lavoro, salute o servizio in modo profondo e duraturo.",
      es: "Encuentros fatídicos llegan a través del trabajo o la salud. Eventos inesperados en la vida de cada día pueden redirigir tu camino de servicio. Puedes conocer a un colega, un sanador o un cliente que cambie tu relación con el trabajo, la salud o el servicio de forma profunda y duradera.",
    },
    7: {
      en: "Fateful encounters are central here. Unexpected meetings with others can be life-changing; relationships arrive by destiny. You may meet a partner who alters the entire course of your life, or experience a relationship that feels written in the stars and impossible to forget.",
      it: "Gli incontri fatati sono centrali qui. Incontri inaspettati con altri possono cambiare la vita; le relazioni arrivano per destino. Puoi incontrare un partner che altera l'intero corso della tua vita, o sperimentare una relazione che sembra scritta nelle stelle e impossibile da dimenticare.",
      es: "Los encuentros fatídicos son centrales aquí. Encuentros inesperados con otros pueden cambiar la vida; las relaciones llegan por destino. Puedes conocer a una pareja que altera todo el curso de tu vida, o experimentar una relación que parece escrita en las estrellas y imposible de olvidar.",
    },
    8: {
      en: "Fateful encounters arrive through intimacy, shared resources, or transformation. Unexpected events bring deep renewal. You may meet someone who strips away your defences and draws you into a transformative bond that changes you at the deepest level of your being.",
      it: "Incontri fatati arrivano attraverso intimità, risorse condivise o trasformazione. Eventi inaspettati portano un rinnovamento profondo. Puoi incontrare qualcuno che spoglia le tue difese e ti attira in un legame trasformativo che ti cambia al livello più profondo del tuo essere.",
      es: "Encuentros fatídicos llegan a través de la intimidad, los recursos compartidos o la transformación. Eventos inesperados traen una renovación profunda. Puedes conocer a alguien que despoja tus defensas y te atrae a un vínculo transformador que te cambia al nivel más profundo de tu ser.",
    },
    9: {
      en: "Fateful encounters come through travel, learning, or foreign connections. Unexpected meetings expand your horizons. You may meet a teacher, a foreigner, or a fellow seeker who opens your mind to a bigger world and changes the direction of your beliefs.",
      it: "Incontri fatati arrivano attraverso viaggi, apprendimento o connessioni straniere. Incontri inaspettati ampliano i tuoi orizzonti. Puoi incontrare un insegnante, uno straniero o un cercatore che ti apre la mente a un mondo più grande e cambia la direzione delle tue convinzioni.",
      es: "Encuentros fatídicos llegan a través de los viajes, el aprendizaje o las conexiones extranjeras. Encuentros inesperados expanden tus horizontes. Puedes conocer a un maestro, un extranjero o un buscador que te abra la mente a un mundo más grande y cambie la dirección de tus creencias.",
    },
    10: {
      en: "Fateful encounters shape your public role and direction. Unexpected events can redirect your calling and legacy. You may meet a mentor, a boss, or a public figure who opens a door to your life's work and sets you on the path you were always meant to walk.",
      it: "Incontri fatati modellano il tuo ruolo pubblico e la tua direzione. Eventi inaspettati possono ridirigere la tua vocazione e la tua eredità. Puoi incontrare un mentore, un capo o una figura pubblica che apre una porta all'opera della tua vita e ti mette sul cammino che eri sempre destinato a percorrere.",
      es: "Encuentros fatídicos dan forma a tu rol público y tu dirección. Eventos inesperados pueden redirigir tu vocación y tu legado. Puedes conocer a un mentor, un jefe o una figura pública que abra una puerta a la obra de tu vida y te ponga en el camino que siempre estuviste destinado a recorrer.",
    },
    11: {
      en: "Fateful encounters arrive through friends, groups, or shared ideals. Unexpected meetings can change your hopes and dreams. You may meet someone within a community or cause who becomes a pivotal friend and helps you articulate and pursue your highest aspirations.",
      it: "Incontri fatati arrivano attraverso amici, gruppi o ideali condivisi. Incontri inaspettati possono cambiare le tue speranze e i tuoi sogni. Puoi incontrare qualcuno dentro una comunità o una causa che diventa un amico cruciale e ti aiuta ad articolare e perseguire le tue aspirazioni più alte.",
      es: "Encuentros fatídicos llegan a través de amigos, grupos o ideales compartidos. Encuentros inesperados pueden cambiar tus esperanzas y tus sueños. Puedes conocer a alguien dentro de una comunidad o una causa que se convierte en un amigo pivotal y te ayuda a articular y perseguir tus aspiraciones más altas.",
    },
    12: {
      en: "Fateful encounters arrive from hidden or spiritual realms. Unexpected events in solitude can transform your inner world. You may meet someone in a retreat, a dream, or a moment of solitude who opens a gateway to the unseen and deepens your spiritual path immeasurably.",
      it: "Incontri fatati arrivano da regni nascosti o spirituali. Eventi inaspettati nella solitudine possono trasformare il tuo mondo interiore. Puoi incontrare qualcuno in un ritiro, in un sogno o in un momento di solitudine che apre un varco verso l'invisibile e approfondisce immeasurabilmente il tuo cammino spirituale.",
      es: "Encuentros fatídicos llegan desde reinos ocultos o espirituales. Eventos inesperados en la soledad pueden transformar tu mundo interior. Puedes conocer a alguien en un retiro, un sueño o un momento de soledad que abra una puerta a lo invisible y profundice tu camino espiritual de forma inconmensurable.",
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