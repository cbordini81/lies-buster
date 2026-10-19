// Shared house meanings for the Full Moon transit feature.
//
// Each house has:
//   - name: the life arena (short label)
//   - desc: what the house governs (used in the house-placement heading)
//   - fullMoon: the full-moon-in-this-house narrative — what culminates,
//     what's harvested, and what may release. Grounded in the standard
//     full-moon-as-harvest teaching (the seeds were sown ~six months
//     earlier at the new moon in this same house; the Sun stands opposite
//     the Moon across the chart) and the per-house full-moon themes.
//
// Used by both the house-placement card in FullMoonTransit.jsx and the
// narrative composer in fullMoonReading.js, so the two always agree.
// EN + IT + ES.

const HOUSE_MEANINGS = [
  { name: "Self & Identity", desc: "your sense of self, physical vitality, and the way you present to the world" },
  { name: "Values & Resources", desc: "your finances, personal possessions, and what you truly value" },
  { name: "Communication & Mind", desc: "your thinking, learning, close surroundings, and exchanges with siblings and neighbours" },
  { name: "Home & Roots", desc: "your family, ancestral foundations, and the private sanctuary of home" },
  { name: "Creativity & Joy", desc: "your self-expression, romance, play, and the children of your heart and mind" },
  { name: "Daily Rhythm & Health", desc: "your work routines, habits, body, and service to others" },
  { name: "Partnership & Bonds", desc: "your committed relationships, marriage, and one-to-one alliances" },
  { name: "Transformation & Intimacy", desc: "shared resources, deep intimacy, endings and rebirths, and what you merge with another" },
  { name: "Beliefs & Horizons", desc: "your worldview, higher learning, travel, and the search for meaning" },
  { name: "Calling & Reputation", desc: "your public role, career, and the legacy you are building in the world" },
  { name: "Community & Wishes", desc: "your friendships, hopes, and the collective circles you move within" },
  { name: "Solitude & the Unseen", desc: "your inner retreat, the unconscious, healing, and what is hidden or yet to be released" },
];

const HOUSE_MEANINGS_IT = [
  { name: "Sé e Identità", desc: "il tuo senso di sé, la vitalità fisica e il modo in cui ti presenti al mondo" },
  { name: "Valori e Risorse", desc: "le tue finanze, i beni personali e ciò che valorizzi davvero" },
  { name: "Comunicazione e Mente", desc: "il tuo pensiero, l'apprendimento, l'ambiente circostante e gli scambi con fratelli e vicini" },
  { name: "Casa e Radici", desc: "la tua famiglia, le fondamenta ancestrali e il santuario privato della casa" },
  { name: "Creatività e Gioia", desc: "la tua autoespressione, la romanità, il gioco e i figli del cuore e della mente" },
  { name: "Ritmo Quotidiano e Salute", desc: "le tue routine di lavoro, le abitudini, il corpo e il servizio agli altri" },
  { name: "Partnership e Legami", desc: "le tue relazioni impegnate, il matrimonio e le alleanze uno-a-uno" },
  { name: "Trasformazione e Intimità", desc: "le risorse condivise, l'intimità profonda, le fini e le rinascite, e ciò che fondi con un altro" },
  { name: "Credenze e Orizzonti", desc: "la tua visione del mondo, l'apprendimento superiore, i viaggi e la ricerca di significato" },
  { name: "Vocazione e Reputazione", desc: "il tuo ruolo pubblico, la carriera e l'eredità che stai costruendo nel mondo" },
  { name: "Comunità e Desideri", desc: "le tue amicizie, le speranze e i circoli collettivi in cui ti muovi" },
  { name: "Solitudine e l'Invisibile", desc: "il tuo ritiro interiore, l'inconscio, la guarigione e ciò che è nascosto o da rilasciare" },
];

