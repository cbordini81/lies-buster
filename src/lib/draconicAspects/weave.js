// A full Draconic reading for any pair of bodies.
//
// The pair books hold a written line for most combinations, but a line is not a
// reading: it names the two forces and stops. This weaver gives every aspect the
// same moves — the two soul-forces named by their own essences, the geometry
// standing between them, the line already written for the pair when there is one,
// and what the configuration asks of this life — so an aspect is never answered
// with a sentence that could belong to any other pair.

import { planetSubject } from "@/lib/soulI18n";

const ASPECT_PHRASE = {
  it: {
    conjunction: "in congiunzione",
    opposition: "in opposizione",
    trine: "in trigono",
    square: "in quadrato",
    sextile: "in sestile",
  },
  es: {
    conjunction: "en conjunción",
    opposition: "en oposición",
    trine: "en trígono",
    square: "en cuadratura",
    sextile: "en sextil",
  },
  en: {
    conjunction: "in conjunction",
    opposition: "in opposition",
    trine: "in trine",
    square: "in square",
    sextile: "in sextile",
  },
};

const OPEN = {
  it: (a, ea, b, eb, phrase) =>
    `Nel tema Draconico, ${a} — ${ea} — e ${b} — ${eb} — si incontrano ${phrase}.`,
  es: (a, ea, b, eb, phrase) =>
    `En la carta dracónica, ${a} — ${ea} — y ${b} — ${eb} — se encuentran ${phrase}.`,
  en: (a, ea, b, eb, phrase) =>
    `In the Draconic chart, ${a} — ${ea} — and ${b} — ${eb} — meet ${phrase}.`,
};

// The geometry sentence in every book opens by naming the chart, which the
// opening sentence has just done. Only the part after it is kept.
const GEOMETRY_LEAD = {
  it: /^Nel tema Draconico,\s*/i,
  es: /^En la carta dracónica,\s*/i,
  en: /^In the Draconic chart,\s*/i,
};

// English chart keys are not reading names: the reading says "the North Node".
const EN_NAME = {
  Sun: "the Sun", Moon: "the Moon",
  Mercury: "Mercury", Venus: "Venus", Mars: "Mars", Jupiter: "Jupiter",
  Saturn: "Saturn", Uranus: "Uranus", Neptune: "Neptune", Pluto: "Pluto",
  NorthNode: "the North Node", Vertex: "the Vertex",
  Ascendant: "the Ascendant", Descendant: "the Descendant",
  Midheaven: "the Midheaven", IC: "the IC",
  Pallas: "Pallas", Juno: "Juno", Amor: "Amor", Destinn: "Destinn",
  Valentine: "Valentine", Karma: "Karma", Aura: "the Aura",
};

