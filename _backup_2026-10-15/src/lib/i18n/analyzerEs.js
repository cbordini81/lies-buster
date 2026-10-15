// Spanish word/phrase catalogs for deception detection.
// Merged with the English + Italian lists in deceptionAnalyzer.js so the
// analyzer detects markers in any of the three languages.
//
// Spanish parameter names + detail builders live in PARAM_META_ES,
// keyed by parameter number. Each detail builder receives the same
// `hit` object the English/Italian side produces and returns a Spanish string.

// ─── Spanish word lists (detection) ───────────────────────────────

export const ES_CURSE_WORDS = [
  "joder", "puta", "cabron", "cabron", "mierda", "coño", "hijo de puta",
  "hijoputa", "pendejo", "gilipollas", "capullo", "zorra", "guarra",
  "maricon", "marica", "putada", "hostia", "me cago", "vete a la mierda",
  "chinga", "chingar", "pendeja", "cabrona",
];

export const ES_NEGATIVE_WORDS = new Set([
  "no", "nunca", "nada", "nadie", "ninguno", "ninguna", "ningunos", "ningunas",
  "tampoco", "sin", "jamás", "jamas", "ni", "apenas", "raramente",
  "dificilmente", "malapena", "casi", "poco",
]);

export const ES_PAST_TENSE_IRREGULAR = new Set([
  "fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron",
  "tuve", "tuviste", "tuvo", "tuvimos", "tuvisteis", "tuvieron",
  "vine", "viniste", "vino", "vinimos", "vinisteis", "vinieron",
  "dije", "dijiste", "dijo", "dijimos", "dijisteis", "dijeron",
  "vi", "viste", "vio", "vimos", "visteis", "vieron",
  "supe", "supiste", "supo", "supimos", "supisteis", "supieron",
  "estuve", "estuviste", "estuvo", "estuvimos", "estuvisteis", "estuvieron",
  "hice", "hiciste", "hizo", "hicimos", "hicisteis", "hicieron",
  "di", "diste", "dio", "dimos", "disteis", "dieron",
  "pude", "pudiste", "pudo", "pudimos", "pudisteis", "pudieron",
  "quise", "quisiste", "quiso", "quisimos", "quisisteis", "quisieron",
  "anduve", "anduviste", "anduvo", "anduvimos", "anduvisteis", "anduvieron",
  "traduje", "tradujiste", "tradujo", "tradujimos", "tradujisteis", "tradujeron",
]);

export const ES_PET_NAMES = [
  "bebe", "cariño", "cariño mio", "mi amor", "tesoro", "mi vida", "mi corazon",
  "angel", "princesa", "principe", "belleza", "querido", "querida", "dulce",
  "mi cielo", "estrellita", "corazon mio", "vida mia", "sol mio", "nene",
  "nena", "chiquita", "chiquito", "precioso", "preciosa", "guapo", "guapa",
  "mi alma", "cielo", "mi corazon", "amor mio",
];

export const ES_TOPIC_WORDS_7 = new Set([
  "padres", "padre", "madre", "mama", "mami", "papa", "papi", "papito",
  "enfermedad", "enfermo", "enferma", "cancer", "salud", "trabajo",
  "dinero", "plata", "pasta", "energia", "cansado", "cansada",
  "depresion", "deprimido", "deprimida", "ansiedad", "ansioso", "ansiosa",
  "terapia", "terapeuta", "suerte", "mala suerte", "sufrimiento", "sufrir",
  "secreto", "secretos", "oculto", "oculta",
]);

export const ES_WORDS_14 = ["mama", "papa", "hermana", "hermano", "primo", "prima", "legal", "problemas"];

export const ES_PHRASES_11 = [
  "adios", "olvídalo", "olvídalo", "no me contactes nunca mas", "basta",
  "te arrepentiras", "no entiendes", "estoy herido", "me heriste",
  "no puedo creerlo", "que es esto", "en serio", "dijiste", "pensaba",
  "no lo puedo creer", "ja", "que", "me hiciste dano", "esto duele",
];

export const ES_WORDS_15 = [
  "espera", "espera un momento", "dejame", "entender", "millones", "dinero",
  "tiempo", "cruel", "cancion", "lugar", "helado", "atardecer", "mira",
  "beso", "recuerdo", "recordar", "solo tu", "dijiste", "humano", "angel",
  "persona", "errores", "espejo", "ocupado", "ocupada", "amigo", "culpable",
  "camino", "futuro", "lo siento", "increible", "genial", "grande",
  "para siempre", "eternidad", "luz", "amor", "fortuna", "peso", "dolor",
  "silencio", "lagrimas", "juegos", "mentiras", "confianza", "prueba",
  "engano", "abandonado", "abandonada", "traicionado", "traicionada",
  "olvidado", "olvidada",
];