const HOUSE_MEANINGS_ES = [
  { name: "Yo e Identidad", desc: "tu sentido de ti mismo, la vitalidad física y la forma en que te presentas al mundo" },
  { name: "Valores y Recursos", desc: "tus finanzas, las posesiones personales y lo que verdaderamente valoras" },
  { name: "Comunicación y Mente", desc: "tu pensamiento, aprendizaje, entorno cercano e intercambios con hermanos y vecinos" },
  { name: "Hogar y Raíces", desc: "tu familia, los cimientos ancestrales y el santuario privado del hogar" },
  { name: "Creatividad y Alegría", desc: "tu autoexpresión, el romance, el juego y los hijos de tu corazón y tu mente" },
  { name: "Ritmo Diario y Salud", desc: "tus rutinas de trabajo, los hábitos, el cuerpo y el servicio a los demás" },
  { name: "Pareja y Vínculos", desc: "tus relaciones comprometidas, el matrimonio y las alianzas uno a uno" },
  { name: "Transformación e Intimidad", desc: "los recursos compartidos, la intimidad profunda, los finales y renacimientos, y lo que fusionas con otro" },
  { name: "Creencias y Horizontes", desc: "tu visión del mundo, el aprendizaje superior, los viajes y la búsqueda de significado" },
  { name: "Vocación y Reputación", desc: "tu rol público, la carrera y el legado que estás construyendo en el mundo" },
  { name: "Comunidad y Deseos", desc: "tus amistades, las esperanzas y los círculos colectivos en los que te mueves" },
  { name: "Soledad y lo Invisible", desc: "tu retiro interior, el inconsciente, la sanación y lo que está oculto o por liberar" },
];

// Full-moon-in-this-house narratives — what culminates and what may release.
// Grounded in the full-moon-as-harvest teaching: the seeds were sown roughly
// six months earlier at the new moon in this same house, and the Sun now
// stands opposite the Moon across the chart, stretching you between two
// arenas. The next full moon in this same sign returns in about a year;
// roughly six months from now the full moon falls in the opposite sign,
// illuminating the opposite house and closing this axis.
const FULL_MOON_HOUSE = [
  // 1st
  "This full moon redefines the relationship you have been building with yourself since the new moon here. You have come through the cycle knowing yourself better — more centered, more selective, more confident in prioritising your own needs. What culminates is a clearer sense of who you are now, and the harvest is the self-respect to act on it. Something about the old way you presented yourself to the world is ready to be released.",
  // 2nd
  "This is a harvest of values and resources. What you began to build six months ago — your sense of self-worth, your finances, the tools and possessions that move you toward what you want — now shows its result. You may see a financial culmination, a shift in what you truly value, or the motivation to pursue your aims without letting criticism derail you. Release what costs more than it is worth to keep.",
  // 3rd
  "This full moon brings culmination in how you think, speak, and connect with the people closest in distance to you. A conversation, a piece of writing, or a realisation you have been working toward reaches clarity. Your self-expression feels more liberated. A sibling, neighbour, or local tie may be part of what comes to a head — and what is no longer worth saying can be let go.",
  // 4th
  "This is a harvest of home, family, and roots. The private foundation you have been tending since the new moon here now shows its strength — a deeper bond with family or chosen family, a settling into where and with whom you belong. For partnerships, this transit can confirm the trust you have built together. Something in the emotional basement of your life is ready to be seen and, where needed, released.",
  // 5th
  "This full moon is a harvest of joy and creative self-expression. What you began for love, art, play, or the children of your heart now bears fruit — and you are unafraid to shine. The people you meet now can be muses; for parents, this can bring a breakthrough in understanding a child. What culminates is pleasure and recognition; what releases is any shame around taking up space.",
  // 6th
  "This full moon brings the work you have been doing into the open, where it can be seen and assessed. Your health, habits, and daily routines come under the lantern — what you have neglected becomes plain, and what you have tended well begins to pay off. The harvest is a clearer understanding of what your body and your craft actually need from you. Release the routines that drain without giving back.",
  // 7th
  "This is a harvest of partnership. A relationship that began or deepened six months ago now reaches a turning point — a commitment made, a bond taken to the next level, or a connection that has run its course ready to close. You see clearly what you need from another person and what you are willing to give. This transit can also sharpen business alliances and the contracts that bind them.",
  // 8th
  "This full moon illuminates what is shared, hidden, and transforming — shared resources, intimacy, debts, and the things that have been gestating beneath the surface. Dreams may be vivid; you may be drawn into subjects that ask for patience and depth. What culminates is a release: an ending that makes room for a rebirth, a debt settled, a fear faced. Let what has been holding you back be composted into the next chapter.",
  // 9th
  "This is a harvest of meaning. The knowledge, belief, or study you began six months ago now culminates — a graduation, a publication, a long trip, or simply a worldview that has matured. You receive recognition for what you have learned and can now teach it forward. What releases is the old belief that has become too small for who you are becoming.",
  // 10th
  "This full moon brings your work into public view — a harvest of reputation, career, and the legacy you are building. Your efforts are recognised; you may receive praise, a promotion, or a clearer sense of your direction. Relationships at work or in your vocation strengthen. What culminates is visibility; what releases is any goal that no longer points toward the person you are now becoming.",
  // 11th
  "This is a harvest of friendship, hopes, and community. The circles you have been moving within now show their true shape — who belongs in your life going forward, and who has drifted. You become more emotionally intelligent about what is not working in a group or a friendship, and more willing to name it. A long-held wish may come true. Release the alliances that ask for less than you are worth.",
  // 12th
  "This full moon is a private harvest of the soul. What has been hidden — from others, and sometimes from yourself — now rises into the lantern. You learn to forgive and to be patient with yourself; you may quietly finish a project that no one else has seen. What culminates is healing and the courage to move forward with more power. This is the house of release: let what is finished, finish.",
];

