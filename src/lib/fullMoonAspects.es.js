// Versiones en español de los aspectos de la Luna llena a los puntos natales.
// Espejo de fullMoonAspects.it.js — cada entrada describe cómo la Luna llena
// forma un aspecto con un cuerpo natal y lo que ese tránsito pide.

import { bodyName } from "@/lib/astroLabels";

const DESCRIPTIONS_ES = {
  Sun: {
    conjunction: "La Luna llena se fusiona con tu Sol natal, amplificando tu vitalidad, tu identidad y tu sentido de propósito. Lo que eres brilla con fuerza estos días — la luz que llevas se vuelve visible y pide ser sentida plenamente. Observa lo que emerge y encuéntralo con honestidad.",
    opposition: "La Luna llena se sitúa frente a tu Sol natal, creando una tensión entre tu identidad consciente y tu mundo emocional. Puedes sentir el tirón entre quien eres y lo que sientes. El trabajo es dejar que ambos se miren honestamente en lugar de elegir uno sobre el otro.",
    trine: "La Luna llena fluye en armonía con tu Sol natal, un don que sostiene tu vitalidad y tu sentido de ti mismo estos días. Lo que el Sol representa llega sin esfuerzo. Déjate recibir el apoyo y confía en la facilidad.",
    square: "La Luna llena presiona tu Sol natal, una fricción que pone a prueba y cataliza tu identidad. Algo en quien eres está siendo desafiado a crecer. La presión es incómoda, pero está forjando una versión más fuerte de quien eres.",
    sextile: "La Luna llena susurra a tu Sol natal, una apertura gentil que ofrece una pequeña oportunidad alrededor de tu identidad y propósito. Es un don silencioso — alcánzalo. Una pequeña puerta aparece; crúzala con un poco de coraje y lo que el Sol significa se ilumina.",
  },
  Moon: {
    conjunction: "La Luna llena se fusiona con tu Luna natal, amplificando tu mundo emocional hasta su punto más alto. Todo lo que sientes se intensifica — los instintos, las necesidades, las mareas del corazón. Lo que estaba bajo la superficie ahora emerge a la luz. Observa lo que sientes sin juzgarlo.",
    opposition: "La Luna llena se sitúa frente a tu Luna natal, creando una tensión entre tus emociones conscientes y tus necesidades más profundas. Puedes sentir el tirón entre lo que muestras y lo que necesitas. El trabajo es honrar ambas caras sin reprimir ninguna.",
    trine: "La Luna llena fluye en armonía con tu Luna natal, un don que sostiene tu mundo emocional. Lo que necesitas para sentirte seguro y nutrido llega con facilidad. Déjate recibir el consuelo y confía en la suavidad.",
    square: "La Luna llena presiona tu Luna natal, una fricción que pone a prueba tus patrones emocionales. Algo en cómo sientes y necesitas está siendo desafiado a crecer. La presión es incómoda, pero está forjando una relación más sana con tus emociones.",
    sextile: "La Luna llena susurra a tu Luna natal, una apertura gentil que ofrece una pequeña oportunidad de nutrirte y sentirte seguro. Es un don silencioso — alcánzalo. Una pequeña puerta aparece para el autocuidado; crúzala y tus necesidades emocionales se iluminan.",
  },
  Mercury: {
    conjunction: "La Luna llena se fusiona con tu Mercurio natal, amplificando tu mente, tu voz y tu forma de comunicarte. Los pensamientos se aceleran y las palabras piden salir. Lo que has estado pensando se vuelve claro y pide ser dicho. Observa lo que tu mente revela estos días.",
    opposition: "La Luna llena se sitúa frente a tu Mercurio natal, creando una tensión entre lo que piensas y lo que sientes. La mente y el corazón tiran en direcciones opuestas. El trabajo es dejar que se hablen en lugar de que compitan.",
    trine: "La Luna llena fluye en armonía con tu Mercurio natal, un don que sostiene tu comunicación y tu pensamiento. Las palabras llegan con facilidad y claridad. Déjate expresar y confía en la fluidez.",
    square: "La Luna llena presiona tu Mercurio natal, una fricción que pone a prueba tu forma de pensar y comunicarte. Algo en lo que dices o cómo lo dices está siendo desafiado. La presión es incómoda, pero está forjando una voz más honesta.",
    sextile: "La Luna llena susurra a tu Mercurio natal, una apertura gentil que ofrece una pequeña oportunidad de expresar lo que piensas. Es un don silencioso — alcánzalo. Una pequeña puerta aparece para la comunicación; crúzala y tus palabras se iluminan.",
  },
  Venus: {
    conjunction: "La Luna llena se fusiona con tu Venus natal, amplificando tu capacidad de amar, dar y recibir. Lo que valoras y lo que te da placer se ilumina con fuerza. El amor pide ser sentido plenamente. Observa lo que tu corazón revela estos días.",
    opposition: "La Luna llena se sitúa frente a tu Venus natal, creando una tensión entre lo que amas y lo que sientes. El dar y el recibir se miran a través de la rueda. El trabajo es dejar que se equilibrren en lugar de elegir uno sobre el otro.",
    trine: "La Luna llena fluye en armonía con tu Venus natal, un don que sostiene tu capacidad de amar y ser amado. La belleza y el afecto llegan con facilidad. Déjate recibir el amor y confía en la gracia.",
    square: "La Luna llena presiona tu Venus natal, una fricción que pone a prueba tus relaciones y lo que valoras. Algo en cómo amas o qué aprecias está siendo desafiado. La presión es incómoda, pero está forjando un amor más honesto.",
    sextile: "La Luna llena susurra a tu Venus natal, una apertura gentil que ofrece una pequeña oportunidad de amor y belleza. Es un don silencioso — alcánzalo. Una pequeña puerta aparece para el afecto; crúzala y tu corazón se ilumina.",
  },
  Mars: {
    conjunction: "La Luna llena se fusiona con tu Marte natal, amplificando tu impulso, tu pasión y tu voluntad de actuar. La energía se intensifica y el deseo pide ser sentido plenamente. Observa lo que tu fuego revela estos días y encuéntralo con honestidad.",
    opposition: "La Luna llena se sitúa frente a tu Marte natal, creando una tensión entre lo que quieres y lo que sientes. La voluntad y la emoción se miran a través de la rueda. El trabajo es dejar que se entiendan en lugar de que choquen.",
    trine: "La Luna llena fluye en armonía con tu Marte natal, un don que sostiene tu impulso y tu coraje. La energía para perseguir lo que quieres llega con facilidad. Déjate actuar y confía en la fuerza.",
    square: "La Luna llena presiona tu Marte natal, una fricción que pone a prueba tu impulso y tu forma de actuar. Algo en cómo persigues lo que quieres está siendo desafiado. La presión es incómoda, pero está forjando una voluntad más consciente.",
    sextile: "La Luna llena susurra a tu Marte natal, una apertura gentil que ofrece una pequeña oportunidad de actuar con coraje. Es un don silencioso — alcánzalo. Una pequeña puerta aparece para la acción; crúzala y tu fuego se ilumina.",
  },
  Jupiter: {
    conjunction: "La Luna llena se fusiona con tu Júpiter natal, amplificando tu fe, tu crecimiento y tu sentido de significado. La expansión pide ser sentida plenamente. Observa lo que tu esperanza revela estos días.",
    opposition: "La Luna llena se sitúa frente a tu Júpiter natal, creando una tensión entre tu fe y tus sentimientos. El crecimiento y la emoción se miran a través de la rueda. El trabajo es dejar que se alimenten mutuamente.",
    trine: "La Luna llena fluye en armonía con tu Júpiter natal, un don que sostiene tu crecimiento y tu bendición. La abundancia llega con facilidad. Déjate recibir la gracia y confía en la expansión.",
    square: "La Luna llena presiona tu Júpiter natal, una fricción que pone a prueba tu fe y tu sentido de significado. Algo en lo que crees está siendo desafiado. La presión es incómoda, pero está forjando una fe más honesta.",
    sextile: "La Luna llena susurra a tu Júpiter natal, una apertura gentil que ofrece una pequeña oportunidad de crecimiento y bendición. Es un don silencioso — alcánzalo. Una pequeña puerta aparece para la expansión; crúzala y tu fe se ilumina.",
  },
  Saturn: {
    conjunction: "La Luna llena se fusiona con tu Saturno natal, amplificando tu sentido de responsabilidad, estructura y compromiso. Lo que has estado construyendo se ilumina con fuerza. Observa lo que tu disciplina revela estos días.",
    opposition: "La Luna llena se sitúa frente a tu Saturno natal, creando una tensión entre tu estructura y tus sentimientos. El deber y la emoción se miran a través de la rueda. El trabajo es dejar que se respeten mutuamente.",
    trine: "La Luna llena fluye en armonía con tu Saturno natal, un don que sostiene tu compromiso y tu resistencia. La estabilidad llega con facilidad. Déjate recibir el sostén y confía en la solidez.",
    square: "La Luna llena presiona tu Saturno natal, una fricción que pone a prueba tu estructura y tu responsabilidad. Algo en lo que has construido está siendo desafiado. La presión es incómoda, pero está forjando una base más honesta.",
    sextile: "La Luna llena susurra a tu Saturno natal, una apertura gentil que ofrece una pequeña oportunidad de estructura y compromiso. Es un don silencioso — alcánzalo. Una pequeña puerta aparece para la responsabilidad; crúzala y tu solidez se ilumina.",
  },
  Uranus: {
    conjunction: "La Luna llena se fusiona con tu Urano natal, amplificando tu necesidad de libertad, originalidad y cambio. Lo que estaba estancado se rompe y lo nuevo pide entrar. Observa lo que tu rebeldía revela estos días.",
    opposition: "La Luna llena se sitúa frente a tu Urano natal, creando una tensión entre tu necesidad de cambio y tus sentimientos. La libertad y la emoción se miran a través de la rueda. El trabajo es dejar que se dialoguen.",
    trine: "La Luna llena fluye en armonía con tu Urano natal, un don que sostiene tu originalidad y tu despertar. Los cambios llegan con facilidad y gracia. Déjate sorprender y confía en lo nuevo.",
    square: "La Luna llena presiona tu Urano natal, una fricción que pone a prueba tu libertad y tu necesidad de cambio. Algo en cómo te rebelas está siendo desafiado. La presión es incómoda, pero está forjando una libertad más consciente.",
    sextile: "La Luna llena susurra a tu Urano natal, una apertura gentil que ofrece una pequeña oportunidad de cambio y originalidad. Es un don silencioso — alcánzalo. Una pequeña puerta aparece para el despertar; crúzala y tu libertad se ilumina.",
  },
  Neptune: {
    conjunction: "La Luna llena se fusiona con tu Neptuno natal, amplificando tus sueños, tu intuición y tu anhelo de lo invisible. Las fronteras se disuelven y lo que está bajo la superficie emerge. Observa lo que tu alma revela estos días.",
    opposition: "La Luna llena se sitúa frente a tu Neptuno natal, creando una tensión entre tus sueños y tus sentimientos. La fantasía y la emoción se miran a través de la rueda. El trabajo es dejar que se vean con honestidad.",
    trine: "La Luna llena fluye en armonía con tu Neptuno natal, un don que sostiene tu intuición y tu imaginación. La inspiración llega con facilidad. Déjate soñar y confía en lo invisible.",
    square: "La Luna llena presiona tu Neptuno natal, una fricción que pone a prueba tus sueños y tus ilusiones. Algo en lo que crees sin ver está siendo desafiado. La presión es incómoda, pero está forjando una visión más honesta.",
    sextile: "La Luna llena susurra a tu Neptuno natal, una apertura gentil que ofrece una pequeña oportunidad de sueño e intuición. Es un don silencioso — alcánzalo. Una pequeña puerta aparece para la imaginación; crúzala y tu alma se ilumina.",
  },
  Pluto: {
    conjunction: "La Luna llena se fusiona con tu Plutón natal, amplificando tu poder, tu transformación y tu capacidad de renacer. Lo que estaba enterrado se ilumina y pide ser sentido plenamente. Observa lo que tu profundidad revela estos días.",
    opposition: "La Luna llena se sitúa frente a tu Plutón natal, creando una tensión entre tu poder y tus sentimientos. El control y la emoción se miran a través de la rueda. El trabajo es dejar que se transformen mutuamente.",
    trine: "La Luna llena fluye en armonía con tu Plutón natal, un don que sostiene tu transformación y tu renacer. La profundidad llega con facilidad. Déjate renovar y confía en el poder.",
    square: "La Luna llena presiona tu Plutón natal, una fricción que pone a prueba tu poder y tu necesidad de control. Algo en cómo transformas está siendo desafiado. La presión es incómoda, pero está forjando un poder más honesto.",
    sextile: "La Luna llena susurra a tu Plutón natal, una apertura gentil que ofrece una pequeña oportunidad de transformación y renacer. Es un don silencioso — alcánzalo. Una pequeña puerta aparece para el cambio profundo; crúzala y tu poder se ilumina.",
  },
  Ascendant: {
    conjunction: "La Luna llena se fusiona con tu Ascendente natal, amplificando la forma en que te presentas al mundo y cómo otros te ven. Tu primera impresión se ilumina con fuerza. Observa cómo te encuentras el mundo estos días.",
    opposition: "La Luna llena se sitúa frente a tu Ascendente natal, creando una tensión entre tu máscara y tus sentimientos. La imagen y la emoción se miran a través de la rueda. El trabajo es dejar que se vean con honestidad.",
    trine: "La Luna llena fluye en armonía con tu Ascendente natal, un don que sostiene tu presencia y tu forma de entrar al mundo. La gracia llega con facilidad. Déjate brillar y confía en tu presencia.",
    square: "La Luna llena presiona tu Ascendente natal, una fricción que pone a prueba tu imagen y tu forma de presentarte. Algo en cómo te ven está siendo desafiado. La presión es incómoda, pero está forjando una presencia más honesta.",
    sextile: "La Luna llena susurra a tu Ascendente natal, una apertura gentil que ofrece una pequeña oportunidad de renovar tu presencia. Es un don silencioso — alcánzalo. Una pequeña puerta aparece para la imagen; crúzala y tu presencia se ilumina.",
  },
  Midheaven: {
    conjunction: "La Luna llena se fusiona con tu Medio Cielo natal, amplificando tu vocación, tu rol público y tu legado. Lo que estás construyendo en el mundo se ilumina con fuerza. Observa lo que tu llamado revela estos días.",
    opposition: "La Luna llena se sitúa frente a tu Medio Cielo natal, creando una tensión entre tu vocación y tus sentimientos. El propósito y la emoción se miran a través de la rueda. El trabajo es dejar que se alimenten mutuamente.",
    trine: "La Luna llena fluye en armonía con tu Medio Cielo natal, un don que sostiene tu vocación y tu posición. El reconocimiento llega con facilidad. Déjate ver y confía en tu llamado.",
    square: "La Luna llena presiona tu Medio Cielo natal, una fricción que pone a prueba tu vocación y tu dirección. Algo en tu camino público está siendo desafiado. La presión es incómoda, pero está forjando un propósito más honesto.",
    sextile: "La Luna llena susurra a tu Medio Cielo natal, una apertura gentil que ofrece una pequeña oportunidad de avance y reconocimiento. Es un don silencioso — alcánzalo. Una pequeña puerta aparece para la vocación; crúzala y tu llamado se ilumina.",
  },
};