// body: what the two forces do in a life under this geometry (the geometry
// itself is already stated, so this never repeats it).
// karmic: what the soul chose in it.
// work: what it asks of this life.
const TEXT = {
  it: {
    conjunction: {
      body: "Nel concreto l'una non si muove mai senza l'altra: ogni volta che una agisce, l'altra agisce con lei, nel dono come nel limite. Per questo ti è difficile dire dove finisca una e cominci l'altra, anche quando distinguerle ti servirebbe.",
      karmic: "L'anima ha scelto questa fusione molto prima di questa vita: è un tratto che porti addosso, non un'abitudine presa qui.",
      work: "Il lavoro è distinguerle abbastanza da poterle usare insieme con intenzione, invece di lasciarle agire come un solo istinto.",
    },
    opposition: {
      body: "Nel concreto tendi a vivere una delle due e a proiettare l'altra sugli altri — nelle relazioni, nelle scelte, nei momenti di svolta. Le persone che attiri portano spesso proprio la qualità che non ti concedi.",
      karmic: "L'anima ha scelto questo asse per imparare a tenere insieme due verità, invece di sceglierne una.",
      work: "Il lavoro è riportare a casa la parte proiettata: riconoscere che anche l'altra metà ti appartiene.",
    },
    trine: {
      body: "Nel concreto è una facilità che dai per scontata, proprio perché non ti è mai costata fatica: la usi senza nominarla, e per questo rischi di non spenderla dove servirebbe.",
      karmic: "È un'armonia già guadagnata: l'anima è arrivata sapendo già come si fa.",
      work: "Il lavoro non è costruirla ma spenderla: metterla al servizio di qualcosa che conta, invece di lasciarla inerte.",
    },
    square: {
      body: "Nel concreto è il punto in cui la vita ti mette alla prova più o meno allo stesso modo, ancora e ancora, finché non trovi una terza via. La frizione non è casuale: torna sempre dallo stesso lato.",
      karmic: "L'anima non ci è inciampata: ha scelto lei questa frizione, perché è lì che si forgia ciò che non sapeva ancora fare.",
      work: "Il lavoro è smettere di dare la colpa a una delle due e costruire la soluzione che le onora entrambe.",
    },
    sextile: {
      body: "Nel concreto l'occasione c'è, però va colta: non si presenta da sé. Se non la cerchi, le due forze restano vicine senza mai incontrarsi.",
      karmic: "È un invito lasciato aperto dal passato dell'anima: una possibilità che aspetta solo di essere raccolta.",
      work: "Il lavoro è accorgerti del momento in cui le due si cercano e approfittarne, invece di lasciarlo passare.",
    },
  },

  es: {
    conjunction: {
      body: "En lo concreto una nunca actúa sin la otra: cada vez que una se mueve, la otra se mueve con ella, en el don y en el límite. Por eso te cuesta decir dónde termina una y empieza la otra, incluso cuando distinguirlas te serviría.",
      karmic: "El alma eligió esta fusión mucho antes de esta vida: es un rasgo que llevas encima, no una costumbre aprendida aquí.",
      work: "El trabajo es distinguirlas lo suficiente para usarlas juntas con intención, en lugar de dejarlas actuar como un solo instinto.",
    },
    opposition: {
      body: "En lo concreto tiendes a vivir una de las dos y a proyectar la otra en los demás: en las relaciones, en las decisiones, en los momentos de giro. Las personas que atraes suelen traer justo la cualidad que no te concedes.",
      karmic: "El alma eligió este eje para aprender a sostener dos verdades a la vez en lugar de escoger una.",
      work: "El trabajo es traer de vuelta la parte proyectada: reconocer que la otra mitad también te pertenece.",
    },
    trine: {
      body: "En lo concreto es una facilidad que das por sentada, justo porque nunca te costó esfuerzo: la usas sin nombrarla, y por eso corres el riesgo de no gastarla donde haría falta.",
      karmic: "Es una armonía ya ganada: el alma llegó sabiendo cómo se hace.",
      work: "El trabajo no es construirla sino gastarla: ponerla al servicio de algo que importa en lugar de dejarla quieta.",
    },
    square: {
      body: "En lo concreto es el punto donde la vida te prueba más o menos de la misma manera, una y otra vez, hasta que encuentras una tercera vía. La fricción no es casual: vuelve siempre desde el mismo lado.",
      karmic: "El alma no tropezó con esto: eligió la fricción, porque es donde se forja lo que aún no sabía hacer.",
      work: "El trabajo es dejar de culpar a una de las dos y construir la solución que honra a ambas.",
    },
    sextile: {
      body: "En lo concreto la ocasión existe, aunque hay que tomarla: no se presenta por sí sola. Si no la buscas, las dos fuerzas quedan cerca sin encontrarse nunca.",
      karmic: "Es una invitación que el pasado del alma dejó abierta: una posibilidad que solo espera ser recogida.",
      work: "El trabajo es notar el momento en que las dos se buscan y aprovecharlo, en lugar de dejarlo pasar.",
    },
  },

  en: {
    conjunction: {
      body: "In practice one never moves without the other: whenever one acts, the other acts with it, in the gift as much as in the limit. That is why it is hard for you to say where one ends and the other begins, even when telling them apart would serve you.",
      karmic: "The soul chose this fusion long before this life: it is something you carry, not a habit learned here.",
      work: "The work is to tell them apart far enough to use them together on purpose, instead of letting them act as a single instinct.",
    },
    opposition: {
      body: "In practice you tend to live one and project the other onto other people — in relationships, in decisions, at every turning point. The people you attract often carry the very quality you do not allow yourself.",
      karmic: "The soul chose this axis to learn to hold two truths at once instead of picking one.",
      work: "The work is to bring the projected half home: to recognise that the other side belongs to you too.",
    },
    trine: {
      body: "In practice it is an ease you take for granted, precisely because it has never cost you anything: you use it without naming it, and so you risk never spending it where it is needed.",
      karmic: "This is a harmony already earned: the soul arrived knowing how to do it.",
      work: "The work is not to build it but to spend it — put it in service of something that matters instead of leaving it idle.",
    },
    square: {
      body: "In practice this is the place life tests you much the same way, again and again, until you find a third way through. The friction is not random: it always returns from the same side.",
      karmic: "The soul did not stumble into this: it chose the friction, because this is where what it did not yet know how to do gets forged.",
      work: "The work is to stop blaming one of the two and build the answer that honours both.",
    },
    sextile: {
      body: "In practice the opening is there, yet it has to be taken: it does not present itself. If you do not look for it, the two forces stay close without ever meeting.",
      karmic: "It is an invitation the soul's past left open — a possibility that is only waiting to be picked up.",
      work: "The work is to notice the moment the two reach for each other and use it, rather than let it pass.",
    },
  },
};

// "la scintilla eterna dell'anima — la luce che portavi…" → "la scintilla eterna dell'anima"
function shortEssence(text) {
  if (!text) return "";
  const cut = text.indexOf(" — ");
  return cut === -1 ? text : text.slice(0, cut);
}

function bodyName(planet, lang) {
  if (lang === "en") return EN_NAME[planet] || planet;
  return planetSubject(planet, lang);
}

function withoutLeadIn(text, lang) {
  if (!text) return "";
  const trimmed = text.replace(GEOMETRY_LEAD[lang], "");
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function weaveDraconicAspect({ planetA, planetB, aspect, lang = "en", written, bodies, geometry }) {
  const l = TEXT[lang] ? lang : "en";
  const text = TEXT[l][aspect];
  if (!text) return written || "";

  const a = bodyName(planetA, l);
  const b = bodyName(planetB, l);
  const ea = shortEssence(bodies?.[planetA]) || a;
  const eb = shortEssence(bodies?.[planetB]) || b;

  // A written line already carries the karmic tone, so the karmic sentence is
  // only added where the reading would otherwise be short of it.
  const middle = written ? [written, text.work] : [text.body, text.karmic, text.work];

  return [
    OPEN[l](a, ea, b, eb, ASPECT_PHRASE[l][aspect]),
    withoutLeadIn(geometry?.[aspect], l),
    ...middle,
  ]
    .filter(Boolean)
    .join(" ");
}