export const ES_WORDS_16 = [
  "veneno", "desconfianza", "mentiras", "gilipolleces", "traicion",
  "confianza", "escuchado", "manipulado", "manipulacion", "crimen",
  "justicia", "honor", "juro",
];

export const ES_ENDERING_24 = [
  "bebe", "cariño", "tesoro", "mi vida", "mi corazon", "angel",
  "princesa", "belleza", "querido", "querida", "mi amor", "cielo",
  "estrellita", "dulce", "nene", "nena",
];

export const ES_QUALIFIERS_26 = [
  "basicamente", "honestamente", "literalmente", "francamente",
  "verdaderamente", "realmente", "para ser honesto", "con toda honestidad",
  "a decir verdad", "digamos", "en realidad", "la verdad sea dicha",
];

export const ES_HEDGES_27 = [
  "creo", "pienso", "quizas", "tal vez", "tipo", "o sea", "vaya",
  "imagino", "supongo", "quiero decir", "asumo", "me parece",
  "digamos que", "en cierto sentido", "mas o menos",
];

export const ES_FORMAL_30 = [
  "ademas", "por otra parte", "sin embargo", "no obstante",
  "por lo tanto", "en adelante", "en adicion", "dicho esto",
  "por consiguiente", "entonces", "de ello se deduce", "asi pues",
];

export const ES_DEFLECTION_31 = [
  "ese no es el punto", "el verdadero problema es", "no viene al caso",
  "no es el punto", "concentremonos en", "pero lo real", "pero la cosa es",
  "dejalo", "no importa",
];

export const ES_INDIGNATION_36 = [
  "como te atreves", "no puedo creerlo", "como pudiste", "que descaro",
  "tienes mucho descaro", "la cara dura", "el descaro",
];

export const ES_GUILT_37 = [
  "despues de todo lo que hice", "despues de todo lo que hice por ti",
  "supongo que soy el malo", "soy el malo", "fine soy el malo",
  "supongo que soy el villano", "siempre soy el malo",
];

export const ES_REASSURANCE_38 = [
  "te prometo", "lo juro", "nunca haria eso", "juro por mi", "te doy mi palabra",
  "mano en el corazon", "lo juro por dios", "lo juro",
];

export const ES_VICTIM_39 = [
  "soy el herido", "soy la victima", "soy el que salio herido",
  "soy el que sufre", "soy el que es herido", "estoy herido aqui",
  "soy la parte perjudicada",
];

export const ES_MINIMIZATION_40 = [
  "no es gran cosa", "no es para tanto", "no es el fin del mundo",
  "estas exagerando", "no fue nada", "estas haciendo un drama",
  "estas siendo dramatico", "exagerando", "haciendo una montaña",
  "tormenta en un vaso de agua",
];

export const ES_EVASIVE_OPENINGS = [
  "bueno", "mira", "oye", "bueno entonces", "entonces mira", "veras",
  "o sea que", "ahora mira", "a ver",
];

export const ES_QUESTION_STARTERS = new Set([
  "que", "cual", "cuales", "como", "cuando", "donde", "quien", "quienes",
  "cuanto", "hace", "es", "son", "era", "eran", "fue", "fueron",
  "puede", "puedes", "podria", "querra", "deberia", "habra", "ha", "has",
  "han", "sera", "seras", "hago", "haces", "tenemos", "tienen",
]);

export const ES_CONTRADICTION_PAIRS = [
  ["hice", "no hice"], ["fui", "no fui"], ["dije", "no dije"],
  ["soy", "no soy"], ["tengo", "no tengo"], ["se", "no se"],
];

