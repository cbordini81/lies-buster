// Spanish translation of the minor arcana themes. The minor cards are composed
// from suit × rank, so translating the themes translates all 56 pips in every
// deck. `{suit}` is the placeholder the composer fills with the suit theme.

export const ES_SUIT_THEMES = {
  Wands: "pasión, voluntad, acción y el fuego que impulsa las cosas hacia adelante",
  Cups: "emoción, amor, vínculo y el agua que fluye entre los corazones",
  Swords: "intelecto, verdad, conflicto y el aire que corta hacia la claridad",
  Pentacles: "el mundo material, el trabajo, el cuerpo y la tierra que sostiene y hace crecer",
  Disks: "el mundo material, el trabajo, el cuerpo y la tierra que sostiene y hace crecer",
  "Bâtons": "iniciativa, vitalidad, crecimiento y el fuego de la voluntad",
  Coupes: "emoción, amor, vínculo y el agua del corazón",
  "Épées": "intelecto, conflicto, justicia y el aire de la mente",
  Deniers: "dinero, trabajo, el mundo material y la estabilidad de la tierra"
};

export const ES_RANK_THEMES = {
  Ace: {
    essence: "la chispa pura de la energía del palo",
    upright: "Llega una nueva oportunidad que trae todo el potencial de {suit}. El As es un don y un comienzo: di que sí y plántalo bien.",
    reversed: "La chispa está, pero sin foco, o la oportunidad se pierde por dudar. El As invertido te pide que recojas el don antes de que pase."
  },
  Two: {
    essence: "dualidad, alianza y el momento de elegir",
    upright: "Dos fuerzas de {suit} se encuentran y te piden una elección: unir, equilibrar o decidir. El Dos es el umbral donde uno se vuelve dos.",
    reversed: "El equilibrio está desviado, o la elección se está evitando y los dos se alejan. El Dos invertido te pide que nombres lo que está descompasado."
  },
  Three: {
    essence: "expansión, colaboración y la primera creación",
    upright: "La energía de {suit} se expande a través de un tercero: una colaboradora, una creación, un elemento nuevo que enriquece. El Tres es crecimiento que nace de unirse.",
    reversed: "La expansión se está deteniendo, o el tercer elemento trae fricción en vez de crecimiento. El Tres invertido te pide que mires qué está bloqueando la floración."
  },
  Four: {
    essence: "estabilidad, base y la pausa que consolida",
    upright: "Se está formando una base de {suit}: cuatro paredes, un cimiento, un lugar donde descansar y hacer balance. El Cuatro es el suelo firme sobre el que construyes el próximo capítulo.",
    reversed: "La estabilidad se ha vuelto estancamiento, o la base se mueve. El Cuatro invertido pregunta si estás descansando o atascada, segura o encerrada."
  },
  Five: {
    essence: "desafío, cambio y la fricción que enseña",
    upright: "Un desafío en {suit} te pide crecer a través de lo incómodo. El Cinco es la maestra que llega por la pérdida, el conflicto o el cambio: no un castigo, sino una iniciación.",
    reversed: "El desafío está aflojando, o empiezas a encontrar la lección dentro de la pérdida. El Cinco invertido dice que lo más duro está pasando; recoge la sabiduría que deja."
  },
  Six: {
    essence: "armonía, reciprocidad y el flujo del dar y recibir",
    upright: "El equilibrio vuelve a {suit}, y pasa un flujo de apoyo o de reconocimiento. El Seis es la dulzura después del esfuerzo: recíbela y pásala adelante.",
    reversed: "El flujo está bloqueado, o el dar y el recibir están desproporcionados. El Seis invertido pregunta dónde la generosidad se volvió de un solo lado o dónde se perdió la gratitud."
  },
  Seven: {
    essence: "reflexión, evaluación y el trabajo interior de la estrategia",
    upright: "Se te pide que des un paso atrás y evalúes el paisaje de {suit} antes de actuar. El Siete es la pausa del estratega: mira bien, elige con sabiduría y confía en tu lectura.",
    reversed: "La evaluación se está volviendo evitación, o la estrategia esconde una reticencia a comprometerte. El Siete invertido te pide que dejes de darle vueltas y empieces a moverte."
  },
  Eight: {
    essence: "movimiento, impulso y el poder que nace del foco sostenido",
    upright: "Se está acumulando un impulso en {suit}, y el poder de dirigirlo está en tus manos. El Ocho es la carta del movimiento después de la quietud: mantén el ritmo y deja que te lleve.",
    reversed: "El impulso está trabado, o el movimiento ocurre en la dirección equivocada. El Ocho invertido te pide que encuentres qué frena la rueda y lo liberes."
  },
  Nine: {
    essence: "culminación, casi final y la independencia del casi lo logro",
    upright: "Estás cerca de la cima de {suit}: el trabajo casi está hecho, la recompensa casi en la mano. El Nueve es la altura solitaria desde donde ves cuánto has avanzado. Sostente ahí; no apures los últimos pasos.",
    reversed: "La cima está resultando más difícil de alcanzar, o la independencia se agria en aislamiento. El Nueve invertido te pide que revises si la terquedad se interpone entre tú y la meta."
  },
  Ten: {
    essence: "culminación, carga y la transición al final de un ciclo",
    upright: "Un ciclo de {suit} se está completando, y la culminación trae plenitud y peso a la vez. El Diez es la cosecha entera: carga lo que es tuyo y deja que el resto se transforme.",
    reversed: "La carga pesa demasiado, o la culminación se resiste por lo que costará soltar. El Diez invertido te pide que sueltes lo que ya no te corresponde cargar."
  },
  Page: {
    essence: "un mensaje, un comienzo nuevo y la curiosidad de quien aprende",
    upright: "Llega un mensaje o un impulso fresco de {suit}, con la curiosidad de quien empieza. La Sota te pide que lo recibas con los ojos abiertos y ganas de aprender.",
    reversed: "El mensaje se retrasa o el aprendizaje se resiste. La Sota invertida te pide que dejes de fingir que ya lo sabes y permitas que la principiante en ti pregunte."
  },
  Knight: {
    essence: "acción, búsqueda y la energía en movimiento del palo",
    upright: "La fuerza activa de {suit} se mueve: una búsqueda, una persecución, una carga hacia lo que deseas. El Caballero te pide que te comprometas con la cabalgata y no apartes los ojos del grial.",
    reversed: "La carga se ha vuelto temeridad, o la búsqueda se detuvo en palabras. El Caballero invertido pregunta si cabalgas hacia la meta o solo representas la cabalgata."
  },
  Queen: {
    essence: "maestría, presencia que nutre y encarnación del poder del palo",
    upright: "Se te pide que encarnes {suit} con gracia: sostener su poder no agarrando, sino estando presente. La Reina es quien conoce tanto el palo que se ha convertido en él.",
    reversed: "La maestría se ha vuelto control, o el cuidado se ha convertido en asfixia. La Reina invertida te pide que aflojes la garra y dejes que tu poder sirva en vez de mandar."
  },
  King: {
    essence: "autoridad, mando y el pleno dominio del terreno del palo",
    upright: "Se te llama a asumir la autoridad de {suit}: mandar en su terreno con claridad y responsabilidad. El Rey es quien se ha ganado el derecho a guiar esta energía. Guíala bien.",
    reversed: "La autoridad se ha vuelto tiranía, o el mando esconde una inseguridad debajo. El Rey invertido te pide que revises si guías desde la fuerza o desde el miedo."
  },
  Prince: {
    essence: "la expresión intelectual y aérea del elemento del palo",
    upright: "La mente de {suit} se mueve: rápida, aérea, llena de ideas que buscan forma. El Príncipe te pide que pienses con claridad y comuniques lo que ves.",
    reversed: "El pensamiento está disperso, o las ideas se quedan en el aire sin aterrizar. El Príncipe invertido te pide que enraíces el pensamiento antes de que se vuele."
  },
  Princess: {
    essence: "el trono terrenal y manifestador donde el palo se vuelve real",
    upright: "La energía de {suit} está lista para manifestarse en el mundo real: la Princesa la hace carne. Te pide que bajes la visión a la tierra y cuides sus primeros brotes.",
    reversed: "La manifestación está bloqueada, o se evita el trabajo terrenal en favor del sueño. La Princesa invertida te pide que metas las manos en la tierra."
  },
  Valet: {
    essence: "el mensajero, la juventud, el nuevo impulso del palo",
    upright: "Un mensaje o un comienzo nuevo en {suit} llega a través del Valet: fresco, joven, lleno de energía primera. Recíbelo y deja que te mueva.",
    reversed: "El mensaje se atasca o la juventud es ingenua. El Valet invertido te pide que madures el impulso sin perder su chispa."
  },
  Cavalier: {
    essence: "movimiento, búsqueda y la persecución activa del palo",
    upright: "El Cavalier lleva {suit} al movimiento: un viaje, una búsqueda, una misión en marcha. Te pide que montes y cabalgues hacia lo que buscas.",
    reversed: "La cabalgata perdió dirección, o el movimiento es inquieto y sin propósito. El Cavalier invertido te pide que recuerdes la búsqueda antes de espolear al caballo."
  },
  Reine: {
    essence: "presencia regia y la maestría que nutre del palo",
    upright: "La Reine encarna {suit} con gracia y poder sereno, sosteniendo su esencia con presencia más que con fuerza. Te pide recibir y nutrir.",
    reversed: "El cuidado se ha vuelto posesivo, o la gracia se ha hecho retirada. La Reine invertida te pide que reabras el corazón que venías custodiando."
  },
  Roi: {
    essence: "autoridad, mando y el pleno poder del terreno del palo",
    upright: "El Roi manda en {suit} con todo el peso de la maestría: se ha ganado el trono y la responsabilidad que lo habita. Asume tu autoridad y guía.",
    reversed: "El trono se ha vuelto fortaleza, o el mando esconde una fragilidad. El Roi invertido te pide que guíes desde la confianza ganada, no desde el miedo a perder terreno."
  }
};

export default { ES_SUIT_THEMES, ES_RANK_THEMES };