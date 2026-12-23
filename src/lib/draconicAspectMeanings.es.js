// Traducciones en español para las interpretaciones de aspectos dracónicos.
// Refleja la estructura de draconicAspectMeanings.it.js para que explainDraconicAspect
// pueda ramificar por idioma sin duplicar la lógica de composición.
import { SUPPLEMENT_PLANETS_ES } from "@/lib/draconicAspects/supplementPlanets.es";
import { SUPPLEMENT_ANGLES_ES } from "@/lib/draconicAspects/supplementAngles.es";
import { weaveDraconicAspect } from "@/lib/draconicAspects/weave";

export const ASPECT_TYPE_MEANINGS_ES = {
  conjunction: { label: "Conjunción", glyph: "☌" },
  opposition: { label: "Oposición", glyph: "☍" },
  trine: { label: "Trígono", glyph: "△" },
  square: { label: "Cuadrado", glyph: "□" },
  sextile: { label: "Sextil", glyph: "⚹" },
};

export const DRACONIC_BODY_ES = {
  Sun: "la chispa eterna del alma — la luz que llevabas antes de esta vida y llevarás después",
  Moon: "el cuerpo de memoria del alma — la impronta emocional de vidas ya vividas, la nostalgia que el alma recuerda",
  Mercury: "la voz del alma a través de las vidas — cómo la esencia aprendió a nombrar lo que vivió",
  Venus: "el modo de amar del alma — el amor que trasciende un solo cuerpo, los valores que la esencia custodia",
  Mars: "la voluntad y el coraje del alma — el impulso que condujo a la esencia a través de muchos umbrales",
  Jupiter: "la fe y el sentido del alma — la sabiduría recogida en el largo camino",
  Saturn: "el trabajo inconcluso del alma — las estructuras, las deudas y las disciplinas que la esencia eligió llevar",
  Uranus: "el relámpago del alma — los despertares repentinos que han roto las viejas formas a través de las vidas",
  Neptune: "el sueño del alma — la nostalgia de disolverse en la fuente, la memoria mística de la unidad",
  Pluto: "la muerte y renacimiento del alma — las transformaciones profundas que han reforgiado a la esencia una y otra vez",
  NorthNode: "la verdadera dirección del alma — la lección hacia la que la esencia tiende, ahora anclada a 0° Aries, el punto de origen",
  Vertex: "la puerta del destino del alma — donde el destino ha llegado repetidamente sin ser invitado a lo largo del camino",
  Ascendant: "el umbral elegido por el alma — el modo en que la esencia eligió entrar en esta vida",
  Descendant: "el espejo del alma — los vínculos que la esencia vino a encontrar y por los que vino a ser encontrada",
  Midheaven: "la vocación del alma — la obra que la esencia se comprometió a ofrecer al mundo",
  IC: "la raíz del alma — la fundación íntima, la memoria ancestral bajo esta vida",
  Pallas: "la sabiduría estratégica del alma — el reconocimiento de patrones y la inteligencia creativa llevada a través de las vidas",
  Juno: "los contratos sagrados del alma — los patrones de compromiso y los vínculos de pareja tejidos a través de muchas vidas",
  Amor: "la capacidad del alma para amar incondicionalmente — el amor que trasciende el ego y las circunstancias",
  Destinn: "el destino del alma — los eventos fatados y los puntos de inflexión planificados escritos en el camino",
  Valentine: "la devoción romántica del alma — el compromiso más profundo del corazón y el amor por el que vale la pena sacrificarse",
  Karma: "el libro kármico del alma — las deudas y los créditos, la causa y el efecto tejidos en cada elección",
  Aura: "la atmósfera del alma — el campo energético que la esencia lleva a través de las vidas, la vibración que emite antes de hablar o actuar, la sensación que deja en cada habitación en la que ha entrado",
};