export const ES_COMMON_WORDS = new Set([
  "el", "la", "los", "las", "un", "una", "unos", "unas", "y", "o", "pero",
  "si", "entonces", "asi", "de", "a", "desde", "en", "con", "sobre", "por",
  "para", "entre", "que", "es", "son", "era", "eran", "sea", "sido",
  "estado", "estados", "he", "has", "ha", "hemos", "han", "hago", "haces",
  "hace", "hacemos", "hacen", "voy", "vas", "va", "vamos", "van",
  "este", "esta", "estos", "estas", "ese", "esa", "esos", "esas", "aquel",
  "aquella", "el", "ella", "ellos", "ellas", "nosotros", "vosotros",
  "yo", "tu", "me", "te", "se", "nos", "os", "mi", "mis", "tu", "tus",
  "su", "sus", "nuestro", "nuestra", "vuestro", "vuestra", "que", "cuando",
  "donde", "porque", "como", "quien", "no", "si", "aqui", "alli", "ahora",
  "solo", "muy", "demasiado", "tambien", "todo", "todos", "todas", "cada",
  "algun", "alguna", "mas", "menos", "uno", "dos", "saber", "pensar",
  "sentir", "querer", "deber", "poder", "amar", "ver", "decir", "hacer",
  "venir", "mirar", "tomar", "dar", "encontrar", "bueno", "malo", "bien",
  "mal", "aun", "ya", "porque", "hola", "gracias", "por favor", "querido",
]);

export const ES_INVALIDATING_55 = [
  "loco", "loca", "delirante", "mentiras", "mentira", "mentiroso",
  "mentirosa", "mentir", "engañar", "engano", "manipulacion",
  "gaslighting", "cruel",
];

// ─── Spanish parameter names + detail builders ────────────────────
// Each builder receives `hit` — the same data the English/Italian side computed.
// `hit.triggered` is always present.

