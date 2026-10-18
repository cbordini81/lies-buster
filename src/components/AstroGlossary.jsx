import React from "react";
import localize from "@/lib/i18n/localize";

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
  SouthNode: { name: "South Node", meaning: "the soul's past — familiar patterns, innate gifts, and what you mastered before this life. It marks what's comfortable but no longer grows you, and what you're here to release. In synastry it can indicate an instant familiarity, as though the two souls have met before." },
  Vertex: { name: "Vertex", meaning: "the gate of fate — destined encounters and electric meetings that arrive unbidden. It marks where destiny walks in, often through other people. In synastry it is one of the most powerful indicators of a fated connection: when one person's planet hits the other's vertex, the meeting often feels meant." },
  Lilith: { name: "Black Moon Lilith", meaning: "the shadow-self — the wild, instinctual, exiled parts that were shamed or repressed, and the empowerment that comes from reclaiming them. She is the mean lunar apogee, a calculated point rather than a body. In the natal chart she shows where you carry a buried wildness and a cycle of suppression and eruption; in synastry she describes where one person's shadow activates the other's energy, often with magnetic intensity." },
  Chiron: { name: "Chiron", meaning: "the wounded healer — your core wound and the medicine born of having walked through it. It governs where you hurt and how that hurt, once tended, becomes your gift to others. In synastry it describes where one person's wound meets the other's capacity to heal or to trigger it." },
  Pallas: { name: "Pallas", meaning: "wisdom and strategy — pattern recognition, creative intelligence, and counsel. It governs how you see the bigger picture, solve problems, and offer guidance. In synastry it describes the mental and strategic connection between two people." },
  Juno: { name: "Juno", meaning: "commitment and fidelity — soul-contracts, marriage, and devoted partnership. It governs the bonds you pledge and the faithfulness you honor, in love and in work. In synastry it is a key indicator of the kind of partnership the two people are built for." },
  Vesta: { name: "Vesta", meaning: "the sacred flame — not the hearth itself but the fire within it, the central, self-perpetuating flame of life and purpose. Vesta is the keeper of the fire that cannot go out: the devotion that is also a calling, the focus that knows no grey areas, the willingness to sacrifice for what you cherish. She governs where you are willing to give everything for what matters most, the work you do because you cannot possibly think of doing anything else. In the natal chart she shows where you carry an absolute knowing of your purpose; in synastry she describes where one person's devotion tends the other's flame — the shared focus or sacred commitment that binds two people to a purpose." },
  Ceres: { name: "Ceres", meaning: "the mothering principle — nurturing, nourishment, and the cycles of giving, losing, and returning. Named for the Roman goddess of agriculture and fertility (Greek Demeter), Ceres rules food, the land, transitions in a woman's life, motherhood, and family bonds. She is connected to grief and separation: in myth, Ceres lost her daughter Persephone to the underworld and struck a deal that brought her back for part of each year, the origin of the seasons. She governs how you nurture and how you need to be nurtured, your relationship to the ordinary and the natural, and the grief that comes from loss and the cycles of return. In the natal chart she shows your caregiving style; in synastry she describes the nurturing dynamic between two people, where care is given and received, and where the cycles of attachment and separation play out." },
  Eros: { name: "Eros", meaning: "primal desire — passion, the creative life force, and soul-desire. It governs what pierces and moves you, body and soul, and the hunger that makes life feel alive. In synastry it describes the erotic and soul-level attraction between two people." },
  Amor: { name: "Amor", meaning: "the heart's true longing — love that sees the soul rather than the surface. It governs what you love at the deepest level, beneath all conditioning and expectation. In synastry it describes the soul-level love that two people may share." },
  Destiny: { name: "Destiny (Destinn)", meaning: "the fate we pick for ourselves — the intersection of what we are predestined for and our own free will. Named after the Czech opera singer Ema Destinn, this asteroid correlates with our idea of destiny and relates to the Vedic concept of dharma: the soul's calling that expresses through choice rather than compulsion. It marks where you manifest your fate of choice, where the universe seems to conspire to get you where you need to be, and where your actions affect others even when you only focus on yourself. In the natal chart it shows the starting point for your journey and the real-world avenues you may pick to embody your purpose; in synastry it describes where the relationship feels like it serves a larger design, where the meeting seems to serve both people's evolution, and where a shared mission or sense of meaning may unfold." },
  Karma: { name: "Karma", meaning: "the threads of cause and consequence — from the Sanskrit 'karman', meaning 'to do' or 'to work'. Karma is not destiny itself but the action that leads to it: the doing, and the consequences that follow from the doing. It governs the unfinished business you carry, the patterns that seem to repeat across lifetimes, and the reckonings that find you when events feel fated and out of your grasp. In the natal chart it shows where you carry a sense of karmic significance, where your actions carry weight beyond the visible; in synastry it describes where one person's actions trigger something fated in the other, where the relationship carries a sense of debts and repayments, and where patterns the two people are meant to work through together may surface." },
  Atlas: { name: "Atlas", meaning: "endurance and burden — the one who holds up the world. It governs the weight you carry, your stamina, and the question of what is truly yours to bear. In synastry it can describe where one person carries weight for the other, for better or for worse." },
  Industria: { name: "Industria", meaning: "devotion to work — from the Latin for activity, industriousness, energy, zeal, and care. Industria represents the careers and vocations we pursue quite naturally, the work that seems woven into our DNA and aligned with who we are. It governs your dedication to your craft, the meaning you find in sustained effort, and the industry or field you are meant to build in. In the natal chart it shows your long-term vocational direction and the kind of devoted work you are built for; in synastry it describes the shared work ethic, the vocational connection, or the way one person's craft and the other's energy complement each other in purpose." },
  Fortuna: { name: "Fortuna", meaning: "the wheel of fortune — the Roman goddess of luck, good and bad, who spins the wheel and turns the tide for or against you. Daughter of Jupiter, she represents our approach to luck, where we feel fortunate or shortchanged, and the cycles of abundance and loss. She is the symbol of 'what goes around comes around', reminding us that when we are at our lowest the only way is up, and that the peaks are not eternal. She governs your relationship with ease, receiving, and the flow of good things, and how you view fate and luck in general. In the natal chart she shows where you may experience the highs and lows of abundance; in synastry she describes where one person feels like a lucky star to the other, where the relationship brings a sense of fortune or blessing, and where the wheel may turn in favour of the bond." },
  Valentine: { name: "Valentine", meaning: "pure, sacrificial love — the 'I will die for you' asteroid. Valentine represents love in its most selfless form: the willingness to sacrifice everything for the beloved, the heart given wholly, and the love language that goes beyond the superficial. It governs your capacity to love without reservation, to give everything for the one you cherish, and to understand the nature of sacrifice, power, and love. In the natal chart it shows where you carry a capacity for selfless devotion and the kind of hearts you magnetise; in synastry it is one of the most powerful love asteroids, describing where the relationship carries a quality of sacrificial devotion, where one person may give everything for the other, and where the love language of sacrifice teaches both parties about the nature of selfless love." },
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
      <span className="font-semibold text-[13px]" style={{ fontFamily: SERIF, color: INK }}>
        {name}
      </span>
      <span className="text-[12px] leading-relaxed italic" style={{ fontFamily: SERIF, color: MUTE }}>
        {meaning}
      </span>
    </div>
  );
}

export default function AstroGlossary() {
  return localize(
    <div
      className="p-5 rounded-2xl mt-6"
      style={{
        background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
        boxShadow: "0 4px 24px rgba(80,60,30,0.1), inset 0 0 60px rgba(180,150,100,0.12)",
      }}
    >
      <h4 className="text-sm font-semibold mb-1 text-center" style={{ fontFamily: SERIF, color: INK }}>
        Celestial Identity
      </h4>
      <p className="text-[11px] italic mb-4 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
        The meaning of every planet, point, asteroid, and angle in your chart
      </p>

      <div className="space-y-5">
        {GROUPS.map((group) => {
          const entries = group.keys
            .filter((k) => BODIES[k])
            .map((k) => ({ name: BODIES[k].name, meaning: BODIES[k].meaning }));
          if (entries.length === 0) return null;
          return localize(
            <div key={group.title}>
              <p
                className="text-[11px] font-semibold uppercase tracking-wide mb-2 pb-1 border-b"
                style={{ fontFamily: SERIF, color: GOLD, borderColor: PARCHMENT_SHADOW }}
              >
                {group.title}
              </p>
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5">
                {entries.map((e) => (
                  <GlossaryEntry key={e.name} name={e.name} meaning={e.meaning} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}