export const DRACONIC_GEOMETRY_ES = {
  conjunction: "En la carta dracónica, una conjunción funde dos fuerzas del alma en una sola corriente — se mueven juntas, inseparables, como un solo hilo de la esencia.",
  opposition: "En la carta dracónica, una oposición es una tensión del alma llevada a través de las vidas — dos corrientes que se completan y se desafían, un equilibrio que la esencia aún está aprendiendo a sostener.",
  trine: "En la carta dracónica, un trígono es un don que el alma ya ganó — una armonía que fluye sin esfuerzo, una gracia llevada adelante del trabajo hecho antes.",
  square: "En la carta dracónica, un cuadrado es un nudo kármico — una tensión que el alma eligió desatar, la fricción en la que el crecimiento se forja.",
  sextile: "En la carta dracónica, un sextil es un don sutil del alma — una oportunidad que pide ser tomada, una invitación gentil del pasado de la esencia misma.",
};

const KEY_ES = {
  ...SUPPLEMENT_PLANETS_ES,
  ...SUPPLEMENT_ANGLES_ES,
  "Sun|Moon": [
    "La luz y la memoria del alma se mueven como una sola — tu esencia sabe lo que siente y siente lo que sabe. A través de las vidas, la chispa y la nostalgia nunca han estado separadas.",
    "La chispa del alma tira contra su propia memoria — una tensión entre la luz que llevas y la impronta emocional con la que entraste. La lección es dejar que cada una informe a la otra sin que una devore a la otra.",
    "Un don ganado hace tiempo: la luz y la memoria de tu esencia fluyen juntas en gracia. Entraste ya entero, en este aspecto.",
    "Un nudo kármico entre quien el alma sabe que es y lo que recuerda necesitar. La fricción es el trabajo — la integración es la recompensa.",
    "Una invitación sutil a dejar que la luz del alma caliente su propia memoria, a dejar que la esencia recuerde por qué eligió brillar.",
  ],
  "Sun|Venus": [
    "El núcleo del alma y su modo de amar son una sola corriente — tu esencia ama mientras brilla y brilla mientras ama. El corazón y la identidad nunca han estado separados en el diseño del alma.",
    "La chispa del alma tira contra su nostalgia de belleza y unión — una tensión entre ser y amar que la esencia está aprendiendo a sostener.",
    "Un don del alma: la luz y el amor de tu esencia fluyen en gracia natural. El amor entró con facilidad, una armonía que el alma ya confía.",
    "Un nudo kármico entre quien el alma es y lo que ama. La fricción pide a la esencia que afine su amor a través de su verdad.",
    "Una invitación gentil a dejar que el amor y la luz del alma se reconozcan, a dejar que la belleza sirva al verdadero propósito de la esencia.",
  ],
  "Sun|Saturn": [
    "La chispa del alma y su peso elegido se mueven juntos — tu esencia lleva una carga que aceptó sostener, y la luz y la carga son una misma cosa. Esta es la disciplina del alma, elegida antes de esta vida.",
    "La luz del alma tira contra su propia estructura — una tensión entre la libertad de la esencia y los límites en los que vino a operar.",
    "Un don ganado a través de muchas vidas: la luz y la disciplina de tu esencia se sostienen mutuamente en gracia. La estructura sostiene sin oscurecer la chispa.",
    "Un nudo kármico entre la vitalidad del alma y la carga que lleva. La fricción es la lección — la esencia está aprendiendo que el peso se puede llevar sin apagar la luz.",
    "Una invitación sutil a dejar que la disciplina del alma sirva a su luz, a dejar que la estructura elegida por la esencia se convierta en un vaso en vez de una jaula.",
  ],
  "Sun|NorthNode": [
    "La luz del alma posa en su verdadera dirección — la chispa y el camino kármico de tu esencia son una misma cosa. Entraste ya orientado hacia la lección; la identidad sirve a la dirección.",
    "La chispa del alma tira contra su propia evolución — una tensión entre quien la esencia ha sido y quien está siendo. El viejo ser y la nueva dirección se enfrentan.",
    "Un don profundo: la luz de tu esencia fluye en gracia hacia su propósito anímico. El camino parece iluminado desde dentro.",
    "Un nudo kármico entre la identidad del alma y su dirección. La fricción es el trabajo del devenir — la esencia está aprendiendo a dejar que el viejo ser sea remodelado por el nuevo camino.",
    "Una invitación gentil a dejar que la chispa del alma ilumine su propia dirección, a dejar que la esencia elija su evolución conscientemente.",
  ],
  "Moon|Venus": [
    "La memoria del alma y su modo de amar son una sola corriente — tu esencia ama desde la profundidad de lo que recuerda. La nostalgia del corazón y la impronta del alma se mueven juntas.",
    "La memoria del alma tira contra su nostalgia de belleza — una tensión entre lo que la esencia recuerda necesitar y lo que busca en el amor.",
    "Un don del alma: la memoria emocional y el amor de tu esencia fluyen en armonía natural. La ternura entró con facilidad.",
    "Un nudo kármico entre las viejas heridas del alma y su capacidad de amar. La fricción pide a la esencia que ame a través de la memoria, no alrededor de ella.",
    "Una invitación sutil a dejar que el amor del alma suavice su propia memoria, a dejar que la belleza consuele lo que la esencia recuerda.",
  ],
  "Moon|Saturn": [
    "La memoria del alma y su peso elegido se mueven juntos — tu esencia lleva una carga emocional que aceptó sostener. La nostalgia y el límite son un solo hilo.",
    "La memoria del alma tira contra su propia estructura — una tensión entre lo que la esencia siente y la disciplina que vino a aprender.",
    "Un don ganado a través de vidas duras: la memoria emocional y la disciplina de tu esencia se sostienen mutuamente. La estructura sostiene el sentimiento sin aplastarlo.",
    "Un nudo kármico entre las viejas besoins del alma y la responsabilidad que lleva. La fricción es la lección — la esencia está aprendiendo que los sentimientos pueden ser honrados dentro de la estructura.",
    "Una invitación gentil a dejar que la disciplina del alma proteja su memoria, a dejar que la carga se convierta en un contenedor en vez de un muro.",
  ],
  "Moon|NorthNode": [
    "La memoria del alma posa en su verdadera dirección — la impronta emocional y el camino kármico de tu esencia son una misma cosa. Entraste ya sintiendo hacia la lección.",
    "La memoria del alma tira contra su propia evolución — una tensión entre lo que la esencia recuerda ser y quien está siendo. El viejo sentimiento y la nueva dirección se enfrentan.",
    "Un don profundo: la memoria de tu esencia fluye en gracia hacia su propósito anímico. El camino parece emocionalmente familiar y correcto.",
    "Un nudo kármico entre los viejos patrones emocionales del alma y su dirección. La fricción es el trabajo de dejar que el sentimiento evolucione con el camino.",
    "Una invitación gentil a dejar que la memoria del alma informe su dirección, a dejar que la esencia sienta su camino hacia la lección.",
  ],
  "Venus|Mars": [
    "El amor y la voluntad del alma son una sola corriente — tu esencia persigue lo que ama y ama lo que persigue. Deseo y valor nunca han estado separados en el diseño del alma.",
    "El amor del alma tira contra su propio impulso — una tensión entre lo que la esencia aprecia y lo que quiere conquistar. La lección es el equilibrio entre recibir y perseguir.",
    "Un don del alma: el amor y la voluntad de tu esencia fluyen en armonía natural. Pasión y ternura se sostienen mutuamente.",
    "Un nudo kármico entre el modo de amar y el modo de afirmarse del alma. La fricción pide a la esencia que deje que el deseo sirva al amor, no lo sobrepase.",
    "Una invitación gentil a dejar que la voluntad y el amor del alma se reconozcan, a dejar que pasión y ternura se muevan juntas.",
  ],
  "Mars|Saturn": [
    "La voluntad del alma y su peso elegido se mueven juntos — el impulso de tu esencia es modelado por la disciplina que aceptó llevar. El fuego y la estructura son un solo hilo.",
    "El impulso del alma tira contra sus propios límites — una tensión entre lo que la esencia quiere hacer y lo que vino a hacer con cuidado.",
    "Un don ganado a través de vidas duras: la voluntad y la disciplina de tu esencia se sostienen mutuamente. El fuego arde constante dentro de la estructura.",
    "Un nudo kármico entre la asertividad del alma y su responsabilidad. La fricción es la lección — la esencia está aprendiendo que el coraje puede vivir dentro de la paciencia.",
    "Una invitación gentil a dejar que la disciplina del alma dirija su fuego, a dejar que la estructura se convierta en un canal en vez de una presa.",
  ],
  "Jupiter|Saturn": [
    "La fe del alma y su estructura elegida se mueven juntas — el crecimiento de tu esencia es modelado por la disciplina que lleva. Expansión y límite son un solo hilo.",
    "La fe del alma tira contra sus propios límites — una tensión entre lo que la esencia cree posible y lo que vino a construir con cuidado.",
    "Un don ganado a través de las vidas: la fe y la disciplina de tu esencia se sostienen mutuamente. El crecimiento es constante y enraizado.",
    "Un nudo kármico entre la esperanza del alma y su responsabilidad. La fricción pide a la esencia que construya su fe en forma.",
    "Una invitación gentil a dejar que la estructura del alma sostenga su fe, a dejar que la disciplina se convierta en un vaso para la expansión.",
  ],
  "Saturn|NorthNode": [
    "El peso elegido por el alma posa en su verdadera dirección — la disciplina y el camino kármico de tu esencia son una misma cosa. El trabajo que viniste a hacer es el camino mismo.",
    "La estructura del alma tira contra su propia evolución — una tensión entre los límites que la esencia eligió y el crecimiento que busca.",
    "Un don profundo: la disciplina de tu esencia fluye en gracia hacia su propósito anímico. El trabajo parece significativo y dirigido.",
    "Un nudo kármico entre las viejas responsabilidades del alma y su nueva dirección. La fricción es el trabajo de dejar que la estructura sirva al devenir.",
    "Una invitación gentil a dejar que la disciplina del alma siga su dirección, a dejar que la carga se convierta en el camino en vez de bloquearlo.",
  ],
  "Sun|Vertex": [
    "La chispa del alma posa en su puerta del destino — la luz de tu esencia y sus encuentros destinados son una misma cosa. El destino llega a través de quien eres más verdaderamente.",
    "La chispa del alma tira contra su propio destino — una tensión entre la voluntad de la esencia y los encuentros que no puede controlar.",
    "Un don del destino: la luz de tu esencia fluye en gracia hacia sus encuentros fatados. Las personas correctas llegan a través de tu ser más verdadero.",
    "Un nudo kármico entre la identidad del alma y su destino. La fricción pide a la esencia que encuentre el destino como a sí misma, no como quien finge ser.",
    "Una invitación gentil a dejar que la luz del alma abra su puerta del destino, a dejar que la esencia sea encontrada por lo que verdaderamente es.",
  ],
  "Moon|Vertex": [
    "La memoria del alma posa en su puerta del destino — la impronta emocional de tu esencia y sus encuentros destinados son una misma cosa. El destino llega a través de lo que recuerdas haber sentido.",
    "La memoria del alma tira contra su propio destino — una tensión entre lo que la esencia recuerda necesitar y los encuentros que no puede controlar.",
    "Un don del destino: la memoria de tu esencia fluye en gracia hacia sus encuentros fatados. Los vínculos correctos llegan a través de lo que tu alma ya conoce.",
    "Un nudo kármico entre los viejos sentimientos del alma y su destino. La fricción pide a la esencia que encuentre el destino con el corazón abierto, no defendido.",
    "Una invitación gentil a dejar que la memoria del alma abra su puerta del destino, a dejar que la esencia sea encontrada a través de lo que verdaderamente siente.",
  ],
  "Venus|NorthNode": [
    "En la carta dracónica, Venus es el modo de amar del alma — el amor que trasciende un solo cuerpo, los valores y afectos que la esencia custodia — y el Nodo Norte es la verdadera dirección del alma, la lección hacia la que la esencia tiende en esta vida. Cuando estos dos están conjuntos, tu capacidad de amar y tu camino kármico están fundidos a nivel anímico: entraste en esta vida ya amando hacia tu propósito, y tu modo de relacionarte es inseparable de hacia dónde tu alma va. Esta es una de las posiciones dracónicas más significativas porque Venus describe lo que el alma valora y cómo se conecta, y el Nodo Norte describe lo que el alma vino a aprender — cuando están conjuntos, la lección y el amor son la misma cosa. En términos prácticos, tus relaciones no están separadas de tu crecimiento; son el vehículo para ello. Probablemente descubres que las personas que amas y los valores que custodias señalan naturalmente tu límite evolutivo — amar bien y crecer no son dos actividades diferentes sino una sola. A través de las vidas, el alma ha alineado su corazón con su dirección, y se ve en cuán naturalmente tus afectos sostienen tu devenir. El trabajo es confiar en esta fusión y dejar que tu amor te guíe hacia la lección en vez de usarlo como refugio del crecimiento. Un ejemplo concreto: puedes sentirte atraído por parejas y caminos creativos que te realizan y al mismo tiempo te desafían a convertirte en más de quien estás destinado a ser — esa coherencia entre lo que amas y hacia dónde vas es el don de este aspecto, y debe ser honrada en vez de puesta en duda.",
    "En la carta dracónica, Venus es el modo de amar del alma y el Nodo Norte es la verdadera dirección del alma. Cuando estos dos están en oposición, tu esencia lleva una tensión de toda la vida entre lo que amas y valoras — los afectos y los modelos relacionales que tu alma recuerda — y el camino kármico que estás llamado a recorrer en esta vida. Esta es una posición profundamente significativa porque pone la herencia de tu corazón directamente frente a tu evolución anímica, y la atracción entre los dos es magnética y de toda la vida. Puedes sentir que tus viejos patrones de amor — los tipos de relaciones y valores que te parecen familiares y seguros — te alejan del crecimiento que tu alma requiere, mientras que tu dirección kármica te pide que ames de maneras que te resultan poco familiares e incómodas. Un ejemplo concreto: estás atraído por un cierto tipo de pareja o dinámica relacional porque hace eco de lo que tu alma ya conoce, pero tu Nodo Norte te pide desarrollar una manera completamente diferente de relacionarte — tal vez pasando de la dependencia a la autonomía, del complacencia a la autenticidad, o de la seguridad a la vulnerabilidad — y los dos no se acuerdan fácilmente. La lección, llevada a través de las vidas, no es abandonar tu naturaleza amorosa sino dejarla evolucionar con tu camino: dejar que el viejo amor informe la nueva dirección en vez de bloquearla, dejar que tus valores crezcan con tu propósito en vez de quedarse congelados en lo que es familiar. La oposición es el currículo de aprender que el verdadero amor incluye el verdadero crecimiento — el alma está aprendiendo que amar bien y evolucionar no son opuestos sino compañeros, y la recompensa es una manera de amar que es a la vez profundamente sentida y profundamente viva.",
    "En la carta dracónica, Venus es el modo de amar del alma y el Nodo Norte es la verdadera dirección del alma. Cuando estos dos están en trígono, tu esencia entró en esta vida con un don profundo ganado a través de muchas vidas de alineación entre corazón y propósito: tu capacidad de amar y tu camino kármico fluyen juntos en armonía natural, y tu modo de relacionarse sostiene naturalmente la dirección en la que tu alma está creciendo. Esta es una de las posiciones dracónicas más graciosas porque significa que tus relaciones, tus valores y tu sentido estético ya están orientados hacia tu lección evolutiva — no tienes que elegir entre seguir tu corazón y seguir tu camino porque apuntan en la misma dirección. En términos prácticos, las personas que amas y las cosas que valoras te atraen naturalmente hacia tu crecimiento en vez de alejarte de él. Probablemente descubres que cuando sigues lo que genuinamente amas y valoras, terminas exactamente donde tu alma necesita estar — amar bien y evolucionar no son dos luchas separadas sino una sola corriente sin esfuerzo. Esta es una gracia llevada adelante del trabajo hecho en vidas anteriores, donde el alma aprendió a dejar que su corazón sirviera a su dirección. El don es que esta coherencia fluye sin esfuerzo; el trabajo es apreciarla, confiar en ella, y no darla por sentada o dejar que el miedo te aleje de lo que amas. Un ejemplo concreto: las relaciones y búsquedas creativas que te parecen más naturales y gozosas son también las que te ayudan a convertirte en quien estás destinado a ser — esa alineación entre tu amor y tu propósito es el trígono en acción, y debe ser confiado en vez de dudado.",
    "En la carta dracónica, Venus es el modo de amar del alma — los valores, afectos y modelos relacionales que tu esencia lleva — y el Nodo Norte es la verdadera dirección del alma, la lección que viniste aquí a aprender. Cuando estos dos están en cuadrado, tu esencia eligió esta vida como aula para la integración de amor y crecimiento: tus viejos patrones de amor y tu dirección kármica están en ángulo recto, creando una fricción de toda la vida entre lo que es cómodo en el amor y lo que tu alma te pide que te conviertas. Esta es una posición profundamente significativa y desafiante porque pone la herencia de tu corazón en directa tensión con tu límite evolutivo. Puedes sentir que la manera en que amas naturalmente — las dinámicas relacionales, los valores, las preferencias estéticas que tu alma recuerda — está en conflicto activo con el crecimiento que tu Nodo Norte exige. Un ejemplo concreto: tu alma recuerda un patrón de amor sacrificante o de complacencia que te parece familiar y seguro, pero tu dirección kármica te pide aprender la autoestima, los límites y la expresión auténtica, y cada vez que recurres al viejo patrón sientes la fricción de alejarte de tu camino. El cuadrado no es un castigo sino un currículo — el alma deliberadamente eligió esta tensión porque la integración es la lección, y la recompensa es una manera de amar más consciente y más evolucionada de lo que el viejo patrón o la nueva dirección por sí solos podrían proporcionar. El trabajo es dejar de elegir entre amar a la vieja manera y crecer a la nueva, y en cambio dejar que tu amor evolucione con tu camino: practicar una manera de relacionarte que honre tanto la historia de tu corazón como el futuro de tu alma, donde el amor se convierte en el vehículo para el crecimiento en vez del refugio de él.",
    "En la carta dracónica, Venus es el modo de amar del alma y el Nodo Norte es la verdadera dirección del alma. Cuando estos dos están en sextil, tu esencia entró en esta vida con un don sutil y accesible: tu capacidad de amar y tu camino kármico están en diálogo gentil, y aunque no están alineados automáticamente como en el trígono, están disponibles el uno al otro cuando eliges conscientemente involucrarlos. Esta es una posición significativa porque ofrece una oportunidad real — tus relaciones y tus valores pueden sostener activamente el crecimiento de tu alma, pero no ocurre automáticamente; tienes que recoger la invitación. En términos prácticos, puedes traer tu amor a la alineación con tu propósito cuando eliges conscientemente hacerlo, pero si no haces esa elección, tu corazón y tu camino pueden operar en vías separadas. Un ejemplo concreto: antes de entrar en una relación o comprometerte con un camino creativo, puedes pausarte y preguntarte '¿esto sostiene a quien estoy siendo, o me tira hacia atrás a quien he sido?' y tu amor será informado por tu dirección — pero si no haces esa pausa, puedes amar desde viejos patrones que no sirven a tu crecimiento. El sextil es una invitación gentil del pasado de tu propia alma — una oportunidad de dejar que tu amor siga tu dirección, de dejar que tu manera de relacionarse se convierta en una expresión consciente de tu camino kármico en vez de una repetición inconsciente de viejos patrones. El trabajo es traer conscientemente tu corazón y tu propósito al diálogo: cuando recuerdas verificar si tu amor está sirviendo a tu crecimiento, la alineación está ahí; cuando olvidas, puedes descubrir que tus relaciones y tu evolución se mueven en direcciones diferentes. Este es un aspecto de apoyo — la armonía entre amor y propósito está disponible, solo pide ser elegida.",
  ],
  "Sun|Ascendant": [
    "La chispa del alma y su umbral elegido son una misma cosa — tu esencia entró en esta vida ya brillando en el modo que pretendía. La identidad y la entrada se alinean.",
    "La chispa del alma tira contra su propia máscara — una tensión entre quien la esencia verdaderamente es y cómo eligió entrar en esta vida.",
    "Un don de encarnación: la luz y la entrada elegida de tu esencia fluyen en gracia. Entraste ya siendo visto por como eres.",
    "Un nudo kármico entre la identidad del alma y su umbral elegido. La fricción pide a la esencia que entre como sí misma, no como compromiso.",
    "Una invitación gentil a dejar que la luz del alma brille a través de su umbral elegido, a dejar que la esencia sea encontrada por como verdaderamente es.",
  ],
  "Moon|Ascendant": [
    "La memoria del alma y su umbral elegido son una misma cosa — tu esencia entró en esta vida ya sintiendo en el modo que pretendía. La impronta emocional y la entrada se alinean.",
    "La memoria del alma tira contra su propia máscara — una tensión entre lo que la esencia recuerda sentir y cómo eligió entrar.",
    "Un don de encarnación: la memoria y la entrada elegida de tu esencia fluyen en gracia. Entraste ya sintiéndote en casa en el umbral.",
    "Un nudo kármico entre los viejos sentimientos del alma y su umbral elegido. La fricción pide a la esencia que entre con sus verdaderos sentimientos, no con una fachada.",
    "Una invitación gentil a dejar que la memoria del alma suavice su umbral elegido, a dejar que la esencia entre a través de lo que verdaderamente siente.",
  ],
  "Sun|Midheaven": [
    "La chispa del alma y su vocación son una misma cosa — la luz de tu esencia y la obra que se comprometió a ofrecer se alinean. La identidad sirve a la vocación.",
    "La chispa del alma tira contra su propia vocación — una tensión entre quien la esencia es y lo que vino a hacer en el mundo.",
    "Un don de encarnación: la luz y la vocación de tu esencia fluyen en gracia. Entraste ya orientado hacia la obra de tu vida.",
    "Un nudo kármico entre la identidad del alma y su vocación. La fricción pide a la esencia que deje que la obra exprese el verdadero ser.",
    "Una invitación gentil a dejar que la luz del alma ilumine su vocación, a dejar que la esencia ofrezca quien verdaderamente es al mundo.",
  ],
  "Moon|Midheaven": [
    "La memoria del alma y su vocación son una misma cosa — la impronta emocional de tu esencia y la obra que se comprometió a ofrecer se alinean. El sentimiento sirve a la vocación.",
    "La memoria del alma tira contra su propia vocación — una tensión entre lo que la esencia recuerda necesitar y lo que vino a hacer.",
    "Un don de encarnación: la memoria y la vocación de tu esencia fluyen en gracia. Entraste ya sintiendo hacia la obra de tu vida.",
    "Un nudo kármico entre los viejos sentimientos del alma y su vocación. La fricción pide a la esencia que deje que la obra lleve el verdadero sentimiento.",
    "Una invitación gentil a dejar que la memoria del alma informe su vocación, a dejar que la esencia sienta su camino hacia la obra de su vida.",
  ],
  "NorthNode|Vertex": [
    "La verdadera dirección del alma posa en su puerta del destino — el camino kármico de tu esencia y sus encuentros destinados son una misma cosa. El destino llega a lo largo de la lección.",
    "La dirección del alma tira contra su propio destino — una tensión entre el camino que la esencia eligió y los encuentros que no puede controlar.",
    "Un don profundo: la dirección de tu esencia fluye en gracia hacia sus encuentros fatados. Las personas correctas llegan a lo largo del camino.",
    "Un nudo kármico entre el camino del alma y su destino. La fricción pide a la esencia que encuentre el destino en el camino, no en su lugar.",
    "Una invitación gentil a dejar que la dirección del alma abra su puerta del destino, a dejar que la esencia sea encontrada a lo largo de la lección.",
  ],
  "Venus|Vertex": [
    "El amor del alma posa en su puerta del destino — el modo de amar de tu esencia y sus encuentros destinados son una misma cosa. El destino llega a través de los vínculos que el alma vino a encontrar.",
    "El amor del alma tira contra su propio destino — una tensión entre lo que la esencia busca en el amor y los encuentros que no puede controlar.",
    "Un don del destino: el amor de tu esencia fluye en gracia hacia sus encuentros fatados. Los vínculos correctos llegan a través de lo que el alma ya ama.",
    "Un nudo kármico entre los viejos patrones de amor del alma y su destino. La fricción pide a la esencia que encuentre el destino con el corazón abierto.",
    "Una invitación gentil a dejar que el amor del alma abra su puerta del destino, a dejar que la esencia sea encontrada a través de lo que verdaderamente aprecia.",
  ],
  "Mars|NorthNode": [
    "La voluntad del alma posa en su verdadera dirección — el impulso y el camino kármico de tu esencia son una misma cosa. Entraste ya empujando hacia la lección.",
    "La voluntad del alma tira contra su propia evolución — una tensión entre cómo la esencia se ha afirmado y quien está siendo.",
    "Un don profundo: la voluntad de tu esencia fluye en gracia hacia su propósito anímico. El camino parece energizado y correcto.",
    "Un nudo kármico entre la vieja asertividad del alma y su nueva dirección. La fricción pide a la esencia que deje que la voluntad sirva al devenir.",
    "Una invitación gentil a dejar que el impulso del alma siga su dirección, a dejar que la esencia actúe su camino hacia la lección.",
  ],
  "Mercury|NorthNode": [
    "La voz del alma posa en su verdadera dirección — el modo de nombrar de tu esencia y su camino kármico son una misma cosa. Entraste ya hablando hacia la lección.",
    "La voz del alma tira contra su propia evolución — una tensión entre cómo la esencia ha pensado y quien está siendo.",
    "Un don profundo: la voz de tu esencia fluye en gracia hacia su propósito anímico. El camino parece claro y articulado.",
    "Un nudo kármico entre el viejo pensamiento del alma y su nueva dirección. La fricción pide a la esencia que deje que las palabras sirvan al devenir.",
    "Una invitación gentil a dejar que la voz del alma siga su dirección, a dejar que la esencia hable su camino hacia la lección.",
  ],
  "Jupiter|NorthNode": [
    "La fe del alma posa en su verdadera dirección — el sentido de tu esencia y su camino kármico son una misma cosa. Entraste ya creyendo hacia la lección.",
    "La fe del alma tira contra su propia evolución — una tensión entre lo que la esencia ha creído y quien está siendo.",
    "Un don profundo: la fe de tu esencia fluye en gracia hacia su propósito anímico. El camino parece significativo y sostenido.",
    "Un nudo kármico entre las viejas creencias del alma y su nueva dirección. La fricción pide a la esencia que deje que el sentido evolucione con el camino.",
    "Una invitación gentil a dejar que la fe del alma siga su dirección, a dejar que la esencia confíe en su camino hacia la lección.",
  ],
};

const ASPECT_ORDER = ["conjunction", "opposition", "trine", "square", "sextile"];

export function explainDraconicAspectES({ planetA, planetB, aspect }) {
  const index = ASPECT_ORDER.indexOf(aspect);
  const key = `${planetA}|${planetB}`;
  const reverse = `${planetB}|${planetA}`;
  const readings = KEY_ES[key] || KEY_ES[reverse];
  const written = index >= 0 && readings ? readings[index] : null;

  // La línea escrita para una pareja es una sola frase: el tejedor la coloca
  // dentro de una lectura entera, que nombra las dos esencias y lee la geometría
  // entre ellas. Así ningún aspecto queda sin una lectura extensa.
  return weaveDraconicAspect({
    planetA,
    planetB,
    aspect,
    lang: "es",
    written,
    bodies: DRACONIC_BODY_ES,
    geometry: DRACONIC_GEOMETRY_ES,
  });
}