import React from "react";
import localize from "@/lib/i18n/localize";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { bodyName } from "@/lib/astroLabels";
import useGlossaryPack from "@/hooks/useGlossaryPack";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const PARCHMENT = "#f0e6d2";
const PARCHMENT_SHADOW = "#d3bfa0";

// What each body IS and how it shapes the chart — every planet, asteroid,
// point, and angle that can appear in a natal or synastry reading.
const BODIES = {
  Sun: { name: "Sun", meaning: "the vital core — your identity, vitality, ego, and conscious purpose. It governs your sense of self and the life force that drives you to express, create, and shine. In the natal chart it is the center around which everything else revolves; in synastry it is the essence one person brings into the other's life." },
  Moon: { name: "Moon", meaning: "the emotional self — your feelings, instincts, needs, and memory. It governs how you nurture and seek comfort, and the rhythms of your inner tides. In synastry, Moon contacts describe where one person's emotional nature meets the other's, for better or for worse." },
  Mercury: { name: "Mercury", meaning: "the mind and messenger — thought, communication, learning, and the exchange of ideas. It governs how you think, speak, write, and make sense of the world. In synastry it describes the mental connection between two people: how they talk, argue, and understand each other." },
  Venus: { name: "Venus", meaning: "the principle of love and value — beauty, affection, attraction, money, and what you cherish. It governs how you relate, what you find beautiful, and how you give and receive love. In synastry it is one of the key indicators of romantic and aesthetic compatibility." },
  Mars: { name: "Mars", meaning: "the drive and will — desire, action, courage, anger, and energy. It governs how you pursue what you want, fight for it, and assert yourself in the world. In synastry it describes sexual chemistry, shared drive, and where one person's will activates or clashes with the other's." },
  Jupiter: { name: "Jupiter", meaning: "growth and meaning — faith, optimism, abundance, wisdom, and expansion. It governs your beliefs, your luck, and where you reach for more of life. In synastry it describes where one person expands the other's horizons and brings generosity to the bond." },
  Saturn: { name: "Saturn", meaning: "structure and responsibility — discipline, time, limits, commitment, and authority. It governs your duties, your fears, and what you build to last. In synastry it is the glue of longevity: the contacts that make a relationship endure, sometimes at the cost of freedom." },
  Uranus: { name: "Uranus", meaning: "change and freedom — rebellion, originality, awakening, and sudden disruption. It governs where you break the old rules, seek the new, and wake up all at once. In synastry it describes the electric, unpredictable quality one person brings to the other's life." },
  Neptune: { name: "Neptune", meaning: "the oceanic — dreams, illusion, mysticism, and the dissolving of boundaries. It governs your imagination, your longing for the unseen, and the porous sensitivity that feels everything. In synastry it describes the spiritual or romantic idealisation between two people, and the risk of seeing what is not there." },
  Pluto: { name: "Pluto", meaning: "the underworld transformer — death and rebirth, deep power, and the soul stripped to its core. It governs your buried truths, your hunger for control, and the transformations that remake you. In synastry it is the most consuming contact: the bond that changes both people at a fundamental level." },
  NorthNode: { name: "North Node", meaning: "the soul's forward path — your karmic direction and the growth you came here to embrace. It points toward the future you're meant to grow into, even when it's uncomfortable. In synastry, one person's planet on the other's node often feels fated, as though the meeting serves both people's evolution." },
  SouthNode: { name: "South Node", meaning: "the soul's past — the familiar patterns, innate gifts, and mastered skills you carry into this life from before. It marks what is comfortable, what comes easily, and what you have already learned to do well: the self you were, the path of least resistance, the inheritance you did not have to earn. Its light is the natural talent that needs no effort, the deep familiarity that lets you rest, and the gifts that arrived with you rather than being built from scratch. Its shadow is the comfort that becomes a cage — the patterns so well-worn you cannot see out of them, the self that was complete in another chapter and now asks to be outgrown, and the regression toward what feels safe when the unfamiliar path of growth calls. The South Node is not a flaw to be eradicated but a chapter to be honoured and released; the North Node is where the next chapter is written. In synastry it can indicate an instant familiarity, as though the two souls have met before — a bond that feels inherited rather than built, for better or for worse." },
  Vertex: { name: "Vertex", meaning: "the gate of fate — destined encounters and electric meetings that arrive unbidden. It marks where destiny walks in, often through other people. In synastry it is one of the most powerful indicators of a fated connection: when one person's planet hits the other's vertex, the meeting often feels meant." },
  Lilith: { name: "Black Moon Lilith", meaning: "the shadow-self — the wild, instinctual, exiled parts that were shamed or repressed, and the empowerment that comes from reclaiming them. She is the mean lunar apogee, a calculated point rather than a body. In the natal chart she shows where you carry a buried wildness and a cycle of suppression and eruption; in synastry she describes where one person's shadow activates the other's energy, often with magnetic intensity." },
  Chiron: { name: "Chiron", meaning: "the wounded healer — your core wound and the medicine born of having walked through it. It governs where you hurt and how that hurt, once tended, becomes your gift to others. In synastry it describes where one person's wound meets the other's capacity to heal or to trigger it." },
  Pallas: { name: "Pallas", meaning: "wisdom and strategy — pattern recognition, creative intelligence, and counsel. It governs how you see the bigger picture, solve problems, and offer guidance. In synastry it describes the mental and strategic connection between two people." },
  Juno: { name: "Juno", meaning: "commitment and fidelity — soul-contracts, marriage, and devoted partnership. It governs the bonds you pledge and the faithfulness you honor, in love and in work. In synastry it is a key indicator of the kind of partnership the two people are built for." },
  Vesta: { name: "Vesta", meaning: "the sacred flame itself — not the goddess of the hearth but the fire within it, the central, self-perpetuating, eternal flame of life and purpose. Vesta is not about domestic contentment; she is the fire that drives you toward what you cannot not do with your life. She has no grey areas: when she sets her focus, there are no alternatives, and she will fly in the face of anyone who tells her otherwise. She is self-contained, with the supreme confidence of those who know they would make the ultimate sacrifice for what they love. She governs the work you do because you cannot possibly think of doing anything else, the courage and the willing surrender that allows you to hold on to what you cherish. Her dark side: she can urge you until you burn from within, forgetting that divine urgings sometimes have to wait. In the natal chart she shows where you carry an absolute, white-hot knowing of your purpose; in synastry she describes where one person's devotion tends the other's flame — the shared focus or sacred commitment that binds two people, and the quality of concentration that infuses whatever it touches with a touch of the absolute." },
  Ceres: { name: "Ceres", meaning: "the mothering principle — nurturing, nourishment, and the cycles of giving, losing, and returning. Named for the Roman goddess of agriculture and fertility (Greek Demeter), Ceres represents our love language, our parenting style, and our basic handling instructions. She is founded on the maternal archetype: how we care for others, how we need to be nurtured, our ability to let go, our grieving style, and how we react when our needs are not met. She can embody both our sustenance and our trauma. In myth, Ceres lost her daughter Persephone to the underworld and struck a deal for shared custody — the origin of the seasons. She remained half bitter and resentful, half abundant and plentiful, and she is not above dishing out powerful punishment in the form of her withdrawal when she does not get her way. She governs food, the land, transitions in a woman's life, motherhood, family bonds, and the grief of separation. In the natal chart she shows your caregiving style and your relationship to the ordinary and the natural; in synastry she describes the nurturing dynamic between two people — where care is given and received, where the cycles of attachment and separation play out, and where the withdrawal of care can be as powerful as its presence." },
  Eros: { name: "Eros", meaning: "primal desire — passion, the creative life force, and soul-desire. It governs what pierces and moves you, body and soul, and the hunger that makes life feel alive. In synastry it describes the erotic and soul-level attraction between two people." },
  Amor: { name: "Amor", meaning: "the heart's true longing — love that sees the soul rather than the surface. It governs what you love at the deepest level, beneath all conditioning and expectation. In synastry it describes the soul-level love that two people may share." },
  Destiny: { name: "Destiny (Destinn)", meaning: "the fate we pick for ourselves — the intersection of what we are predestined for and our own free will. Named after the Czech opera singer Ema Destinn, this asteroid has a triple role: it shows where you try to make your own destiny or rewrite whatever you consider your fate; it is the choices you make that eventually lead you to your fate; and it is your overall relationship with fate or destiny. It relates to the Vedic concept of dharma: the soul's calling that expresses through choice rather than compulsion. It marks where the universe seems to conspire to get you where you need to be, often through miracle-type incidents, and where your actions affect others even when you only focus on yourself. Astrology is always 50% fate, 50% free will, and Destinn is the key to manifesting your fate in ways that serve you rather than feel uncontrollable. In the natal chart it shows the starting point for your journey of remembering your dharma; in synastry it describes where the relationship feels like it serves a larger design, where the meeting seems to serve both people's evolution, and where a shared mission or sense of meaning may unfold." },
  Karma: { name: "Karma", meaning: "the balance between what we put out and what we receive — from the Sanskrit 'karman', meaning 'to do' or 'to work'. Karma is a Hindu concept relating to reincarnation, whereby all of one's acts, words, and thoughts are perfectly balanced over the course of a series of lifetimes. One is born into the world one had previously made: prior positive acts promote future benefit, while negative acts redound in harmful effects. Karma is not destiny itself but the action that leads to it — the doing, and the consequences that follow from the doing. It is an important aid in rejecting blame aimed at others for one's plight, and an understanding that we reap what we sow. Astrologically, it represents the results of our actions and the aptness of the circumstances which assail us, for good or ill. In the natal chart it shows where you carry a sense of karmic significance, where your actions carry weight beyond the visible; in synastry it describes where one person's actions trigger something fated in the other, where the relationship carries a sense of debts and repayments, and where patterns the two people are meant to work through together may surface." },
  Atlas: { name: "Atlas", meaning: "endurance and burden — the Titan condemned to hold up the celestial heavens on his shoulders. Named for the Greek god who carried the weight of the sky itself, Atlas governs the weight you carry: the duties, responsibilities, and inherited loads you took on or were handed to you, and the stamina required to hold them without being crushed. His central question is the one every bearer must answer: what is truly yours to carry, and what was never yours to begin with? His light is the quiet dignity of the one who endures, the resilience built through sustained effort, and the capacity to hold a great weight steady for the sake of something larger than yourself. His shadow is martyrdom — carrying the loads of others until your own shoulders give out, bearing without rest or complaint until resentment hardens into something that cannot be put down, and the collapse that comes when the bearer forgets that even a Titan is allowed to set the sky down. In the natal chart he shows where you carry a great weight and the strength forged in bearing it; in synastry he describes where one person carries weight for the other — for better or for worse — and where the question of whose burden it really is must be asked honestly." },
  Industria: { name: "Industria", meaning: "devotion to work — from the Latin for activity, industriousness, energy, zeal, and care. Industria represents the careers and vocations we pursue quite naturally, the work that seems woven into our DNA and aligned with who we are. It shows where we are the most industrious, hardworking, diligent, and disciplined, and the industry or field we are meant to build in. It is a long-term career asteroid: the kind of devoted work that is not a passing interest but a sustained calling, the craft that feels chained to your identity. It governs your dedication to your craft, the meaning you find in sustained effort, and the dignity of labour. In the natal chart it shows your long-term vocational direction and the kind of devoted work you are built for; in synastry it describes the shared work ethic, the vocational connection, or the way one person's craft and the other's energy complement each other in purpose." },
  Fortuna: { name: "Fortuna", meaning: "the wheel of fortune — the Roman goddess of luck, good and bad, who spins the wheel and turns the tide for or against you. From the Latin 'fors', meaning 'luck', she is the symbol of 'what goes around comes around' and the Tarot's Wheel of Fortune card. She represents not luck itself but our approach to luck: how we view good fortune and fate in general, where we feel fortunate or shortchanged, and the cycles of abundance and loss. She is often depicted with a steering oar in one hand and a cornucopia in the other, associated with the sea and the randomness of the tides. Her motto is 'Inconsistency is my very essence — rise up on my spokes if you like, but don't complain when you are cast back down.' She makes philosophers of us, reminding us that every low is a high in the making and every high is a low in the making. In the natal chart she shows where you spin the wheel of fortune for others without knowing what you do, and where you may experience the highs and lows of abundance; in synastry she describes where one person feels like a lucky star to the other — where just being in their presence brings blessing, and where the wheel may turn in favour of the bond or against it." },
  Valentine: { name: "Valentine", meaning: "pure, sacrificial love — the 'I will die for you' asteroid. Valentine represents love in its most selfless form: the willingness to sacrifice everything for the beloved, the heart given wholly, and the love language that goes beyond the superficial. It brings out the TRUE feelings of love, what can bind people in a way that makes them both feel as if they are fated to be together. It teaches both parties about sacrifice, power, and love — the understanding of a new love language that goes beyond 'I will die for you' into the ultimate sacrifice anyone can make. It governs your capacity to love without reservation, to give everything for the one you cherish, and shows the kind of hearts you magnetise — those who feel called to adore you just for being you. In the natal chart it shows where you carry a capacity for selfless devotion; in synastry it is one of the most powerful love asteroids, describing where the relationship carries a quality of sacrificial devotion, where one person may give everything for the other, and where the love language of sacrifice teaches both parties about the nature of selfless love." },
  Ascendant: { name: "Ascendant", meaning: "the rising sign and the face you wear — your persona, your body, your first impression, and the way you meet the world. It governs how you begin things and how others first see you. In synastry the Ascendant shows how one person experiences the other's presence at first contact." },
  Midheaven: { name: "Midheaven (MC)", meaning: "the highest point of the chart — your calling, your public standing, your reputation, and the direction you're meant to grow in the world. It governs your vocation and your visibility. In synastry it can describe how two people's public lives and callings interact." },
  Descendant: { name: "Descendant (DC)", meaning: "the western horizon — the place of the other, of partnership, encounter, and joining. It governs your bonds, your commitments, and what you seek or attract in another. In synastry it is the natural house of partnership: what one person brings to the other's relational life." },
  ImumCoeli: { name: "Imum Coeli (IC)", meaning: "the midnight point — your foundation, your home, your family roots, and the private self beneath everything you show the world. It governs where you come from and what holds you up. In synastry it can describe the private, domestic, or foundational connection between two people." },
};

