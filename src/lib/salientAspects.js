// Which contacts a reading is actually made of.
//
// Two full charts meet in around three hundred contacts, most of them one minor
// asteroid to another at six degrees of orb. Listed in the order they were
// computed, that buries the handful that carry the reading. These are ranked by
// the bodies involved and by how exact the contact is, so the strongest few
// lead and the rest can still be opened underneath.
const BODY_WEIGHT = {
  Sun: 6,
  Moon: 6,
  Ascendant: 6,
  Mercury: 5,
  Venus: 5,
  Mars: 5,
  Midheaven: 5,
  Descendant: 5,
  ImumCoeli: 4,
  Jupiter: 4,
  Saturn: 4,
  NorthNode: 4,
  SouthNode: 4,
  Pluto: 4,
  Uranus: 3,
  Neptune: 3,
  Chiron: 3,
  Vertex: 3,
  PartOfFortune: 2,
};

const DEFAULT_WEIGHT = 1;

export function aspectWeight(aspect) {
  const bodies = (BODY_WEIGHT[aspect.planetA] ?? DEFAULT_WEIGHT) + (BODY_WEIGHT[aspect.planetB] ?? DEFAULT_WEIGHT);
  const exactness = aspect.orb <= 1 ? 3 : aspect.orb <= 2 ? 2 : aspect.orb <= 3.5 ? 1 : 0;
  return bodies + exactness - aspect.orb * 0.25;
}

export function salientAspects(aspects, limit) {
  if (!Array.isArray(aspects)) return [];
  return [...aspects].sort((a, b) => aspectWeight(b) - aspectWeight(a)).slice(0, limit);
}