export const PARAM_META_ES = {
  1: {
    name: "Palabrota en las primeras 9 palabras",
    detail: (hit) => hit.triggered
      ? `Encontrado "${hit.words}" en las palabras iniciales.`
      : "Sin palabrotas en las primeras 9 palabras.",
  },
  2: {
    name: '"Yo" en las primeras 6 palabras',
    detail: (hit) => hit.triggered
      ? 'La palabra "yo" aparece en las primeras 6 palabras.'
      : 'La palabra "yo" no esta en las primeras 6 palabras.',
  },
  3: {
    name: "Verbo en pasado en las primeras 12 palabras",
    detail: (hit) => hit.triggered
      ? `Verbo en pasado "${hit.word}" encontrado temprano.`
      : "Sin verbo en pasado en las primeras 12 palabras.",
  },
  4: {
    name: "Doble negacion en las primeras 40 palabras",
    detail: (hit) => hit.triggered
      ? `Dos negaciones ("${hit.first}" y "${hit.second}") en las primeras 40 palabras.`
      : "Menos de dos negaciones en las primeras 40 palabras.",
  },
  5: {
    name: "Apodo seguido de una coma",
    detail: (hit) => hit.triggered
      ? `"${hit.word}," — un apodo seguido directamente de una coma.`
      : "Ningun apodo seguido de una coma.",
  },
  6: {
    name: "Mas de un espacio doble entre parrafos",
    detail: (hit) => hit.triggered
      ? "Espaciado excesivo detectado entre lineas/parrafos."
      : "Espaciado normal entre parrafos.",
  },
  7: {
    name: "Temas pesados en las primeras 80 palabras (padres, enfermedad, dinero, depresion…)",
    detail: (hit) => hit.triggered
      ? `Menciona "${hit.words}" temprano en el mensaje.`
      : "Sin temas pesados en las primeras 80 palabras.",
  },
  8: {
    name: '"Tu" en las primeras 3 palabras',
    detail: (hit) => hit.triggered
      ? 'El mensaje empieza dirigiendose a "ti".'
      : '"tu" no esta en las primeras 3 palabras.',
  },
  9: {
    name: "Nombre de terceros en las primeras 60 palabras",
    detail: (hit) => hit.triggered
      ? `El nombre propio "${hit.name}" aparece temprano.`
      : "Sin nombres de terceros en las primeras 60 palabras.",
  },
  10: {
    name: '"No sabes" en las primeras 50 palabras',
    detail: (hit) => hit.triggered
      ? 'La frase "no sabes" aparece temprano.'
      : 'Sin "no sabes" en las primeras 50 palabras.',
  },
  11: {
    name: "Frases minimizadoras/dramaticas en las primeras 75 palabras",
    detail: (hit) => hit.triggered
      ? `Encontrado "${hit.phrase}" en las primeras 75 palabras.`
      : "Ninguna de las frases señaladas aparece en las primeras 75 palabras.",
  },
  12: {
    name: '"Espero que estes bien" en cualquier lugar',
    detail: (hit) => hit.triggered
      ? 'La frase "espero que estes bien" aparece en el mensaje.'
      : 'Sin "espero que estes bien" en el mensaje.',
  },
  13: {
    name: '"Narcisista" en las primeras 90 palabras',
    detail: (hit) => hit.triggered
      ? 'La palabra "narcisista" aparece temprano.'
      : 'Sin "narcisista" en las primeras 90 palabras.',
  },
  14: {
    name: "Palabras familiares/legales en las primeras 15 palabras",
    detail: (hit) => hit.triggered
      ? `Encontrado "${hit.words}" en las palabras iniciales.`
      : "Ninguna de esas palabras en las primeras 15 palabras.",
  },
  15: {
    name: "Palabra emocional seguida de puntos suspensivos (…)",
    detail: (hit) => hit.triggered
      ? `"${hit.word}…" — una palabra emocional seguida de tres o mas puntos.`
      : "Ninguna palabra señalada seguida de puntos suspensivos.",
  },
  16: {
    name: "Palabras acusatorias en las primeras 20 palabras",
    detail: (hit) => hit.triggered
      ? `Encontrado "${hit.words}" en las palabras iniciales.`
      : "Ninguna de esas palabras en las primeras 20 palabras.",
  },
  17: {
    name: "Puntos con menos de 4 palabras entre ellos",
    detail: (hit) => hit.triggered
      ? "Frases fragmentadas — puntos con menos de 4 palabras entre ellos."
      : "Sin segmentos anormalmente cortos entre puntos.",
  },
  18: {
    name: '"!!!" usado mas de una vez',
    detail: (hit) => hit.triggered
      ? `"!!!" aparece ${hit.count} veces.`
      : '"!!!" no se usa mas de una vez.',
  },
  19: {
    name: '"Si" y "me disculpo" en la misma frase',
    detail: (hit) => hit.triggered
      ? 'Una frase contiene tanto "si" como "me disculpo/lo siento".'
      : 'Ninguna frase combina "si" con "me disculpo".',
  },
  20: {
    name: '"Miente" y "truquitos" en la misma frase',
    detail: (hit) => hit.triggered
      ? 'Una frase contiene tanto "miente" como "truquitos".'
      : 'Ninguna frase combina "miente" y "truquitos".',
  },
  21: {
    name: '"Cobarde" en las primeras 23 palabras',
    detail: (hit) => hit.triggered
      ? 'La palabra "cobarde" aparece temprano.'
      : 'Sin "cobarde" en las primeras 23 palabras.',
  },
  22: {
    name: '"Intenciones" y "puro" en la misma frase',
    detail: (hit) => hit.triggered
      ? 'Una frase contiene tanto "intenciones" como "puro".'
      : 'Ninguna frase combina "intenciones" y "puro".',
  },
  23: {
    name: 'Secuencia "tengo un corazon bueno"',
    detail: (hit) => hit.triggered
      ? 'La secuencia exacta "tengo un corazon bueno" esta presente.'
      : 'Esa secuencia no aparece.',
  },
  24: {
    name: '"Venga" seguido de un apodo cariñoso',
    detail: (hit) => hit.triggered
      ? `"venga" es seguido por el apodo cariñoso "${hit.word}".`
      : '"venga" no es seguido de un apodo cariñoso.',
  },
  25: {
    name: "Errores gramaticales involuntarios / lapsus freudiano",
    detail: (hit) => hit.triggered
      ? `Posible lapsus detectado: ${hit.slip}.`
      : "Sin lapsus freudiano ni error involuntario evidente detectado.",
  },
  26: {
    name: "Uso excesivo de calificadores de sinceridad (honestamente, literalmente, basicamente…)",
    detail: (hit) => hit.triggered
      ? `${hit.count} calificadores de sinceridad — afirmar demasiado la honestidad.`
      : "Sin uso excesivo de calificadores de sinceridad.",
  },
  27: {
    name: "Lenguaje evasivo / de distanciamiento (creo, quizas, tipo…)",
    detail: (hit) => hit.triggered
      ? `${hit.count} expresiones evasivas — suavizar las afirmaciones.`
      : "Sin lenguaje evasivo repetido.",
  },
  28: {
    name: 'Referencia a uno mismo en tercera persona ("tu" generico en lugar de "yo")',
    detail: (hit) => hit.triggered
      ? `${hit.count} frases usan "tu" generico — distanciamiento de las propias acciones.`
      : "Sin referencia excesiva a uno mismo en tercera persona.",
  },
  29: {
    name: "Voz pasiva (evitar la responsabilidad personal)",
    detail: (hit) => hit.triggered
      ? `${hit.count} construcciones pasivas detectadas.`
      : "Sin construccion pasiva repetida.",
  },
  30: {
    name: "Frases excesivamente formales o rigidas",
    detail: (hit) => hit.triggered
      ? `Frases formales "${hit.phrase}" detectadas.`
      : "Sin frase formal repentina.",
  },
  31: {
    name: "Cambio de tema repentino / desviacion",
    detail: (hit) => hit.triggered
      ? `Frase de desviacion "${hit.phrase}" detectada.`
      : "Sin frase de desviacion detectada.",
  },
  32: {
    name: "Responder a una pregunta con una pregunta",
    detail: (hit) => hit.triggered
      ? '"??" consecutivos o preguntas apiladas — devolverla al acusador.'
      : "Sin patron pregunta-contra-pregunta.",
  },
  33: {
    name: "Explicacion excesiva / detalles superfluos",
    detail: (hit) => hit.triggered
      ? `Verboso — frase mas larga ${hit.longest} palabras, total ${hit.total} palabras.`
      : "Sin explicacion excesiva.",
  },
  34: {
    name: "Apertura tardia o evasiva (Bueno…, Mira…, Oye…)",
    detail: (hit) => hit.triggered
      ? `Empieza con la evasiva "${hit.word}".`
      : "Sin apertura evasiva detectada.",
  },
  35: {
    name: "Non sequitur / inicios de frases dispersos",
    detail: (hit) => hit.triggered
      ? `${hit.count} frases empiezan con conjunciones — flujo disperso.`
      : "Sin flujo disperso de frases.",
  },
  36: {
    name: "Indignacion simulada (como te atreves…)",
    detail: (hit) => hit.triggered
      ? `Frase indignada "${hit.phrase}" detectada.`
      : "Sin indignacion simulada.",
  },
  37: {
    name: "Chantaje emocional (despues de todo lo que hice…)",
    detail: (hit) => hit.triggered
      ? `Frase de chantaje emocional "${hit.phrase}" detectada.`
      : "Sin chantaje emocional detectado.",
  },
  38: {
    name: "Reafirmacion excesiva (te prometo, lo juro…)",
    detail: (hit) => hit.triggered
      ? `${hit.count} frases de reafirmacion — afirmar demasiado la fiabilidad.`
      : "Sin reafirmacion excesiva.",
  },
  39: {
    name: "Ponerse como victima (soy yo el herido…)",
    detail: (hit) => hit.triggered
      ? `Frase victimista "${hit.phrase}" detectada.`
      : "Sin posicionarse como victima detectado.",
  },
  40: {
    name: "Minimizacion (no es gran cosa, estas exagerando…)",
    detail: (hit) => hit.triggered
      ? `Frase minimizadora "${hit.phrase}" detectada.`
      : "Sin minimizacion detectada.",
  },
  41: {
    name: "Autocontradiccion (afirmativo y negado del mismo verbo)",
    detail: (hit) => hit.triggered
      ? `Tanto "${hit.first}" como "${hit.second}" aparecen — posible contradiccion.`
      : "Sin autocontradiccion evidente detectada.",
  },
  42: {
    name: "Inconsistencia temporal (referencias temporales en conflicto)",
    detail: (hit) => hit.triggered
      ? "Referencias temporales en conflicto detectadas."
      : "Sin inconsistencia temporal detectada.",
  },
  43: {
    name: "Cambios de pronombre (yo → nosotros → tu)",
    detail: (hit) => hit.triggered
      ? `Pronombres mezclados — yo(${hit.i}), nosotros(${hit.we}), tu(${hit.you}).`
      : "Sin cambio de pronombre significativo.",
  },
  44: {
    name: 'Signos de interrogacion excesivos en afirmaciones ("estaba en casa??")',
    detail: (hit) => hit.triggered
      ? `${hit.count} afirmacion/es que terminan con "??" — interrogacion defensiva.`
      : "Sin signo de interrogacion excesivo en afirmaciones.",
  },
  45: {
    name: "Rafagas en mayusculas",
    detail: (hit) => hit.triggered
      ? `Palabra en mayusculas "${hit.word}" — grito repentino.`
      : "Sin rafaga en mayusculas.",
  },
  46: {
    name: "Fragmentos que se apagan (yo solo... dejalo)",
    detail: (hit) => hit.triggered
      ? "Pensamiento que se apaga o abandonado detectado."
      : "Sin fragmento que se apaga.",
  },
  47: {
    name: '"No sabes nada" en cualquier lugar',
    detail: (hit) => hit.triggered
      ? 'La frase "no sabes nada" aparece en el mensaje.'
      : 'Sin "no sabes nada" en el mensaje.',
  },
  48: {
    name: '"Oye, lo siento si" en cualquier lugar',
    detail: (hit) => hit.triggered
      ? 'La frase "oye, lo siento si" aparece en el mensaje.'
      : 'Sin "oye, lo siento si" en el mensaje.',
  },
  49: {
    name: '"No se de que me hablas" en cualquier lugar',
    detail: (hit) => hit.triggered
      ? 'La frase "no se de que me hablas" aparece en el mensaje.'
      : "Sin frase de ese tipo en el mensaje.",
  },
  50: {
    name: '"Me han dicho que tu" en cualquier lugar',
    detail: (hit) => hit.triggered
      ? 'La frase "me han dicho que tu" aparece en el mensaje.'
      : 'Sin "me han dicho que tu" en el mensaje.',
  },
  51: {
    name: '"Te amo pero" en cualquier lugar — afecto seguido inmediatamente de un calificador',
    detail: (hit) => hit.triggered
      ? "Afecto seguido inmediatamente de un calificador — \"te amo pero\" es un patron clasico de manipulacion."
      : 'Sin "te amo pero" en el mensaje.',
  },
  52: {
    name: '"No me siento seguro" en las primeras 25 palabras o repetido',
    detail: (hit) => {
      if (hit.early && hit.occurrences > 1)
        return `"no me siento seguro" aparece en las primeras 25 palabras y se repite ${hit.occurrences} veces en total.`;
      if (hit.early) return '"no me siento seguro" aparece en las primeras 25 palabras.';
      if (hit.occurrences > 1) return `"no me siento seguro" se repite ${hit.occurrences} veces en total.`;
      return '"no me siento seguro" no se usa temprano ni repetidamente.';
    },
  },
  53: {
    name: '"Estas intentando controlarme" en cualquier lugar',
    detail: (hit) => hit.triggered
      ? 'La frase "estas intentando controlarme" aparece — una tactica de desviacion que transforma la responsabilidad en control.'
      : 'Sin "estas intentando controlarme" en el mensaje.',
  },
  54: {
    name: '"Deja de controlarme" en cualquier lugar',
    detail: (hit) => hit.triggered
      ? 'La frase "deja de controlarme" aparece — una desviacion defensiva que desplaza la culpa al acusador.'
      : 'Sin "deja de controlarme" en el mensaje.',
  },
  55: {
    name: "Palabras invalidantes/acusatorias en las primeras 35 palabras (loco, delirante, mentiras…)",
    detail: (hit) => hit.triggered
      ? `Encontrado "${hit.words}" en las palabras iniciales.`
      : "Ninguna de esas palabras en las primeras 35 palabras.",
  },
};