const GROUPS = [
  {
    title: "The Luminaries & Planets",
    keys: ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"],
  },
  {
    title: "The Four Angles",
    keys: ["Ascendant", "Midheaven", "Descendant", "ImumCoeli"],
  },
  {
    title: "The Nodes & Fated Points",
    keys: ["NorthNode", "SouthNode", "Vertex", "Lilith"],
  },
  {
    title: "The Asteroids of Soul, Wound & Fate",
    keys: ["Chiron", "Ceres", "Pallas", "Juno", "Vesta", "Eros", "Amor", "Destiny", "Karma", "Atlas", "Industria", "Fortuna", "Valentine"],
  },
];

function GlossaryEntry({ name, meaning }) {
  return localize(
    <div className="flex flex-col gap-0.5">
      <span className="font-semibold text-[14px] sm:text-[13px]" style={{ fontFamily: SERIF, color: INK }}>
        {name}
      </span>
      <span className="text-[13px] sm:text-[12px] leading-relaxed italic" style={{ fontFamily: SERIF, color: MUTE }}>
        {meaning}
      </span>
    </div>
  );
}

// Each translated book is its own chunk: a reader of one language never
// downloads the other, and an English reader downloads neither.
const ASTRO_GLOSSARY_LOADERS = {
  it: () => import("@/lib/i18n/glossary/astroGlossary.it").then((m) => m.ASTRO_GLOSSARY_IT),
  es: () => import("@/lib/i18n/glossary/astroGlossary.es").then((m) => m.ASTRO_GLOSSARY_ES),
};

