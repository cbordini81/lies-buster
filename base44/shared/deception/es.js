// Spanish word/phrase catalogs for deception detection.
// Merged with the English + Italian lists in the engine so the analyzer detects
// markers in any of the three languages.
//
// SERVER ONLY. This module is imported by backend functions and is never part
// of the client bundle: the marker lists, weights and scoring must not be
// downloadable from the published site.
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
  "no lo puedo creer", "me hiciste dano", "esto duele",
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
  "por consiguiente", "de ello se deduce", "asi pues",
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

export const ES_CREDIBILITY_ATTACK_74 = [
  "eres tan sospechoso", "eres tan desconfiado", "eres siempre sospechoso",
  "eres paranoico", "eres paranoica", "te lo estas imaginando", "te lo inventas",
  "en tu cabeza", "todo en tu cabeza", "eres inseguro", "eres insegura",
  "estas proyectando", "proyectas", "preguntate por que eres tan",
  "preguntate por que", "piensas demasiado", "estas viendo cosas que no hay",
  "te haces peliculas", "tienes problemas de confianza", "a lo mejor eres tu",
];

export const ES_MINIMIZATION_40 = [
  "no es gran cosa", "no es para tanto", "no es el fin del mundo",
  "estas exagerando", "no fue nada", "estas haciendo un drama",
  "estas siendo dramatico", "exagerando", "haciendo una montaña",
  "tormenta en un vaso de agua",
  "no fue tan grave", "no es tan grave", "no es para tanto",
  "peor de lo que era", "mucho peor de lo que era", "peor de lo que fue",
  "lo estas haciendo parecer peor", "lo estas exagerando",
  "haciendo un drama de nada", "estás inflando las cosas",
  "todos los demas", "todos verian", "cualquier otro diria",
];

// 75 — Negacion absoluta / inocencia sobre-afirmada ("nunca te he mentido sobre nada").
export const ES_ABSOLUTE_DENIAL_75 = [
  "nunca te he mentido sobre nada", "nunca te he mentido sobre nada",
  "nunca te he mentido", "nunca le he mentido", "nunca he mentido",
  "nunca te mentiria", "nunca he mentido sobre nada",
  "no te he mentido nunca", "nunca te he mentido en nada",
  "nunca te he mentido sobre nada",
];