// Spanish summary opinions + prefixes (mirror the English/Italian ones)
export const ES_OPINIONS = [
  "Nada aqui levanta una bandera roja — el lenguaje se lee directo y coherente.",
  "Solo unos pocos marcadores surgieron — esto se inclina hacia la verdad, pero permanece atento.",
  "Un grupo moderado de marcadores aparecio — vale la pena prestar mas atencion.",
  "Una concentracion notable de marcadores surgio — conviene tener cautela.",
  "Una densidad preocupante de marcadores fue detectada — toma este mensaje en serio.",
  "Un volumen condenante de marcadores se activo — el engano parece probable.",
  "Un numero abrumador de marcadores se activo — esto señalala fuertemente el engano.",
];

export const ES_PREFIXES = [
  "El mensaje no muestra marcadores señalados.",
  "Un par de marcadores linguisticos y conductuales surgieron en este mensaje.",
  "Algunos marcadores linguisticos y conductuales fueron señalados en este mensaje.",
  "Varios marcadores linguisticos y conductuales fueron señalados en este mensaje.",
];

export const ES_MARKER_BANDS = [
  "ausencia de marcadores enganosos definitivos",
  "ligera presencia de marcadores enganosos",
  "presencia de marcadores enganosos",
  "presencia sustancial de marcadores enganosos",
  "presencia condenante de marcadores enganosos",
  "presencia abrumadora de marcadores enganosos",
];

export const ES_VERDICTS = {
  truthful: "Sincero",
  deceitful: "Engañoso",
  likelyTruthful: "Probablemente sincero",
  likelyDeceitful: "Probablemente engañoso",
};