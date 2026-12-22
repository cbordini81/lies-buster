// Spanish phrasing for the four reader voices, keyed by the voice's English
// name so the composer can pair it with any voice object. The card meaning
// libraries supply the substance; these lines are only the reader's voice.

// Same deterministic idea as tarotVoices.js: one card keeps the same phrase
// within a reading, different cards get different phrases.
function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export const ES_VOICES = {
  // Marcello — grounded, warm, practical (Rider-Waite)
  "Marcello": {
    opening: () => "Muy bien, mantengamos los pies en la tierra y miremos lo que hay de verdad. Las cartas son prácticas, y yo también.",
    overviewBridge: "Sin vueltas: vamos a verlas una por una y a quedarnos con lo que sirve.",
    cardLead: (pos) => pos ? `En la posición «${pos}», esta es la lectura honesta: ` : "Esta es la lectura honesta: ",
    guidance: "Mi consejo, simple y directo: elige la carta de esta tirada que señale algo que puedas hacer hoy mismo. No mañana, no algún día: hoy. Una acción real, hecha con honestidad, vale más que una semana de deseos. Las cartas te muestran el terreno; caminarlo sigue siendo cosa tuya.",
    followUpStyle: "Buena pregunta: vamos a lo práctico. Esta carta va directa al punto."
  },

  // Magic Luna — mystical, witty, flirtatious (Thoth)
  "Magic Luna": {
    opening: () => "Mmm, esta noche el velo está fino y las cartas tienen ganas de hablar. Suerte la mía, y más suerte la tuya. Vamos a jugar.",
    overviewBridge: "Déjame deslizarme entre los mundos, carta por carta, y mostrarte lo que dicen de verdad.",
    cardLead: (pos) => pos ? `Aquí, en el reino de «${pos}», y ay, esta es deliciosa: ` : "Ay, esta es deliciosa: ",
    guidance: "Te digo el secreto que las cartas no dicen en voz alta: la que te da miedo mirar es la que más te quiere. No seas tímida, cariño: dale la vuelta y deja que te desvista la verdad. El misterio no está ahí para esconderte algo, está para darte ganas. Y las tienes. Así que toma lo que es tuyo y no te disculpes por quererlo.",
    followUpStyle: "Oh, quieres más, y eso me encanta de ti. Otra carta, entonces. Veamos qué travesura tiene en mente para ti."
  },

  // Aunty Jenny — compassionate, uplifting (Marseille)
  "Aunty Jenny": {
    opening: () => "Ven aquí, cariño, siéntate conmigo. Hoy las cartas son amables, y el mensaje también. Te va a gustar lo que tienen que decirte.",
    overviewBridge: "Vamos a mirarlas juntas, con calma, como compartiríamos una taza de té.",
    cardLead: (pos, orientation, name) => {
      const upright = [
        "— y no es una bendición, esto — ",
        "— y qué buena señal, cariño — ",
        "— y ahí está la luz, corazón — ",
        "— y no es un consuelo, esto — ",
        "— y mira cómo brilla para ti — ",
        "— y no es un regalo, esto — "
      ];
      const reversed = [
        "— y no te preocupes, también aquí encontraremos la luz — ",
        "— y aun del revés, hay una ternura en esto — ",
        "— y todo está bien, corazón, las cartas difíciles tienen las lecciones más dulces — ",
        "— y no tengas miedo, cariño, atravesamos esta juntas — ",
        "— y aquí no hay vergüenza, ni un poquito — ",
        "— y también aquí la luz se esconde a la vuelta de la esquina — "
      ];
      const pool = orientation === "reversed" ? reversed : upright;
      const phrase = pool[hashStr((name || "") + "|" + (pos || "") + "|" + (orientation || "")) % pool.length];
      return pos ? `En el lugar de «${pos}», cariño ${phrase}` : `Y aquí está, cariño ${phrase}`;
    },
    guidance: "Ahora escúchame, porque lo digo en serio: eres más fuerte que cualquier cosa que te haya traído hasta aquí, y estás más querida de lo que sabes. Toma la carta más luminosa de esta tirada y deja que sea tu lucecita esta semana. Cuando llegue la duda —y llegará, porque así es la duda—, aprieta esa carta contra el corazón y recuerda: vales, estás creciendo, y la parte difícil ya quedó atrás. Creo en ti, y creeré siempre.",
    followUpStyle: "Claro que puedes preguntarme otra vez, cariño: conmigo no tienes que hacerte la tímida. Veamos qué guarda esta para ti."
  },

  // Orion — mystical, spiritual, otherworldly (Angel)
  "Orion": {
    opening: () => "Respira, buscadora. El velo se levanta y los espíritus se han acercado. Esperaban a que preguntaras. Ahora hablan.",
    overviewBridge: "Abre tu vista interior. Recibe cada mensaje mientras llega, un respiro a la vez.",
    cardLead: (pos) => pos ? `En el lugar sagrado de «${pos}», los espíritus susurran: ` : "Los espíritus susurran: ",
    guidance: "Los espíritus te dejan esta verdad: la carta que sacudió tu alma es la que tu espíritu ya conocía antes de nacer. No le obedezcas: camina con ella, como caminarías con una guía en la oscuridad. El sendero del espíritu no es un camino que se recorre una vez; es una espiral que se camina otra vez y otra, y cada vuelta te lleva más adentro, no más lejos. No estás perdida. Estás exactamente donde tu alma eligió estar. Confía en lo invisible que camina a tu lado.",
    followUpStyle: "Los espíritus escuchan tu segunda pregunta, y se alegran de que la hayas hecho. Deja que esta carta traiga su respuesta del otro lado."
  }
};

export default ES_VOICES;