const FULL_MOON_HOUSE_IT = [
  "Questo plenilunio ridefinisce la relazione che hai costruito con te stesso dal novilunio in questa casa. Sei uscito dal ciclo conoscendoti meglio — più centrato, più selettivo, più sicuro nel dare priorità ai tuoi bisogni. Ciò che culmina è un senso più chiaro di chi sei ora, e il raccolto è il rispetto di te necessario per agirne. Qualcosa del vecchio modo in cui ti presentavi al mondo è pronto a essere rilasciato.",
  "Questo è un raccolto di valori e risorse. Ciò che hai iniziato a costruire sei mesi fa — il tuo senso di valore, le tue finanze, gli strumenti e i beni che ti avvicinano a ciò che vuoi — ora mostra il suo risultato. Puoi vedere una culminazione finanziaria, un mutamento in ciò che valorizzi davvero, o la motivazione di perseguire i tuoi obiettivi senza farti deragliare dalle critiche. Rilascia ciò che costa più di quanto valga mantenere.",
  "Questo plenilunio porta culminazione in come pensi, parli e ti connetti con le persone più vicine a te. Una conversazione, uno scritto o una consapevolezza che andavi coltivando raggiunge chiarezza. La tua autoespressione si sente più libera. Un fratello, un vicino o un legame locale può far parte di ciò che viene a maturazione — e ciò che non vale più la pena di dire può essere lasciato andare.",
  "Questo è un raccolto di casa, famiglia e radici. Le fondamenta private che hai curato dal novilunio in questa casa ora mostrano la loro forza — un legame più profondo con la famiglia o la famiglia d'elezione, un radicarsi in dove e con chi appartieni. Per le partnership, questo transito può confermare la fiducia costruita insieme. Qualcosa nel seminterrato emotivo della tua vita è pronto a essere visto e, dove serve, rilasciato.",
  "Questo plenilunio è un raccolto di gioia e autoespressione creativa. Ciò che hai iniziato per amore, arte, gioco o per i figli del cuore ora dà frutto — e non temi di brillare. Le persone che incontri ora possono essere muse; per i genitori, questo può portare una svolta nella comprensione di un figlio. Ciò che culmina è piacere e riconoscimento; ciò che si rilascia è ogni vergogna nell'occupare spazio.",
  "Questo plenilunio porta il lavoro che stavi facendo allo scoperto, dove può essere visto e valutato. La tua salute, le abitudini e le routine quotidiane entrano sotto la lanterna — ciò che hai trascurato diventa evidente, e ciò che hai curato bene inizia a dare i suoi frutti. Il raccolto è una comprensione più chiara di ciò di cui il tuo corpo e il tuo mestiere hanno davvero bisogno. Rilascia le routine che prosciugano senza restituire.",
  "Questo è un raccolto di partnership. Una relazione iniziata o approfondita sei mesi fa ora raggiunge un punto di svolta — un impegno preso, un legame portato al livello successivo, o una connessione che ha esaurito il suo corso pronta a chiudersi. Vedi chiaramente ciò di cui hai bisogno da un'altra persona e ciò che sei disposto a dare. Questo transito può anche affilare le alleanze di lavoro e i contratti che le legano.",
  "Questo plenilunio illumina ciò che è condiviso, nascosto e in trasformazione — risorse condivise, intimità, debiti e ciò che è maturato sotto la superficie. I sogni possono essere vividi; puoi essere attratto da argomenti che chiedono pazienza e profondità. Ciò che culmina è un rilascio: una fine che fa spazio a una rinascita, un debito saldato, una paura affrontata. Lascia che ciò che ti tratteneva sia compostato nel prossimo capitolo.",
  "Questo è un raccolto di significato. La conoscenza, la credenza o lo studio che hai iniziato sei mesi fa ora culminano — una laurea, una pubblicazione, un lungo viaggio, o semplicemente una visione del mondo maturata. Ricevi riconoscimento per ciò che hai imparato e ora puoi insegnarlo. Ciò che si rilascia è la vecchia credenza diventata troppo piccola per chi stai diventando.",
  "Questo plenilunio porta il tuo lavoro alla vista pubblica — un raccolto di reputazione, carriera e dell'eredità che stai costruendo. I tuoi sforzi sono riconosciuti; puoi ricevere elogi, una promozione, o un senso più chiaro della tua direzione. Le relazioni al lavoro o nella tua vocazione si rafforzano. Ciò che culmina è visibilità; ciò che si rilascia è ogni obiettivo che non punta più alla persona che sei ora.",
  "Questo è un raccolto di amicizia, speranze e comunità. I circoli in cui ti muovevi ora mostrano la loro vera forma — chi appartiene alla tua vita da qui in poi, e chi si è allontanato. Diventi più emotivamente intelligente su ciò che non funziona in un gruppo o in un'amicizia, e più disposto a nominarlo. Un desiderio a lungo coltivato può avverarsi. Rilascia le alleanze che chiedono meno di quanto vali.",
  "Questo plenilunio è un raccolto privato dell'anima. Ciò che era nascosto — agli altri, e talvolta a te stesso — ora sale sotto la lanterna. Impari a perdonare e a essere paziente con te stesso; puoi finire in silenzio un progetto che nessun altro ha visto. Ciò che culmina è la guarigione e il coraggio di andare avanti con più forza. Questa è la casa del rilascio: lascia che ciò che è finito, finisca.",
];