// 85 — Convertir un asunto práctico (un problema de horarios, un retraso, un
// plan fallido) en un juicio sobre quién es la persona.
export const ES_CHARACTER_CLAIM_85 = [
  "convertir un problema de horarios en un juicio sobre mi caracter",
  "conviertes un problema de horarios en un juicio sobre mi caracter",
  "convierte un problema de horarios en un juicio sobre mi caracter",
  "conviertes un problema de horarios en un juicio",
  "convierte un problema de horarios en un juicio",
  "conviertes un problema de horarios en una acusacion",
  "convertir un problema de horarios en una acusacion",
  "conviertes un problema practico en un juicio",
  "convertir algo practico en un juicio",
  "conviertes algo practico en un juicio",
  "un problema de horarios en un juicio sobre mi caracter",
  "un problema de horarios se vuelve un juicio",
  "un problema practico en un juicio sobre mi",
  "en un juicio sobre mi caracter",
  "en un juicio sobre quien soy",
  "en una sentencia sobre mi caracter",
  "en un juicio sobre mi persona",
  "en una acusacion sobre mi caracter",
  "en una cuestion de caracter",
  "convertir esto en un juicio sobre mi caracter",
  "conviertes esto en un juicio sobre mi caracter",
  "estas juzgando mi caracter",
  "juzgar mi caracter",
  "poner en duda mi caracter",
  "pones en duda mi caracter",
  "ataque a mi caracter",
  "ataques a mi caracter",
  "que clase de persona soy",
  "que tipo de persona soy",
  "me estas haciendo pasar por una mala persona",
  "me haces pasar por una mala persona",
  "un problema de puntualidad en un juicio",
  "un retraso en un juicio sobre mi caracter",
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
  "mentirosa", "mentir", "mentiste", "menti", "mintio", "mintieron",
  "mentido", "engañar", "engano", "manipulacion",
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
  56: {
    name: "Respuesta selectiva (preguntas de deflexion que eluden el punto)",
    detail: (hit) => hit.triggered
      ? `Pregunta de deflexion "${hit.phrase}" — responde a una pregunta con un reto en vez del punto.`
      : "Ninguna deflexion de respuesta selectiva detectada.",
  },
  57: {
    name: "Cambio de linea temporal (referencias temporales cambiantes)",
    detail: (hit) => hit.triggered
      ? `${hit.words ? `Referencias temporales cambiantes ("${hit.words}")` : "Referencias temporales cambiantes"} — la linea temporal sigue moviendose.`
      : "Menos de tres referencias temporales cambiantes.",
  },
  58: {
    name: "Distanciamiento espontaneo ('se'/'la gente' en vez de 'yo')",
    detail: (hit) => hit.triggered
      ? `Frase de distanciamiento "${hit.phrase}" — habla de las acciones en abstracto en vez de asumirlas.`
      : "Ningun distanciamiento espontaneo detectado.",
  },
  59: {
    name: "Evasion de responsabilidad ('asi pasan las cosas', 'simplemente paso')",
    detail: (hit) => hit.triggered
      ? `Frase que evita responsabilidad "${hit.phrase}" — las elecciones presentadas como cosas que pasan.`
      : "Ningun lenguaje de evasion de responsabilidad detectado.",
  },
  60: {
    name: "Ambiguedad estrategica (palabras vagas de tiempo/lugar)",
    detail: (hit) => hit.triggered
      ? `Referencias vagas "${hit.words}" — los detalles mantenidos deliberadamente imprecisos.`
      : "Ninguna ambiguedad estrategica repetida.",
  },
  61: {
    name: "Inflacion de certeza (absolutamente, definitivamente, 100%…)",
    detail: (hit) => hit.triggered
      ? `${hit.count} palabras de certeza inflada — over-assertion de lo seguros que estan.`
      : "Ninguna inflacion de certeza detectada.",
  },
  62: {
    name: "Desequilibrio de detalles (detalles secundarios elaborados, punto clave dejado delgado)",
    detail: (hit) => hit.triggered
      ? `Desequilibrio — ${hit.total} palabras, una frase larga mas fragmentos cortos; la carga de detalles es desigual.`
      : "Ningun desequilibrio de detalles notable.",
  },
  63: {
    name: "Eco de la pregunta (replantear la pregunta en vez de responder)",
    detail: (hit) => hit.triggered
      ? `${hit.count} frase(s) repiten la pregunta sin responder — estancamiento.`
      : "Ningun eco de pregunta detectado.",
  },
  64: {
    name: "Control de la conversacion (limitar lo que se puede preguntar)",
    detail: (hit) => hit.triggered
      ? `Frase de control "${hit.phrase}" — intenta fijar los terminos de la conversacion.`
      : "Ningun lenguaje de control de conversacion detectado.",
  },
  65: {
    name: "Inversion de culpa (dirigir la atencion al que pregunta)",
    detail: (hit) => hit.triggered
      ? `Frase de inversion de culpa "${hit.phrase}" — devuelve el escrutinio hacia ti.`
      : "Ninguna inversion de culpa detectada.",
  },
  66: {
    name: "Reaseguramiento prematuro (reaseguramiento en las palabras iniciales)",
    detail: (hit) => hit.triggered
      ? `Reaseguramiento prematuro "${hit.phrase}" en las primeras 40 palabras — ofrece consuelo antes de que se pida.`
      : "Ningun reaseguramiento prematuro en las palabras iniciales.",
  },
  67: {
    name: "Ediciones narrativas inexplicadas (en realidad, espera, o sea…)",
    detail: (hit) => hit.triggered
      ? `${hit.count} autocorrecciones — la historia se edita en tiempo real.`
      : "Ninguna edicion narrativa inexplicada detectada.",
  },
  68: {
    name: "Sobre-acomodacion (asentimiento repetido para cerrar el escrutinio)",
    detail: (hit) => hit.triggered
      ? `${hit.count} frases de acuerdo — asentir amplio en vez de aclarar.`
      : "Ninguna sobre-acomodacion detectada.",
  },
  69: {
    name: "Asimetria de memoria (recuerdo nitido para detalles favorables, vago para el punto clave)",
    detail: (hit) => hit.triggered
      ? "Declara memoria clara para algunos detalles pero memoria pobre para el punto clave — el recuerdo es selectivo."
      : "Ninguna asimetria de memoria detectada.",
  },
  70: {
    name: "Prueba de limites con humor ('bromeo' despues de una afirmacion)",
    detail: (hit) => hit.triggered
      ? `Descargo humoristico "${hit.phrase}" — lanza una afirmacion y se retira tras una broma si lo desafian.`
      : "Ninguna prueba de limites con humor detectada.",
  },
  71: {
    name: "Inversion preventiva de la incredulidad ('ya decidiste no creerme')",
    detail: (hit) => hit.triggered
      ? `Frase de inversion "${hit.phrase}" — desvia la atencion hacia el supuesto sesgo de quien pregunta.`
      : "Ninguna inversion preventiva de la incredulidad detectada.",
  },
  72: {
    name: "Deflexion por pregunta repetida ('ya te lo dije', 'por que sigues preguntando')",
    detail: (hit) => hit.triggered
      ? `Frase de deflexion "${hit.phrase}" — resiste la pregunta en lugar de resolverla.`
      : "Ninguna deflexion por pregunta repetida detectada.",
  },
  73: {
    name: "Inutilidad de la respuesta / agotamiento defensivo ('lo que sea que diga no basta', 'cansado de explicarme')",
    detail: (hit) => hit.triggered
      ? `Frase de inutilidad/agotamiento "${hit.phrase}" — presenta mas respuestas como inutiles para cerrar el escrutinio.`
      : "Ningun lenguaje de inutilidad de la respuesta o agotamiento defensivo detectado.",
  },
  74: {
    name: "Ataque a la credibilidad de quien pregunta ('eres tan sospechoso', 'eres paranoico')",
    detail: (hit) => hit.triggered
      ? `Frase de ataque al caracter "${hit.phrase}" — presenta la sospecha de quien pregunta como un defecto personal para desacreditar las preguntas.`
      : "Ningun ataque a la credibilidad de quien pregunta detectado.",
  },
  75: {
    name: 'Negacion absoluta ("nunca te he mentido sobre nada")',
    detail: (hit) => hit.triggered
      ? `Negacion categorica "${hit.phrase}" — afirmar una honestidad total sobre todo y para siempre, un patron que a menudo acompana la defensividad mas que una transparencia real.`
      : "Ningun lenguaje de negacion categorica detectado.",
  },
  76: {
    name: "Resumen vago de la cronologia / detalles sin explicar ('eso es basicamente lo que paso')",
    detail: (hit) => hit.triggered
      ? `Formulacion vaga sobre la cronologia "${hit.phrase}" — una secuencia general cerrada con un resumen en lugar de los detalles pedidos.`
      : "Ningun resumen vago de la cronologia detectado.",
  },
  77: {
    name: "Rechazo de la responsabilidad sobre un chequeo pedido ('no pensaba que tenia que reportar cada parada')",
    detail: (hit) => hit.triggered
      ? `Frase que reencuadra el pedido "${hit.phrase}" — trata el chequeo pedido como una exigencia irrazonable en lugar de responder.`
      : "Ningun rechazo de la responsabilidad sobre un chequeo pedido detectado.",
  },
  78: {
    name: "Explicaciones alternativas que desvian la responsabilidad ('quizas lo gastaste tu', 'o quizas alguien lo movio')",
    detail: (hit) => hit.triggered
      ? `Explicaciones alternativas "${hit.phrase}" — señala a otro culpable o a otra version de tus acciones en lugar de los detalles pedidos.`
      : "Ninguna explicacion alternativa que desvie la responsabilidad detectada.",
  },
  79: {
    name: "Cambio encubierto admitido en un documento compartido",
    detail: (hit) => hit.triggered
      ? `Cambio admitido "${hit.phrase}" — el documento se modifico despues de que ya lo habias visto, sin avisar.`
      : "Ningun cambio encubierto admitido detectado.",
  },
  80: {
    name: 'Omision admitida ("no te lo dije")',
    detail: (hit) => hit.triggered
      ? `Omision admitida "${hit.phrase}" — el cambio se callo en vez de declararse.`
      : "Ninguna omision admitida detectada.",
  },
  81: {
    name: 'Peticion de dejar el asunto fuera del registro ("no reabras el historial")',
    detail: (hit) => hit.triggered
      ? `Peticion de supresion "${hit.phrase}" — te pide no sacar, reabrir ni revisar el asunto.`
      : "Ninguna peticion de dejar el asunto fuera del registro detectada.",
  },
  82: {
    name: 'Propuesta de seguir con la version modificada ("quedemonos con los datos actualizados")',
    detail: (hit) => hit.triggered
      ? `Propuesta "${hit.phrase}" — mantener la version modificada y continuar desde ahi.`
      : "Ninguna propuesta de seguir con la version modificada detectada.",
  },
  83: {
    name: "Peso de los favores pasados usado como palanca ('siempre he estado para ti')",
    detail: (hit) => hit.triggered
      ? `Palanca sobre los favores pasados "${hit.phrase}" — la lealtad pasada se presenta como respuesta al reclamo presente, asi el episodio se pesa contra una historia de buen comportamiento en lugar de atenderse.`
      : "Ningun uso de los favores pasados como palanca detectado.",
      },
      84: {
      name: "Deflexion al sesgo previo ('ya estabas molesto conmigo la semana pasada, quizas por eso se siente mas grande')",
      detail: (hit) => hit.triggered
      ? `Formulacion sobre el sesgo previo "${hit.phrase}" — la molestia presente se explica como arrastre de una irritacion anterior en lugar de atenderse.`
      : "Ninguna deflexion al sesgo previo detectada.",
      },
      85: {
      name: "Asunto practico convertido en un juicio sobre el caracter ('convertir un problema de horarios en una acusacion sobre mi caracter')",
      detail: (hit) => hit.triggered
      ? `Encuadre sobre el caracter "${hit.phrase}" — un asunto practico se convierte en un juicio sobre quien eres, asi que la pregunta queda sin responder.`
      : "Ningun asunto practico convertido en un juicio sobre el caracter detectado.",
      },
      86: {
      name: "Repeticion circular (disculpa repetida, la misma peticion dicha otra vez, un punto al que se vuelve)",
      detail: (hit) => hit.triggered
      ? `El mensaje vuelve sobre si mismo: ${(hit.matches || []).join("; ")}. Se repasa terreno ya cubierto en lugar de hacer avanzar el relato.`
      : "Ninguna repeticion circular detectada.",
      },
      87: {
      name: "Culpa sin nombrar (se admite un agravio sin decir nunca que se hizo)",
      detail: (hit) => hit.triggered
      ? `Admision "${hit.phrase}" sin ningun acto nombrado en el mensaje — hay pesar, pero nunca sobre algo concreto, asi que no hay nada que responder ni reparar.`
      : "Ninguna admision abstracta de culpa detectada.",
      },
      89: {
      name: "Sentimientos del otro escritos por el (se predice lo que siente, decidio o hara)",
      detail: (hit) => hit.triggered
      ? `Los sentimientos de quien lee se deciden por el ${(hit.matches || []).length} veces — su estado interior se establece en lugar de preguntarse, asi la conversacion se cierra aunque parezca abierta.`
      : "Ninguna escritura de los sentimientos del otro detectada.",
      },
      96: {
      name: "Despedida cerrada que deja un gancho (adios mas lenguaje de vinculo permanente)",
      detail: (hit) => hit.triggered
      ? `La despedida une "${hit.phrase}" a un vinculo permanente — el mensaje se declara definitivo mientras ata a quien escribe con quien lee para siempre, asi el final es tambien una invitacion a volver.`
      : "Ninguna despedida que deja un gancho detectada.",
      },
      97: {
      name: "Precision no pedida (diez minutos como mucho…)",
      detail: (hit) => hit.triggered
      ? `Una cifra exacta se ofrece sin que nadie la haya pedido ("${hit.phrase}") — la precision sirve para que se le crea mas que para responder, y se lee como un detalle ensayado.`
      : "Ninguna precision no pedida detectada.",
      },
      88: {
      name: "Confianza exigida en lugar de una explicación",
      detail: (hit) => hit.triggered
      ? `Se pide confianza en lugar de una explicación ("${hit.phrase}") — se pide que se le crea en vez de decir qué pasó, así que la cuestión pasa a ser si confías en él, no qué hizo.`
      : "Ninguna exigencia de confianza en lugar de una explicación.",
      },
      90: {
      name: "Se defiende el carácter en lugar de explicar el hecho",
      detail: (hit) => hit.triggered
      ? `La defensa trata de quién es ("${hit.phrase}"), no de lo que se le preguntó — el carácter queda en el banquillo en lugar del hecho, y se ofrece buen carácter donde se debía una explicación.`
      : "Ninguna defensa del carácter en lugar de una respuesta.",
      },
      91: {
      name: "Negación en condicional (lo que habría hecho, no lo que hizo)",
      detail: (hit) => hit.triggered
      ? `La negación se apoya en una hipótesis ("${hit.phrase}") — niega lo que alguien así habría hecho en una historia que él mismo escribió, que no es negar lo que pasó.`
      : "Ninguna negación en condicional.",
      },
      92: {
      name: "Se ataca la fuente en lugar de responder",
      detail: (hit) => hit.triggered
      ? `La pregunta se desvía a quién lo dijo ("${hit.phrase}") en lugar de a si es cierto — se juzga a quien lo contó, así que la acusación nunca se responde.`
      : "Ningún ataque a la fuente de la acusación.",
      },
      93: {
      name: "Confesión señuelo (algo pequeño concedido con énfasis)",
      detail: (hit) => hit.triggered
      ? `Se concede un punto menor y se cierra el tema en la misma frase ("${hit.phrase}") — la admisión es real, así que parece honestidad, mientras lo que de verdad se preguntaba nunca se toca.`
      : "Ninguna confesión señuelo detectada.",
      },
      94: {
      name: "El hecho redefinido en lugar de explicado",
      detail: (hit) => hit.triggered
      ? `Se discute qué significa el hecho ("${hit.phrase}") en lugar del hecho mismo — si no es mentir por definición, no hay nada que explicar.`
      : "Ninguna redefinición del hecho.",
      },
      95: {
      name: "Aval por interpuesta persona (otros ofrecidos como prueba)",
      detail: (hit) => hit.triggered
      ? `Se ofrece a otras personas como prueba ("${hit.phrase}") — se alinean testigos en lugar de una explicación, aunque ninguno estaba en el momento que se discute.`
      : "Ningún aval por interpuesta persona.",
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