const FALLBACK_ES = {
  conjunction: "La Luna llena se fusiona con tu {body} natal, amplificando lo que representa y llevándolo a su máxima fuerza estos días. Lo que este cuerpo significa en tu carta emerge a la luz y pide ser sentido plenamente. Observa lo que surge y encuéntralo con honestidad.",
  opposition: "La Luna llena se sitúa frente a tu {body} natal, creando una tensión que te pide equilibrar lo que representa contra lo que sientes. Puedes sentir el tirón entre esta parte de ti y tu yo emocional. El trabajo es dejar que ambos se miren honestamente en lugar de elegir uno sobre el otro.",
  trine: "La Luna llena fluye en armonía con tu {body} natal, un don gentil que sostiene lo que representa estos días. Lo que este cuerpo significa llega sin esfuerzo. Déjate recibir el apoyo y confía en la facilidad.",
  square: "La Luna llena presiona tu {body} natal, una fricción que pone a prueba y cataliza lo que representa. Algo en esta parte de ti está siendo desafiado a crecer. La presión es incómoda, pero está forjando una versión más fuerte de lo que este cuerpo significa en tu vida.",
  sextile: "La Luna llena susurra a tu {body} natal, una apertura gentil que ofrece una pequeña oportunidad alrededor de lo que representa. Es un don silencioso — alcánzalo. Una pequeña puerta aparece; crúzala con un poco de coraje y lo que este cuerpo significa se ilumina.",
};

export function describeFullMoonAspectES(aspect, body) {
  const bodyMap = DESCRIPTIONS_ES[body];
  if (bodyMap && bodyMap[aspect]) return bodyMap[aspect];
  const fb = FALLBACK_ES[aspect];
  // The fallback sentence names the body in the reader's language: the chart
  // computes in English keys, and "ImumCoeli" inside a Spanish sentence reads
  // like a bug to the person it was written for.
  return fb ? fb.replace("{body}", bodyName(body, "es")) : "";
}