const FULL_MOON_HOUSE_ES = [
  "Este plenilunio redefine la relación que has construido contigo mismo desde la luna nueva en esta casa. Has atravesado el ciclo conociéndote mejor — más centrado, más selectivo, más seguro al priorizar tus propias necesidades. Lo que culmina es un sentido más claro de quién eres ahora, y la cosecha es el respeto por ti mismo necesario para actuar en consecuencia. Algo de la vieja forma en que te presentabas al mundo está listo para liberarse.",
  "Esta es una cosecha de valores y recursos. Lo que empezaste a construir hace seis meses — tu sentido de valía, tus finanzas, las herramientas y posesiones que te acercan a lo que quieres — ahora muestra su resultado. Puedes ver una culminación financiera, un cambio en lo que verdaderamente valoras, o la motivación para perseguir tus metas sin dejar que la crítica te descarrile. Libera lo que cuesta más de lo que vale mantener.",
  "Este plenilunio trae culminación en cómo piensas, hablas y te conectas con las personas más cercanas a ti. Una conversación, un escrito o una comprensión que venías cultivando alcanza claridad. Tu autoexpresión se siente más libre. Un hermano, un vecino o un vínculo local puede ser parte de lo que llega a su punto culminante — y lo que ya no vale la pena decir puede soltarse.",
  "Esta es una cosecha de hogar, familia y raíces. Los cimientos privados que has cuidado desde la luna nueva en esta casa ahora muestran su fuerza — un vínculo más profundo con la familia o la familia elegida, un arraigo en dónde y con quién perteneces. Para las parejas, este tránsito puede confirmar la confianza que han construido juntos. Algo en el sótano emocional de tu vida está listo para verse y, donde haga falta, liberarse.",
  "Este plenilunio es una cosecha de alegría y autoexpresión creativa. Lo que empezaste por amor, arte, juego o por los hijos del corazón ahora da fruto — y no temes brillar. Las personas que conoces ahora pueden ser musas; para los padres, esto puede traer un avance en la comprensión de un hijo. Lo que culmina es placer y reconocimiento; lo que se libera es cualquier vergüenza por ocupar espacio.",
  "Este plenilunio saca a la luz el trabajo que venías haciendo, donde puede verse y evaluarse. Tu salud, tus hábitos y tus rutinas diarias entran bajo la linterna — lo que descuidaste se hace evidente, y lo que cuidaste bien empieza a dar sus frutos. La cosecha es una comprensión más clara de lo que tu cuerpo y tu oficio realmente necesitan de ti. Libera las rutinas que drenan sin devolver.",
  "Esta es una cosecha de pareja. Una relación que empezó o se profundizó hace seis meses ahora alcanza un punto de inflexión — un compromiso asumido, un vínculo llevado al siguiente nivel, o una conexión que ha recorrido su curso lista para cerrarse. Ves con claridad lo que necesitas de otra persona y lo que estás dispuesto a dar. Este tránsito también puede afinar las alianzas laborales y los contratos que las unen.",
  "Este plenilunio ilumina lo compartido, lo oculto y lo que se transforma — recursos compartidos, intimidad, deudas y lo que ha gestado bajo la superficie. Los sueños pueden ser vívidos; puedes sentirte atraído por temas que piden paciencia y profundidad. Lo que culmina es una liberación: un final que hace espacio a un renacimiento, una deuda saldada, un miedo enfrentado. Deja que lo que te retenía se composte en el próximo capítulo.",
  "Esta es una cosecha de significado. El conocimiento, la creencia o el estudio que empezaste hace seis meses ahora culmina — una graduación, una publicación, un viaje largo, o simplemente una visión del mundo madurada. Recibes reconocimiento por lo que has aprendido y ya puedes enseñarlo. Lo que se libera es la vieja creencia que se ha vuelto demasiado pequeña para quien estás llegando a ser.",
  "Este plenilunio pone tu trabajo a la vista pública — una cosecha de reputación, carrera y del legado que estás construyendo. Tus esfuerzos son reconocidos; puedes recibir elogios, un ascenso, o un sentido más claro de tu dirección. Las relaciones en el trabajo o en tu vocación se fortalecen. Lo que culmina es visibilidad; lo que se libera es cualquier meta que ya no apunta a la persona que eres ahora.",
  "Esta es una cosecha de amistad, esperanzas y comunidad. Los círculos en los que te movías ahora muestran su verdadera forma — quién pertenece a tu vida de aquí en adelante, y quién se ha distanciado. Te vuelves más emocionalmente inteligente sobre lo que no funciona en un grupo o una amistad, y más dispuesto a nombrarlo. Un deseo mucho tiempo acariciado puede hacerse realidad. Libera las alianzas que piden menos de lo que vales.",
  "Este plenilunio es una cosecha privada del alma. Lo que estaba oculto — a los demás, y a veces a ti mismo — ahora sube a la linterna. Aprendes a perdonar y a ser paciente contigo mismo; puedes terminar en silencio un proyecto que nadie más ha visto. Lo que culmina es la sanación y el coraje de avanzar con más fuerza. Esta es la casa de la liberación: deja que lo que terminó, termine.",
];

export function fullMoonHouseMeaning(house, lang) {
  const idx = (house || 1) - 1;
  if (lang === "it") {
    const base = HOUSE_MEANINGS_IT[idx] || HOUSE_MEANINGS_IT[0];
    return { ...base, fullMoon: FULL_MOON_HOUSE_IT[idx] || FULL_MOON_HOUSE_IT[0] };
  }
  if (lang === "es") {
    const base = HOUSE_MEANINGS_ES[idx] || HOUSE_MEANINGS_ES[0];
    return { ...base, fullMoon: FULL_MOON_HOUSE_ES[idx] || FULL_MOON_HOUSE_ES[0] };
  }
  const base = HOUSE_MEANINGS[idx] || HOUSE_MEANINGS[0];
  return { ...base, fullMoon: FULL_MOON_HOUSE[idx] || FULL_MOON_HOUSE[0] };
}