export default function AstroGlossary() {
  const { lang } = useLanguage();
  const G = useGlossaryPack(lang, ASTRO_GLOSSARY_LOADERS);

  // English keeps its own wording; the other languages read the translated
  // glossary, falling back to English for anything not yet carried over.
  const nameFor = (key) => (G ? G.names?.[key] || bodyName(key, lang) : BODIES[key].name);
  const meaningFor = (key) => G?.meanings?.[key] || BODIES[key].meaning;

  return localize(
    <div
      className="p-4 sm:p-5 rounded-[20px] sm:rounded-2xl mt-6"
      style={{
        background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
        boxShadow: "0 4px 24px rgba(80,60,30,0.1), inset 0 0 60px rgba(180,150,100,0.12)",
      }}
    >
      <h4 className="text-sm font-semibold mb-1 text-center" style={{ fontFamily: SERIF, color: INK }}>
        {G?.header?.title || "Celestial Identity"}
      </h4>
      <p className="text-[12px] sm:text-[11px] italic mb-4 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
        {G?.header?.subtitle || "The meaning of every planet, point, asteroid, and angle in your chart"}
      </p>

      <div className="space-y-5">
        {GROUPS.map((group) => {
          const entries = group.keys
            .filter((k) => BODIES[k])
            .map((k) => ({ key: k, name: nameFor(k), meaning: meaningFor(k) }));
          if (entries.length === 0) return null;
          return localize(
            <div key={group.title}>
              <p
                className="text-[11px] font-semibold uppercase tracking-wide mb-2 pb-1 border-b"
                style={{ fontFamily: SERIF, color: GOLD, borderColor: PARCHMENT_SHADOW }}
              >
                {G?.titles?.[group.title] || group.title}
              </p>
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3.5 sm:gap-y-2.5">
                {entries.map((e) => (
                  <GlossaryEntry key={e.key} name={e.name} meaning={e.meaning} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}