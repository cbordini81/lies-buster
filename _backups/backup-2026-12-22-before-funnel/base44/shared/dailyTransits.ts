// dailyTransits.ts — the engine behind the Dailies reading.
//
// Method, in the order the transit guides insist on:
//  1. Start from the natal chart: the chart's promise comes first, the sky only
//     times it.
//  2. Hierarchy of what matters: the angles and the Sun/Moon first, then the
//     personal planets, and among the transiting bodies the Moon as the day's
//     emotional weather, the Sun as the day's focus, Mercury as words and small
//     decisions, Venus as value and affection, Mars as drive and heat.
//  3. Fast transits are triggers, not chapters: they pinpoint a day's event, so
//     the orbs are kept tight (a couple of degrees) exactly as a fast-moving
//     contact deserves. The Moon moves ~13°/day, so a 3° contact is a few hours.
//  4. The aspect gives the dynamic: conjunction = intensification and reset,
//     sextile = an opportunity that needs a step, square = useful friction,
//     trine = flow to consolidate, opposition = the mirror of the other person.
//  5. The natal house the body is passing through gives the setting, and the
//     natal point it touches gives the life it lands on.
//  6. Retrograde motion means the same ground walked twice: review, re-check,
//     expect the repeat, do not force.
//  7. Transits are temporary weather. The brief never issues a verdict from a
//     passing mood — it names what the day favours, what it warns about, and
//     what is better left until tomorrow.
//
// Everything above is used to produce plain practical notes. The reading the
// member reads names none of it.

import { DateTime } from 'npm:luxon@3.5.0';
import {
  julianDay, gmst, ascendant, midheaven, planetLongitude, computePlanets,
  placidusHouses, houseOf, rev, angularDiff, signedMotion, positionOf, northNode, ZODIAC
} from './astronomy.ts';
import { BODY_PRAXIS, ASPECT_TONE, TARGET_FIELD, HOUSE_FIELD, RETROGRADE_NOTE, LOVE_PRAXIS, SIXTH_HOUSE_CARE, SIXTH_HOUSE_UPKEEPS, SELF_BELIEF_FIELD, SELF_BELIEF_MOVES, COMMS_TECH_PRAXIS, NEPTUNE_FOG, NEPTUNE_CLEAR_MOVES, CAUTION_FRAMES, MONEY_PRAXIS, MONEY_SCENES, LOVE_QUIET_NOTES, LOVE_QUIET_SCENES, BRIGHT_IDEA, OPENING_VOICE, BODY_SCENES, HOUSE_SCENES, LOVE_SCENES, OPENING_MOVES, CLOSING_MOVES, STOCK_PHRASES, LOVE_MOVES } from './dailyPraxis.ts';
// The Moon and Fast are read point by point rather than body by body: what the
// Moon does depends on the natal point it lands on and the shape it meets it
// with, and Fast's hurry is felt differently in the mind, in love, in drive and
// in duty. Both tables are shared with nothing else, and neither is ever named
// in the reading.
import { MOON_TO_NATAL, MOON_VOICE, type MoonAspect } from './moonPraxis.ts';
import { momentParts, heartParts, partsLine, heartLine } from './momentParts.ts';
import { adviceFor } from './adviceForge.ts';
import { FAST_TO_NATAL, FAST_VOICE } from './fastPraxis.ts';
import { isBirthDateInRange, MIN_BIRTH_YEAR, MAX_BIRTH_YEAR } from './birthDate.ts';

// The bodies the daily brief watches: the luminaries, the personal planets,
// asteroid 27719 Fast — the body of speed and hurry — and the slow ones: Saturn for
// duty, the nodal axis for direction, and Jupiter for what is being offered. Each
// stands at its own real longitude: the node from its standard mean formula,
// everything else from its orbital elements, so every contact below is a true
// angular measurement against the chart.
export const TRANSIT_BODIES = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Saturn', 'NorthNode', 'Jupiter', 'Fast'];

// The three that move too slowly to be today's news. A contact from any of them
// stands for weeks rather than hours, so it never leads the day: it is kept out of
// the day-sized notes entirely and carried separately as the season they are in.
// Jupiter belongs here rather than with the day: it crosses one sign a year, so a
// contact from it is an open door for months, and reporting it as this morning's
// weather would be a lie about the sky.
const SLOW_BODIES = new Set(['Saturn', 'NorthNode', 'Jupiter']);

// Only these can ever appear retrograde. The Sun and the Moon never do, and
// neither does the node: the mean node regresses every day of its life, which is
// its nature rather than a turning, so reading it as retrograde would be a mistake
// of the arithmetic rather than a fact about the sky.
const CAN_RETROGRADE = new Set(['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Fast']);

// Fast-transit orbs. Wide enough to catch the day's live contacts, tight enough
// that a Moon contact still means "today" rather than "this week".
const ASPECTS = [
  { name: 'conjunction', angle: 0, orb: 3 },
  { name: 'opposition', angle: 180, orb: 3 },
  { name: 'square', angle: 90, orb: 2.5 },
  { name: 'trine', angle: 120, orb: 2.5 },
  { name: 'sextile', angle: 60, orb: 2 },
];

// The points a fast transit can meaningfully touch, and what each one is worth.
const TARGET_WEIGHT: Record<string, number> = {
  Ascendant: 1.3, Midheaven: 1.3, Sun: 1.3, Moon: 1.3,
  Mercury: 1.05, Venus: 1.05, Mars: 1.05,
};
const TARGETS = [
  'Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto',
  'NorthNode', 'SouthNode', 'Lilith', 'Chiron', 'Ascendant', 'Descendant', 'Midheaven', 'IC',
];

const BODY_WEIGHT: Record<string, number> = { Sun: 1.2, Moon: 1.15, Mercury: 1.1, Venus: 1.0, Mars: 1.3, Fast: 1.15, Saturn: 0.95, Jupiter: 0.9, NorthNode: 0.85 };
const ASPECT_WEIGHT: Record<string, number> = { conjunction: 1.15, square: 1.1, opposition: 1.0, trine: 0.85, sextile: 0.75 };

const HARD = new Set(['square', 'opposition']);

// The chart points a person's belief in themselves is held in: the Sun and Moon
// (who they are and what steadies them), Mars and Saturn (their nerve and their
// authority), and the Ascendant (how they meet the day). A hard contact to one of
// them is the day pressing on that belief, and the brief is asked to answer it.
const SELF_BELIEF_POINTS = new Set(['Sun', 'Moon', 'Ascendant', 'Mars', 'Saturn']);

// The chart points the member's communication and their tools are held in: Uranus
// (the interruption nobody asked for), the Nodes (the new room where their words
// are unpractised, the old conversation they keep having) and the Midheaven (how
// they are seen at work). A hard contact to one of them and the day's snags
// arrive in words and devices, and the brief hands them a way through it.
const COMMS_POINTS = new Set(['Uranus', 'NorthNode', 'SouthNode', 'Midheaven']);

// Where the day's good idea lands. An easy contact to the natal Sun, Jupiter or
// Neptune is the day opening something that moves the whole board, and the brief
// says so outright: a brilliant idea, a real game changer, is at hand.
const BRIGHT_POINTS = new Set(['Sun', 'Jupiter', 'Neptune']);
const BENEFIC_ASPECTS = new Set(['conjunction', 'sextile', 'trine']);

// A hard contact to a house cusp — the day pressing on that room of life. On a
// cusp a conjunction is hard too: it sets the room alight. The orb is tighter
// than for a planet, because a cusp is a point on the ecliptic rather than a
// body with mass: it either carries today's contact or it does not.
const CUSP_HARD = new Set(['conjunction', 'square', 'opposition']);
const CUSP_ORB = 3;

// The four angles are the one part of the chart that cannot be read without a
// birth time. They are left out entirely when none was given.
const ANGLE_TARGETS = new Set(['Ascendant', 'Descendant', 'Midheaven', 'IC']);

function signOf(longitude: number) {
  return ZODIAC[Math.floor(rev(longitude) / 30) % 12];
}

// Two members read on the same morning are read from the same sky, so two charts
// touched on the same point by the same aspect are handed notes whose substance
// is honestly the same — that part stays. What must never be the same is the
// sentence: two people born twenty years apart were reading openings written in
// the very same words, because everything they were handed was one shared string.
// So the wording and the concrete moment are now drawn per chart, from a seed
// made out of the member's own birth details, and the same advice never arrives
// twice in the same words to two different people.
function chartSeed(natal: any, when: DateTime): number {
  // The seed is taken from the chart itself rather than from its signs. Two
  // people born the same day twenty years apart can share a sun sign, a moon sign
  // and a rising sign, and a seed built from those alone handed them the same
  // moment in the same words — which is precisely what they noticed. The degrees
  // the bodies actually stand at differ between those two charts, so the
  // fingerprint is taken from those: two genuinely different charts are drawn
  // apart, and two people who share a chart share its reading, as they should.
  const bodies = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Lilith']
    .map((b) => (natal.planets?.[b]?.longitude ?? 0).toFixed(1)).join(',');
  const angles = ['Ascendant', 'Descendant', 'Midheaven', 'IC']
    .map((a) => (natal.angles?.[a]?.longitude ?? 0).toFixed(1)).join(',');
  const s = [bodies, angles, when.toISODate()].join('|');
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

// This chart's variant of a set: the same advice, shown in the moment and said in
// the words that belong to this member rather than to whoever happened to read
// first. The offset keeps several picks inside one brief from landing together.
function pick<T>(list: T[] | undefined, seed: number, offset = 0): T | undefined {
  if (!list || !list.length) return undefined;
  return list[(seed + offset) % list.length];
}

// A body's real longitude at a moment: the node from its own mean formula, every
// other body from its orbital elements.
function lonAt(body: string, JD: number): number {
  return body === 'NorthNode' ? northNode(JD) : planetLongitude(body, JD);
}

// How far a body still has to travel, in degrees, to sit exactly on an aspect to
// a natal point: positive while the contact is still coming, negative once it has
// passed. Everything about the hour a contact peaks is read from this.
//
// An aspect sits in two places on the circle. A trine is the point 120° ahead of
// the natal point and equally the point 240° ahead of it — the same trine seen
// from either side — and the contact that is live is whichever of the two the body
// reaches next. Measuring only the first of them read the Moon, on many days, as
// more than a hundred degrees away from a contact it was making inside the hour:
// the movement was then thrown out as far too distant to time, and a day with
// twenty-four contacts on the chart came back with an empty timetable, so the
// brief had no hours to name. Both places are measured now and the nearer one is
// the truth, which is the one the body is actually walking into.
function signedOffset(lon: number, targetLon: number, angle: number): number {
  const ahead = rev(lon - targetLon);
  const here = ((ahead - angle + 540) % 360) - 180;
  const other = ((ahead - (360 - angle) + 540) % 360) - 180;
  return Math.abs(here) <= Math.abs(other) ? here : other;
}

// Geocoding: place name → lat, lon, IANA timezone (Open-Meteo, free, no key)
export async function geocode(place: string) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Geocoding failed for "${place}"`);
  const data = await res.json();
  if (!data?.results || data.results.length === 0) throw new Error(`Could not find place: "${place}"`);
  const r = data.results[0];
  return { lat: r.latitude, lon: r.longitude, timezone: r.timezone || null };
}

// The natal chart — the fixed map every transit is read against.
export async function computeNatal(person: {
  name?: string; date: string; time?: string; place?: string;
  lat?: number; lon?: number; timezone?: string;
}) {
  if (!person?.date || (!person?.place && (person?.lat == null || person?.lon == null))) {
    throw new Error('Date and place of birth are required');
  }
  if (!isBirthDateInRange(person.date)) {
    throw new Error(`Date of birth must be between ${MIN_BIRTH_YEAR} and ${MAX_BIRTH_YEAR}: ${person.date}`);
  }

  const geo = person.lat != null && person.lon != null
    ? { lat: person.lat, lon: person.lon, timezone: person.timezone || null }
    : await geocode(person.place as string);

  const timeStr = person.time || '12:00';
  const birthUTC = geo.timezone
    ? DateTime.fromISO(`${person.date}T${timeStr}`, { zone: geo.timezone }).toUTC()
    : DateTime.fromISO(`${person.date}T${timeStr}`, { zone: 'utc' });
  if (!birthUTC.isValid) throw new Error(`Invalid date or time of birth: ${person.date} ${timeStr}`);

  const JD = julianDay(birthUTC);
  const lstDeg = rev(gmst(JD) + geo.lon);
  const ascLon = ascendant(lstDeg, geo.lat);
  const mcLon = midheaven(lstDeg);
  const planets = computePlanets(JD);

  const angles = {
    Ascendant: { longitude: ascLon, sign: signOf(ascLon), degree: Math.round((ascLon % 30) * 100) / 100 },
    Descendant: { longitude: rev(ascLon + 180), sign: signOf(rev(ascLon + 180)), degree: Math.round((rev(ascLon + 180) % 30) * 100) / 100 },
    Midheaven: { longitude: mcLon, sign: signOf(mcLon), degree: Math.round((mcLon % 30) * 100) / 100 },
    IC: { longitude: rev(mcLon + 180), sign: signOf(rev(mcLon + 180)), degree: Math.round((rev(mcLon + 180) % 30) * 100) / 100 },
  };

  return {
    name: person.name || '',
    latitude: Math.round(geo.lat * 10000) / 10000,
    longitude: Math.round(geo.lon * 10000) / 10000,
    timezone: geo.timezone,
    timeProvided: !!person.time,
    planets,
    angles,
    houses: placidusHouses(lstDeg, geo.lat, ascLon),
    sunSign: planets.Sun.sign,
    moonSign: planets.Moon.sign,
    risingSign: signOf(ascLon),
  };
}

// Today's sky, compared against that map: where each body stands now, whether it
// is doubling back, which natal point it touches, and how strong that contact is.
export function computeDailyTransits(natal: any, when: DateTime) {
  const JD = julianDay(when);
  const sky: any[] = [];
  const contacts: any[] = [];

  // Whether the chart was cast from a real birth time. Without one, the rising
  // sign and the houses come from a noon cast, so nothing is read from them and
  // nothing that depends on them reaches the writer.
  const timeKnown = !!natal.timeProvided;

  // The per-chart seed every wording and every moment below is drawn from: two
  // charts touched the same way are handed the same substance, never the same
  // sentence.
  const seed = chartSeed(natal, when);

  // Where a point of THEIR OWN chart sits: the room of life it lives in for this
  // member, and the sign it was cast in. This is the half of the reading the
  // engine has to start from — a transit on its own means nothing, and what it
  // means is what it does to that point, in the room that point occupies in this
  // chart. Two members on the same morning are touched by the same sky and live it
  // in different rooms, because their charts put the same natal Moon in different
  // houses; until the notes said so, the writer had no way to tell the two apart.
  const natalRoom = (target: string) => {
    const p = natal.planets?.[target] || natal.angles?.[target];
    if (!p || typeof p.longitude !== 'number') return null;
    return {
      sign: signOf(p.longitude),
      house: timeKnown && natal.houses ? houseOf(p.longitude, natal.houses) : null,
    };
  };

  for (const body of TRANSIT_BODIES) {
    // The node has no orbit of its own to walk: it is the point where the Moon's
    // path crosses the ecliptic, read from its standard mean formula.
    const pos = body === 'NorthNode'
      ? (() => {
          const lon = northNode(JD);
          return { longitude: Math.round(lon * 100) / 100, sign: signOf(lon), degree: Math.round((lon % 30) * 100) / 100 };
        })()
      : positionOf(body, JD);
    const retrograde = CAN_RETROGRADE.has(body)
      ? signedMotion(planetLongitude(body, JD + 5), planetLongitude(body, JD - 5)) < 0
      : false;
    const house = houseOf(pos.longitude, natal.houses);
    sky.push({ body, sign: pos.sign, degree: pos.degree, house, retrograde, longitude: pos.longitude });

    for (const target of TARGETS) {
      if (!timeKnown && ANGLE_TARGETS.has(target)) continue;
      const natalPos = natal.planets[target] || natal.angles[target];
      if (!natalPos) continue;
      const diff = angularDiff(pos.longitude, natalPos.longitude);
      for (const aspect of ASPECTS) {
        // The stronger the natal point, the wider the orb it is allowed to hold.
        const orbLimit = aspect.orb + (TARGET_WEIGHT[target] > 1.2 ? 0.5 : 0);
        const orb = Math.abs(diff - aspect.angle);
        if (orb > orbLimit) continue;

        const tightness = 1 - orb / orbLimit;
        const weight = BODY_WEIGHT[body] * ASPECT_WEIGHT[aspect.name] * (TARGET_WEIGHT[target] || 0.8) * (0.7 + 0.6 * tightness);

        contacts.push({ body, target, aspect: aspect.name, orb: Math.round(orb * 100) / 100, house, retrograde, weight, tightness, angle: aspect.angle, targetLon: natalPos.longitude });
        break;
      }
    }
  }

  contacts.sort((a, b) => b.weight - a.weight);

  // THE DAY'S OWN ROOMS — the half of a transit reading that a list of aspects
  // cannot give. A contact is one kind of fact about the day; the room of the
  // member's own chart that each body is passing through now is the other, and it
  // is the more personal of the two, because the houses come from their own birth
  // time: the same Moon stands in the fourth room of one chart and the tenth of
  // another on the very same morning. Until this layer existed, the notes said
  // what the sky was doing and never where in that member's life it was arriving,
  // so a day with few tight contacts had almost nothing chart-specific to say —
  // which is how two charts thirty years apart were handed the same quiet weather,
  // and how the closing paragraph of both became the same sentence about a steady
  // heart. Every passage below is a real room of their life with a real scene
  // inside it, so the brief has concrete material on every day, contact or not.
  const passages = sky
    .filter((s) => !SLOW_BODIES.has(s.body) && timeKnown && HOUSE_FIELD[s.house])
    .map((s) => ({
      body: s.body,
      house: s.house,
      room: HOUSE_FIELD[s.house] as string,
      scene: HOUSE_SCENES[s.house] || '',
      retrograde: !!s.retrograde,
    }));

  // The Moon's own room today. It is the day's feeling and it turns over every
  // couple of days, so it is the one statement in the reading that is true of this
  // member and nobody else on the same morning.
  const moonPassage = passages.find((p) => p.body === 'Moon') || null;

  // Each ranked contact becomes a plain practical note: what it feels like, what
  // to do, what to watch, where it plays out — and the moment in a life it
  // actually looks like. That last part is what keeps the brief from sounding
  // written for anybody: the abstract praxis line is the same for every member on
  // the day, while the moment is picked from their own contact, and two charts
  // touched differently by the same sky are handed different scenes.
  // The day's own notes. The two slow bodies are held back for the standing note
  // further down: a contact that lasts weeks is not what today is doing to them,
  // and letting it in here would have the brief report the season as the weather.
  // When in the member's own day a movement is exact. A fast contact has one
  // moment — the Moon crosses a natal point inside a few hours — and naming that
  // hour is the difference between a brief that is tracking the day and one that
  // talks about "today" as a single undifferentiated block. It is read from the
  // body's real motion rather than assumed: how far the aspect still has to
  // travel, divided by how fast the body is closing it. A body doubling back
  // reaches it later, and the arithmetic follows that too, because the rate is
  // measured from the sky rather than from a table of average speeds.
  const timing = (c: any): { minutes: number; time: string; label: string } | null => {
    if (SLOW_BODIES.has(c.body) || c.targetLon == null || c.angle == null) return null;
    // The hour is found by walking onto the peak rather than by extrapolating once
    // from the minute the member happens to be reading. The Moon crosses thirteen
    // degrees of the chart a day and its speed shifts by a good part of a degree
    // within that day, so a rate measured now and carried twelve hours forward puts
    // the hour minutes out — and the hours are the one thing in the brief a member
    // can check against their own day in a second. Each pass re-measures the body's
    // real speed where the peak is currently believed to be; three of them land the
    // hour on the minute, which is what the audit that walks the sky minute by
    // minute then finds it at.
    const offsetAt = (jd: number) => signedOffset(lonAt(c.body, jd), c.targetLon, c.angle);
    let at = JD;
    for (let pass = 0; pass < 3; pass++) {
      const here = offsetAt(at);
      const next = offsetAt(at + 1 / 24);
      let rate = next - here;
      if (rate > 180) rate -= 360;
      if (rate < -180) rate += 360;
      // A body sitting still beside its own aspect — one at a station — does not
      // reach it today, so there is no hour to name and nothing is claimed: an
      // unnamed hour is worth more than an invented one.
      if (Math.abs(rate) < 1e-5) return null;
      const step = -here / rate;
      if (!isFinite(step) || Math.abs(step) > 48) return null;
      at += step / 24;
    }
    const hours = (at - JD) * 24;
    if (!isFinite(hours) || Math.abs(hours) > 24) return null;
    const minutes = Math.round(hours * 60);
    const clock = when.plus({ minutes });
    // The timetable hangs on the member's own calendar day and not on the minute
    // they happen to open the app: a movement is today's when it peaks inside
    // their own day, so the brief reads the same at nine in the morning and at
    // nine at night, and the day's hours never slide as the day goes on.
    if (!clock.hasSame(when, 'day')) return null;
    const hhmm = clock.toFormat('HH:mm');
    // An hour in the middle of their night is a real hour of the day and never an
    // hour to act in. This label is what the writer is handed, in the note for the
    // contact and in the day's timetable both, so a night peak is handed over with
    // no clock time in it at all: one reading told the member to take the momentum
    // into their plans "by 03:06", and the hour had come from here. What the day is
    // carrying is still said; when to do something about it is not.
    const hour = parseInt(hhmm.slice(0, 2), 10);
    const night = hour < 6 || hour >= 23;
    return {
      // The clock time is kept, because the audit measures against it.
      minutes,
      time: hhmm,
      label: night
        ? 'exact in the middle of their night, before they are up'
        : Math.abs(hours) < 0.35 ? 'right about now' : hours > 0 ? `about ${hhmm}` : `already past, exact around ${hhmm}`,
    };
  };

  // The day's movements kept as rows, so its hours can be handed over in the order
  // they arrive: what today is doing to them, and when.
  const arcRows: { minutes: number; time: string; label: string; tone: string; subject: string }[] = [];

  const signals = contacts.filter((c) => !SLOW_BODIES.has(c.body)).slice(0, 6).map((c, i) => {
    // The Moon and Fast are read through their point-by-point tables: the same
    // body means something different on the Sun than on Saturn, and the same
    // point means something different met by a square than by a trine. Everything
    // else uses the body's own praxis.
    const moon = c.body === 'Moon' ? MOON_TO_NATAL[c.target] : null;
    const fast = c.body === 'Fast' ? FAST_TO_NATAL[c.target] : null;
    const praxis: { field: string; do: string; watch: string; hard: string; soft: string } =
      moon || fast || BODY_PRAXIS[c.body];
    const hard = HARD.has(c.aspect);
    const soft = c.aspect === 'trine' || c.aspect === 'sextile';
    // The moment, in PARTS rather than in a sentence. It used to be one finished
    // sentence out of a pool of nine for this body, and the writer lifted it whole:
    // the same nine lines therefore reached every member whose day touched that
    // body, and the same form arrived on the same kitchen table in readings written
    // for different people. The parts are drawn per contact out of the tens of
    // thousands of combinations in momentParts, so two members reading on one
    // morning are handed different people, objects and rooms to write about even
    // when the sky is doing the same thing to both of them.
    const parts = momentParts(seed, Math.round(c.orb * 100) + i * 13);
    // Where this contact lands in their own chart: the room the natal point
    // occupies for them. Without it the note described a transit in the abstract,
    // and the writer had nothing chart-specific to put in the example.
    const room = natalRoom(c.target);
    // The hour this one lands, and the row it adds to the day's timeline.
    const moment = timing(c);
    if (moment) {
      // A movement that is exact in the middle of their night is a real hour of
      // the day and never an hour to act in. Handed over unmarked it arrives in
      // the brief as advice to do something at three in the morning, which is
      // what one reading did — so it is marked, and the writer is told to say what
      // the day is carrying and never to place an action there.
      const clockHour = parseInt(moment.time.slice(0, 2), 10);
      const night = clockHour < 6 || clockHour >= 23;
      arcRows.push({
        minutes: moment.minutes,
        // The clock time is kept for the audit that measures it, but it is not
        // what the brief is handed for a night peak: the label below is, and a
        // label with no hour in it is a movement the writer cannot turn into
        // advice to act at three in the morning.
        time: moment.time,
        label: night ? 'exact in the middle of their night, before they are up' : moment.label,
        // Kept so a reading that ignores the day's hours can be traced back to
        // the movement they came from, and so the audit below can check them.
        body: c.body,
        target: c.target,
        aspect: c.aspect,
        // The natal point it meets and the exact angle it meets it at, so the
        // audit can find the true peak from the sky rather than trust this.
        targetLon: c.targetLon,
        angle: c.angle,
        // Whether this peak falls in their night: the prompt uses it to decide
        // whether the day has any hour at all worth placing advice in.
        night,
        tone: hard ? 'friction' : soft ? 'an opening' : 'intensity',
        subject: [
          TARGET_FIELD[c.target],
          timeKnown && HOUSE_FIELD[c.house] ? `in ${HOUSE_FIELD[c.house]}` : '',
          night ? 'this one is exact in the middle of their night, while they are asleep: say what the day is carrying, and never tell them to do anything at that hour' : '',
        ].filter(Boolean).join(' '),
      });
    }
    return [
      `${praxis.field} — ${ASPECT_TONE[c.aspect]}.`,
      `Private shorthand for the writer — the advice this note carries, never to appear on the page in these words, and to be said in your own sentence with an object from the parts below in it: ${moon ? moon.byAspect[c.aspect as MoonAspect] : praxis.do}. ${pick(CAUTION_FRAMES, seed + Math.round(c.orb * 100), i)} ${praxis.watch}${hard ? ` ${praxis.hard}` : soft ? ` ${praxis.soft}` : ''}.`,
      // The advice itself, put together from this contact's own facts: the shape
      // the day arrives in, the room of THEIR chart the point sits in, and the
      // element of the sign it was cast in. This is what makes the advice this
      // member's rather than the body's — the sentence the note used to carry was
      // shared by everyone whose day touched that body, and the two readings met
      // there.
      adviceFor({ aspect: c.aspect, house: room?.house, sign: room?.sign, seed: seed + Math.round(c.orb * 100) + i * 31 }),
      TARGET_FIELD[c.target] ? `What it lands on: ${TARGET_FIELD[c.target]}.` : '',
      room ? `What that point is doing in THEIR own chart, which is what makes this note theirs rather than anybody's: the natal ${c.target} was cast in ${room.sign}, and it lives in ${room.house ? HOUSE_FIELD[room.house] : 'a room only a birth time would name'}, so today's ${praxis.field} reaches them there. That room is theirs alone and the example belongs inside it.` : '',
      room && room.house && HOUSE_SCENES[room.house] ? `The room of their own life it lands in — this room is theirs, name it in your own words and never use this line: ${HOUSE_SCENES[room.house]}.` : '',
      partsLine(parts),
      timeKnown ? `Where it plays out: ${HOUSE_FIELD[c.house]}.` : '',
      timeKnown && HOUSE_SCENES[c.house] ? `The room it happens in, named in your own words, never this line: ${HOUSE_SCENES[c.house]}.` : '',
      c.orb <= 0.75 ? 'This one is exact — it is the loudest thing in the day.' : '',
      moment ? `When it peaks, on their own clock: ${moment.label} — place this advice in that hour and say the hour on the page.` : '',
    ].filter(Boolean).join(' ');
  });

  // A body doubling back is only this member's business when it is walking over
  // their own chart. Read from the sky alone, the same sentence would arrive in
  // every brief on the same day whatever the birth date behind it — the one piece
  // of shared weather dressed up as something read for them. So the note is taken
  // from the contacts: a body is doubling back *for them* only where it actually
  // touches a point of their chart, and where it touches nothing they are told
  // nothing about it.
  const retrogrades = [...new Set(
    contacts.filter((c) => c.retrograde && RETROGRADE_NOTE[c.body]).map((c) => RETROGRADE_NOTE[c.body]),
  )];

  const hardCount = contacts.filter((c) => HARD.has(c.aspect)).length;
  const softCount = contacts.filter((c) => c.aspect === 'trine' || c.aspect === 'sextile').length;
  // Only Mars or the Moon in a hard contact of the chart earns the practical
  // safety reminder: those are the two that carry speed and heat. Nothing else
  // is allowed to make the day sound dangerous.
  const haste = contacts.some((c) => (c.body === 'Mars' || c.body === 'Moon') && HARD.has(c.aspect) && c.weight > 0.9);

  // The three-bucket model: push, consolidate, experiment.
  const leaning = softCount > hardCount + 1
    ? 'push — the day carries a tailwind, so ask, start, send, celebrate'
    : hardCount > softCount + 1
      ? 'consolidate — the day is for cleaning up, keeping promises and fixing what is already in front of you, not for launching'
      : 'experiment — small bets and small steps, nothing irreversible';

  // The love life is read from the Moon, Venus and Mars alone, and only where one
  // of them touches a point that carries the heart (the natal Venus, Mars, Moon
  // or Descendant) or passes through the houses of pleasure, partnership and
  // intimacy. The day's single sentence about love is grounded in this note.
  const LOVE_POINTS = new Set(['Venus', 'Mars', 'Moon', 'Descendant']);
  const loveHit = contacts.find(
    (c) => ['Moon', 'Venus', 'Mars'].includes(c.body)
      && (LOVE_POINTS.has(c.target) || [5, 7, 8].includes(c.house)),
  );
  const love = (() => {
    if (!loveHit) {
      // A quiet heart is not a day with no reading — it is a day whose reading
      // comes from where the feeling actually is in this member's chart instead of
      // from an aspect. The Moon crosses one room of their own chart every couple
      // of days, and that room is the day's emotional weather: the houses come
      // from their birth time, so it is a different room for a chart thirty years
      // apart, which is precisely what the old note could not do. It said only that
      // nothing was pressing on the love life, carried no room the day was actually
      // passing through, and the closing paragraph of every quiet reading — two
      // charts thirty years apart among them — came out as the same sentence about
      // a steady heart.
      const quietPoint = natalRoom('Venus') ? 'Venus' : natalRoom('Moon') ? 'Moon' : 'Descendant';
      const quietRoom = natalRoom(quietPoint);
      const quietWhere = quietRoom ? (quietRoom.house ? ', in ' + HOUSE_FIELD[quietRoom.house] : '') : '';
      const quietScene = quietRoom && quietRoom.house && HOUSE_SCENES[quietRoom.house] ? ' That room: ' + HOUSE_SCENES[quietRoom.house] + '.' : '';
      return {
        tone: 'quiet',
        note: [
          moonPassage
            ? `The heart's reading today is the ROOM the day's feeling is passing through in THEIR OWN chart, and that room is where the paragraph is written: the room of ${moonPassage.room}${moonPassage.scene ? ' — ' + moonPassage.scene : ''}. This member's chart puts the day's feeling in that room and nobody else's does, so the example belongs there and nowhere general.`
            : '',
          heartLine(heartParts(seed + 900)),
          `Quietly true today, private shorthand and never to be said on the page in these words: ${pick(LOVE_QUIET_NOTES, seed + 7)}`,
          quietRoom ? `And where their affection lives in their own chart: the natal ${quietPoint} was cast in ${quietRoom.sign}${quietWhere}.${quietScene} The moment may come from either room; the one the day is passing through comes first.` : '',
          `Never state the condition of their heart anywhere in this paragraph — not how steady it is, not how clear, not how calm or unbothered, and not what it does or does not ask of them. That sentence fits every member on every day, which is exactly why it names nothing about this one. Show the heart by what happens in the room, and stop.`,
        ].filter(Boolean).join(' '),
      };
    }
    const hard = HARD.has(loveHit.aspect);
    const soft = loveHit.aspect === 'trine' || loveHit.aspect === 'sextile';
    const praxis = LOVE_PRAXIS[loveHit.body];
    // The heart's own moment, drawn per chart: two members reading on the same
    // morning with the same love contact are still shown different scenes.
    // The hour the heart is actually moving, read from the same sky.
    const loveMoment = timing(loveHit);
    const heartDraw = heartParts(seed, Math.round(loveHit.orb * 100));
    // The room the heart actually occupies for this member, so the closing
    // paragraph is written inside their own life rather than in "the love life".
    const heartPoint = LOVE_POINTS.has(loveHit.target) ? loveHit.target : 'Venus';
    const heartNatal = natalRoom(heartPoint);
    const heartWhere = heartNatal ? (heartNatal.house ? ', in ' + HOUSE_FIELD[heartNatal.house] : '') : '';
    const heartScene = heartNatal && heartNatal.house && HOUSE_SCENES[heartNatal.house] ? ' That room: ' + HOUSE_SCENES[heartNatal.house] + '.' : '';
    const heartRoom = heartNatal
      ? `Where the heart sits in their own chart: the natal ${heartPoint} was cast in ${heartNatal.sign}${heartWhere}.${heartScene} Write the paragraph's moment in that room, and never open it by saying how their heart feels.`
      : '';
    return {
      tone: hard ? 'tense' : soft ? 'warm' : 'close',
      note: [
        // The moment leads here too, for the same reason: a note that opens by
        // describing what the love life is doing is a note the paragraph opens by
        // restating, and two readings for two charts then start their last
        // paragraph the same way whatever the day is actually doing.
        heartLine(heartDraw),
        `Private background, never said on the page: ${praxis.field}.`,
        `${hard ? praxis.hard : soft ? praxis.soft : praxis.do}. Say that inside the moment above rather than as a statement about the heart.`,
        heartRoom,
        `What to watch: ${praxis.watch}.`,
        `Private shorthand for the heart's advice — never on the page in these words: ${pick(LOVE_MOVES[hard ? 'hard' : soft ? 'soft' : 'close'], seed + Math.round(loveHit.orb * 100), 2) || ''}`,
        timeKnown ? `Where it plays out: ${HOUSE_FIELD[loveHit.house]}.` : '',
        loveHit.retrograde ? `${RETROGRADE_NOTE[loveHit.body]}.` : '',
        loveMoment ? `The hour the heart moves today, on their own clock: ${loveMoment.label}.` : '',
      ].filter(Boolean).join(' '),
    };
  })();

  // Belief in themselves. A hard contact to the Sun, Moon, Ascendant, Mars or
  // Saturn lands on the member's own footing — their worth, their steadiness,
  // their nerve, their authority, or the way they walk into the day — so the
  // brief is told to steady them and say plainly that they can believe in
  // themselves. The angles need a real birth time, so a chart without one can
  // never trigger this from the Ascendant.
  const beliefHits = contacts.filter((c) => !SLOW_BODIES.has(c.body) && SELF_BELIEF_POINTS.has(c.target) && HARD.has(c.aspect));
  const selfBelief = {
    active: beliefHits.length > 0,
    points: [...new Set(beliefHits.map((c) => c.target))],
    note: beliefHits.length
      ? `${beliefHits.slice(0, 2).map((c) => `Something is landing hard on ${SELF_BELIEF_FIELD[c.target]} (${c.aspect}, within ${c.orb}°).`).join(' ')} A day like this is when a person quietly holds back from the step they had already decided on, ${pick(SELF_BELIEF_MOVES, seed + Math.round(beliefHits[0].orb * 100), 1)}.`
      : '',
  };

  // Words and devices. A hard contact to Uranus, the Nodes or the Midheaven is
  // the day putting the member's communication and their tools to the test: the
  // message that lands wrong, the call that drops, the file that will not open.
  // The brief then hands them one concrete way through it, in a moment they would
  // recognise. The Midheaven is an angle, so a chart without a birth time can
  // never trigger this from it.
  const commsHits = contacts.filter((c) => !SLOW_BODIES.has(c.body) && COMMS_POINTS.has(c.target) && HARD.has(c.aspect));
  const comms = {
    active: commsHits.length > 0,
    points: [...new Set(commsHits.map((c) => c.target))],
    note: commsHits.length
      ? `${commsHits.slice(0, 2).map((c) => `Something is landing hard on ${COMMS_TECH_PRAXIS[c.target].field} (${c.aspect}, within ${c.orb}°).`).join(' ')} Today's snags arrive in words and in devices, and this is how to get through them: ${[...new Set(commsHits.slice(0, 2).map((c) => pick(COMMS_TECH_PRAXIS[c.target].moves, seed + Math.round(c.orb * 100))))].join('. Or: ')}. The brief has to hand them one of those moves, said as an everyday moment they will recognise.`
      : '',
  };

  // Reading the situation clearly. A hard contact to natal Neptune is fog: the
  // account of things that is warmer than the facts, the detail never confirmed,
  // the decision taken on a hope. The brief does not warn them that anyone is
  // lying to them — it gently has them look at the situation and the dynamics in
  // front of them, and check the one thing nobody has said out loud.
  const fogHits = contacts.filter((c) => !SLOW_BODIES.has(c.body) && c.target === 'Neptune' && HARD.has(c.aspect));
  const clarity = {
    active: fogHits.length > 0,
    points: [...new Set(fogHits.map((c) => c.body))],
    note: fogHits.length
      ? `${fogHits.slice(0, 2).map((c) => `Something is landing hard on their grip on the facts today, and what the fog looks like when it comes from ${c.body.toLowerCase()}: ${NEPTUNE_FOG[c.body]} (${c.aspect}, within ${c.orb}°).`).join(' ')} This is how to read it clearly: ${pick(NEPTUNE_CLEAR_MOVES, seed + Math.round(fogHits[0].orb * 100), 3)}. The brief has to invite them into that, gently, as a friend steadying them rather than as a warning that anyone is being less than straight with them.`
      : '',
  };

  // The day's good news. An easy contact to the natal Sun, Jupiter or Neptune —
  // the conjunction, the sextile, the trine — is the day handing the member an
  // opening worth acting on, so the brief names it as the day's good news and
  // gives them the move that takes it before the day is out.
  //
  // Its wording follows the body that carries it, and where that body is the
  // Moon it follows the point the Moon lands on and the shape it meets it with:
  // the Moon on the natal Sun is not worded like the Moon on Jupiter, and the
  // trine is not worded like the square. Only an opening the notes call an idea
  // that moves the whole board is ever called that. Never dressed as a promise
  // of how it turns out: what the day opens, and what to reach for.
  const brightHits = contacts.filter((c) => !SLOW_BODIES.has(c.body) && BRIGHT_POINTS.has(c.target) && BENEFIC_ASPECTS.has(c.aspect));
  const brightLead = brightHits[0];
  // The hour the day's opening actually peaks, so the brief puts the move there
  // rather than leaving it somewhere inside "today".
  const brightMoment = brightLead ? timing(brightLead) : null;
  const bright = {
    active: brightHits.length > 0,
    points: [...new Set(brightHits.map((c) => c.target))],
    // Which body is carrying the day's opening, so the wording can be checked
    // against the reading it came from.
    carrier: brightLead ? brightLead.body : '',
    note: brightHits.length
      ? [
          // One opening, one carrier, one set of words. The strongest contact
          // leads; anything else in the air is secondary and stays that way, so
          // the good news cannot be worded as two things at once or inflated past
          // what is actually there.
          `${brightLead.body} is carrying today's one opening: an easy contact to the natal ${brightLead.target} (${brightLead.aspect}, within ${brightLead.orb}°), and what it opens is ${brightLead.body === 'Moon' && MOON_TO_NATAL[brightLead.target] ? MOON_TO_NATAL[brightLead.target].field : pick(BRIGHT_IDEA[brightLead.target].fields, seed + Math.round(brightLead.orb * 100))}.`,
          // This used to say "the wording follows it exactly" and hand the arrival
          // over as a sentence — which is what it then became, word for word, in
          // two readings written for two charts ten years apart, because the same
          // arrival line is the right reading for everyone whose day carries that
          // body. It is handed over as the character of the opening now, never as
          // a sentence to put on the page.
          `The character the opening arrives with — describe this in your own words, do not put this sentence on the page: ${pick(OPENING_VOICE[brightLead.body]?.arrivals || OPENING_VOICE.Sun.arrivals, seed + Math.round(brightLead.orb * 100))}.`,
          // The Moon's own wording: the natal point decides what the opening is
          // about, and the aspect decides how it is said.
          brightLead.body === 'Moon' && MOON_TO_NATAL[brightLead.target]
            // Deliberately not handed over as a sentence to use. It used to say
            // "these are the words" and quote the Moon's own line for this point
            // and aspect — and since the same line is the right reading for every
            // member whose Moon touches that same point, the writer lifted it
            // whole and three readings for one morning came out with the same
            // scene in them. What the note gives now is what the opening is about,
            // in parts that are drawn per chart and per day; the sentence is the
            // writer's own, and the read-back below holds it to that.
            ? `Because the Moon is carrying it, the day's opening is about ${MOON_TO_NATAL[brightLead.target].field}: ${ASPECT_TONE[brightLead.aspect]}. It arrives as a mood rather than a plan — felt rather than decided, real, and passing. The move that takes it: ${pick(BRIGHT_IDEA[brightLead.target].moves, seed + Math.round(brightLead.orb * 100), 1)}. Write the opening in your own words as today's one opportunity, and say what the day is opening rather than what it guarantees.`
            : '',
          brightLead.body === 'Fast' ? `Because speed is carrying it: ${FAST_VOICE.arrives}. ${FAST_VOICE.move}.` : '',
          partsLine(momentParts(seed + 700, Math.round(brightLead.orb * 100))),
          brightMoment ? `The hour the day's opening peaks, on their own clock: ${brightMoment.label} — put the first move in that hour and name the hour on the page.` : '',
          `The move that takes it: ${pick(BRIGHT_IDEA[brightLead.target].moves, seed + Math.round(brightLead.orb * 100), 1)}. Say that move in your own words, with a different object in it — the note's own sentence is private shorthand and must not appear on the page.`,
          brightHits.length > 1
            ? `Also live today, and secondary to it: ${brightHits.slice(1, 3).map((c) => `${c.body} on the natal ${c.target}`).join(', ')}. Mention one of those only if it fits inside the same opening sentence — never as a second piece of good news, and never as a bigger one.`
            : '',
        ].filter(Boolean).join(' ')
      : '',
  };

  // The sixth house — the body, the daily routine and the upkeep. A hard contact
  // to its cusp is the day's note about the body, and it is the one note the
  // brief turns into real upkeep (the vitamins, the water, the meal, the earlier
  // night) rather than advice about work. The houses only exist when a real birth
  // time set them, so nothing is read from the sixth house without one, and the
  // tightest one and a half contacts are the only ones that reach the brief: the
  // note has to be true of the day it is written on, not merely nearby.
  const sixthCusp = timeKnown ? natal.houses?.[6] : null;
  const bodyHits: { body: string; aspect: string; orb: number }[] = [];
  if (typeof sixthCusp === 'number') {
    for (const s of sky) {
      if (SLOW_BODIES.has(s.body)) continue;
      const diff = angularDiff(s.longitude, sixthCusp);
      for (const aspect of ASPECTS) {
        if (!CUSP_HARD.has(aspect.name)) continue;
        const orb = Math.abs(diff - aspect.angle);
        if (orb <= CUSP_ORB) {
          bodyHits.push({ body: s.body, aspect: aspect.name, orb: Math.round(orb * 100) / 100 });
          break;
        }
      }
    }
    bodyHits.sort((a, b) => a.orb - b.orb);
    bodyHits.length = Math.min(bodyHits.length, 2);
  }

  const bodyCare = {
    active: bodyHits.length > 0,
    notes: bodyHits.map((h) => {
      const care = SIXTH_HOUSE_CARE[h.body];
      return `The body and its upkeep — ${ASPECT_TONE[h.aspect]}. Do: ${care.do}. Also worth doing today: ${pick(SIXTH_HOUSE_UPKEEPS, seed + Math.round(h.orb * 100), h.body.length)}. Watch: ${care.watch}.`;
    }),
  };

  // ── THE MONEY NOTE — the day's work and income, read from real aspects only ──
  //
  // Two targets, and no others: the natal Venus (where a person's price, their
  // earning and what they are worth to the people who pay them are held) and, when
  // a real birth time set the houses, the cusp of the natal second house — the
  // room their income actually arrives in.
  //
  // Both are measured as true angular separations between the transiting body's
  // own longitude and the longitude of that point, with the same five aspects and
  // the same orbs as every other contact in this file. A body merely standing in
  // the second house is NOT a contact and earns no money note: with no aspect
  // there is no separation to measure, and the note is not written at all.
  //
  // All eight tracked bodies are scanned. Saturn and the node are kept and marked:
  // a contact from either to one of these two targets stands for weeks rather than
  // hours, so it is handed over as the season the member is in rather than as
  // today's news, and it carries no hour.
  //
  // Venus is read from the chart itself, so it works for every member. The second
  // house exists only when a birth time set it, so a chart without one is read
  // from Venus alone and makes no claim about the cusp — the same rule the sixth
  // house and the angles already follow.
  const secondCusp = timeKnown ? natal.houses?.[2] : null;
  const moneyTargets: { key: string; label: string; lon: number | null; cappedOrb: boolean }[] = [
    {
      key: 'Venus',
      label: 'the natal Venus of their own chart — where their price, their earning and what they are worth to the people who pay them are held',
      lon: typeof natal.planets?.Venus?.longitude === 'number' ? natal.planets.Venus.longitude : null,
      cappedOrb: false,
    },
    {
      key: 'SecondCusp',
      label: `the cusp of the second house of their own chart — the room their income actually arrives in (${HOUSE_FIELD[2]}), set by their own birth time`,
      lon: typeof secondCusp === 'number' ? secondCusp : null,
      cappedOrb: true,
    },
  ];

  const moneyHits: any[] = [];
  for (const s of sky) {
    for (const t of moneyTargets) {
      if (t.lon == null) continue;
      const diff = angularDiff(s.longitude, t.lon);
      for (const aspect of ASPECTS) {
        // A cusp is a point on the ecliptic rather than a body with mass, so it
        // holds the tighter of its own orb and the aspect's.
        const orbLimit = t.cappedOrb ? Math.min(aspect.orb, CUSP_ORB) : aspect.orb;
        const orb = Math.abs(diff - aspect.angle);
        if (orb > orbLimit) continue;
        moneyHits.push({
          body: s.body,
          target: t.key,
          targetLabel: t.label,
          aspect: aspect.name,
          // The exact angle and the target's longitude are kept, so the hour below
          // and the live audit are both read from the same real measurement.
          angle: aspect.angle,
          targetLon: t.lon,
          orb: Math.round(orb * 100) / 100,
          house: s.house,
          retrograde: !!s.retrograde,
          slow: SLOW_BODIES.has(s.body),
        });
        break;
      }
    }
  }
  // The tightest contact leads. At most two reach the writer, so a day that is
  // busy on both targets cannot turn the money note into a list.
  moneyHits.sort((a, b) => a.orb - b.orb);
  moneyHits.length = Math.min(moneyHits.length, 2);

  const moneyLead = moneyHits[0] || null;
  const moneyMoment = moneyLead && !moneyLead.slow ? timing(moneyLead) : null;
  const money = {
    active: moneyHits.length > 0,
    // Every measured contact, kept for the log and for the live audit: the exact
    // body, target, aspect and orb the money sentence was read from.
    contacts: moneyHits.map((h) => ({ body: h.body, target: h.target, aspect: h.aspect, orb: h.orb })),
    points: moneyHits.map((h) => `${h.body} ${h.aspect} natal ${h.target}`),
    note: moneyLead
      ? [
          `Work and income today — ${ASPECT_TONE[moneyLead.aspect]}`,
          `What today is asking about their earning, private shorthand and never to be said on the page in these words: ${MONEY_PRAXIS[moneyLead.body].do}`,
          `${pick(CAUTION_FRAMES, seed + Math.round(moneyLead.orb * 100), 6)} ${MONEY_PRAXIS[moneyLead.body].watch}`,
          HARD.has(moneyLead.aspect)
            ? `${MONEY_PRAXIS[moneyLead.body].hard}.`
            : moneyLead.aspect === 'trine' || moneyLead.aspect === 'sextile'
              ? `${MONEY_PRAXIS[moneyLead.body].soft}.`
              : '',
          `What it is measured against: ${moneyLead.targetLabel}. This is a real aspect standing on that point today — say the work-and-income side of it plainly, and never the measurement itself. Ordinary earning only: the invoice, the rate, the quote, the follow-up, the hours worked. Nothing about investment, credit, borrowing or any other financial decision, and no promise of what will be earned.`,
          `The everyday shape the money moment takes, named in your own words and never this line: ${pick(MONEY_SCENES, seed + Math.round(moneyLead.orb * 100), 2)}`,
          moneyLead.slow
            ? `This one is the season they are in rather than today's weather: it has been true for weeks and will be for weeks more, so say it as the standing theme of this stretch of their working life and never as something happening today — and never with an hour.`
            : moneyMoment
              ? `When it peaks, on their own clock: ${moneyMoment.label} — put the money sentence in that hour and name the hour on the page.`
              : '',
          moneyLead.retrograde && RETROGRADE_NOTE[moneyLead.body] ? `${RETROGRADE_NOTE[moneyLead.body]}.` : '',
          `If the same movement is already in the notes above, say the work-and-income side of it inside that sentence rather than giving it one of its own.`,
          moneyHits.length > 1
            ? `Also live today, secondary to that one: ${moneyHits[1].body} on ${moneyHits[1].target === 'Venus' ? 'the natal Venus' : 'the second-house cusp'} (${moneyHits[1].aspect}). Mention it only if it fits inside the same sentence, never as a second piece of news.`
            : '',
        ].filter(Boolean).join(' ')
      : '',
  };

  // ── THE TWO OPTIMISTIC CLOSINGS ───────────────────────────────────────────
  //
  // The brief closes on the heart, and — only when the sky genuinely carries it —
  // on a second, shorter message about the work and the money ahead. Both are read
  // from real aspects and from nothing else: an EASY aspect (a conjunction, a
  // sextile or a trine) standing on the point that holds the thing. A hard aspect
  // never produces one. A square or an opposition on that same point is the day
  // pressing there, which is the day's caution rather than its promise, and a happy
  // closing invented out of one would be the reading lying to the member about
  // their own sky — the one thing this brief may never do.
  //
  // Love is measured on the points that carry closeness — the natal Venus, Moon,
  // Mars and Descendant — and only from the three bodies that carry it: the Moon,
  // Venus and Mars. Money and career are measured on what they are worth to the
  // people who pay them and on the rooms where more is offered: the natal Venus and
  // Jupiter, the cusp of the second house (income, possessions, self-worth) and the
  // cusp of the tenth (career, reputation and how they are seen at work). The two
  // cusps exist only where a real birth time set them, so a chart without one is
  // read from Venus and Jupiter alone and makes no claim about a room it does not
  // have.
  //
  // A slow body on either point (Saturn, the node) is the season rather than the
  // day: it is handed over as the runway ahead and never as something happening
  // today, and it carries no hour — the same rule the money note and the season
  // note already follow.
  const pointLon = (key: string): number | null => {
    const p = natal.planets?.[key] || natal.angles?.[key];
    return typeof p?.longitude === 'number' ? p.longitude : null;
  };

  const easyOn = (
    targets: { key: string; label: string; lon: number | null; cappedOrb?: boolean }[],
    bodies: string[],
  ): any[] => {
    const hits: any[] = [];
    for (const s of sky) {
      if (bodies.length && !bodies.includes(s.body)) continue;
      for (const t of targets) {
        if (t.lon == null) continue;
        const diff = angularDiff(s.longitude, t.lon);
        for (const aspect of ASPECTS) {
          if (!BENEFIC_ASPECTS.has(aspect.name)) continue;
          const orbLimit = t.cappedOrb ? Math.min(aspect.orb, CUSP_ORB) : aspect.orb;
          const orb = Math.abs(diff - aspect.angle);
          if (orb > orbLimit) continue;
          hits.push({
            body: s.body,
            target: t.key,
            targetLabel: t.label,
            aspect: aspect.name,
            // The exact angle and the target's longitude are kept, so the hour the
            // note hands over and the live audit are both read from the same real
            // measurement.
            angle: aspect.angle,
            targetLon: t.lon,
            orb: Math.round(orb * 100) / 100,
            house: s.house,
            retrograde: !!s.retrograde,
            slow: SLOW_BODIES.has(s.body),
          });
          break;
        }
      }
    }
    hits.sort((a, b) => a.orb - b.orb);
    return hits;
  };

  const loveHits = easyOn(
    [
      { key: 'Venus', label: 'the natal Venus of their own chart — where their warmth, their affection and what they and somebody else are worth to each other are held', lon: pointLon('Venus') },
      { key: 'Moon', label: 'the natal Moon — what they actually need in order to let somebody stand close', lon: pointLon('Moon') },
      { key: 'Mars', label: 'the natal Mars — the wanting and the pursuit in them', lon: pointLon('Mars') },
      { key: 'Descendant', label: 'the Descendant of their own chart — the other person in a partnership, and the way they meet someone who matters', lon: pointLon('Descendant') },
    ],
    ['Moon', 'Venus', 'Mars'],
  );

  const careerHits = easyOn(
    [
      { key: 'Venus', label: 'the natal Venus — where their price and what they are worth to the people who pay them are held', lon: pointLon('Venus') },
      { key: 'Jupiter', label: 'the natal Jupiter — the room of their own chart where more is offered than has been asked for', lon: pointLon('Jupiter') },
      { key: 'SecondCusp', label: `the cusp of the second house — the room their income actually arrives in (${HOUSE_FIELD[2]}), set by their own birth time`, lon: timeKnown && typeof natal.houses?.[2] === 'number' ? natal.houses[2] : null, cappedOrb: true },
      { key: 'TenthCusp', label: `the cusp of the tenth house — the room of career, reputation and public standing (${HOUSE_FIELD[10]}), set by their own birth time`, lon: timeKnown && typeof natal.houses?.[10] === 'number' ? natal.houses[10] : null, cappedOrb: true },
    ],
    [],
  );

  const loveLead = loveHits[0] || null;
  const loveMoment = loveLead && !loveLead.slow ? timing(loveLead) : null;
  const loveOutlook = {
    active: !!loveLead,
    // Every measured contact, kept for the log and for the live audit: the exact
    // body, target, aspect and orb the closing was read from.
    contacts: loveHits.slice(0, 2).map((h) => ({ body: h.body, target: h.target, aspect: h.aspect, orb: h.orb })),
    points: loveHits.slice(0, 2).map((h) => `${h.body} ${h.aspect} natal ${h.target}`),
    note: loveLead
      ? [
          `Today's own good news about love, and what the closing paragraph is asked to carry: ${LOVE_PRAXIS[loveLead.body].field}.`,
          `Private shorthand, never on the page in these words: ${LOVE_PRAXIS[loveLead.body].soft}`,
          `What it is measured against: ${loveLead.targetLabel}. A real easy aspect stands on that point today, so the warmth is genuinely available and is not to be invented or inflated.`,
          `The everyday shape it takes, named in your own words and never this line: ${pick(LOVE_QUIET_SCENES, seed + Math.round(loveLead.orb * 100) + 41, 1) || ''}`,
          loveLead.slow
            ? `This one is the season they are in rather than today's weather: it has been true for weeks and will be for weeks more, so the closing reads it as the runway the heart is on and never as something happening today — and never with an hour.`
            : loveMoment
              ? `When it peaks, on their own clock: ${loveMoment.label} — put the closing moment in that hour and name the hour on the page.`
              : '',
          loveLead.retrograde && RETROGRADE_NOTE[loveLead.body] ? `${RETROGRADE_NOTE[loveLead.body]}.` : '',
          `Said forward, as what is open today: never a promise that somebody will come, call, write, return or stay, never a claim about what another person feels, and never a sentence about how their heart is doing. Name the concrete moment — the person, the room, the hour — rather than announcing that the warmth is available or that they are capable of it.`,
        ].filter(Boolean).join(' ')
      : '',
  };

  const careerLead = careerHits[0] || null;
  const careerMoment = careerLead && !careerLead.slow ? timing(careerLead) : null;
  const careerOutlook = {
    active: !!careerLead,
    contacts: careerHits.slice(0, 2).map((h) => ({ body: h.body, target: h.target, aspect: h.aspect, orb: h.orb })),
    points: careerHits.slice(0, 2).map((h) => `${h.body} ${h.aspect} natal ${h.target}`),
    note: careerLead
      ? [
          `The work and the money ahead — the brief's second closing message, and its own good news: ${MONEY_PRAXIS[careerLead.body].field}.`,
          `Private shorthand, never on the page in these words: ${MONEY_PRAXIS[careerLead.body].soft}`,
          `What it is measured against: ${careerLead.targetLabel}. A real easy aspect stands on that point today, so what is opening ahead is genuinely there and is not to be invented or inflated.`,
          `The everyday shape it takes, named in your own words and never this line: ${pick(MONEY_SCENES, seed + Math.round(careerLead.orb * 100) + 23, 1) || ''}`,
          careerLead.slow
            ? `This one is the season they are in rather than today's weather: it has been true for weeks and will be for weeks more, so the message reads it as the runway their working life is on and never as something happening today — and never with an hour.`
            : careerMoment
              ? `When it peaks, on their own clock: ${careerMoment.label} — the second closing message belongs in that hour, and the hour is named on the page.`
              : '',
          careerLead.retrograde && RETROGRADE_NOTE[careerLead.body] ? `${RETROGRADE_NOTE[careerLead.body]}.` : '',
          `Ordinary work and ordinary earning only: no sum, no figure, no raise, no windfall, no promise of what will be earned, and nothing a person would have to act on as a financial decision — no investment, credit, borrowing or lending.`,
        ].filter(Boolean).join(' ')
      : '',
  };

  // The season they are in. Saturn, the node and Jupiter cross a chart slowly: a
  // contact from any of them stands for weeks, so it is not the day's weather and is
  // never reported as such. It is carried separately, as the longer arc the day
  // falls inside — because a member living through one should be able to recognise
  // it on the page, and because duty, direction and the door that is standing open
  // are exactly what the day-sized notes above would otherwise leave out.
  const standingHits = contacts.filter((c) => SLOW_BODIES.has(c.body)).slice(0, 2);
  const standing = {
    active: standingHits.length > 0,
    points: [...new Set(standingHits.map((c) => `${c.body} on the natal ${c.target}`))],
    note: standingHits.length
      ? standingHits
          .map((c) => {
            const praxis = BODY_PRAXIS[c.body];
            const room = natalRoom(c.target);
            const hard = HARD.has(c.aspect);
            const soft = c.aspect === 'trine' || c.aspect === 'sextile';
            const parts = momentParts(seed + 400, Math.round(c.orb * 100));
            return [
              `${praxis.field} — ${ASPECT_TONE[c.aspect]}. This is not today's weather but the season they are in (${c.body} on the natal ${c.target}, within ${c.orb}°): it has been true for weeks and will be for weeks more.`,
              `Private shorthand for the advice — never on the page in these words: ${praxis.do}.`,
              `${pick(CAUTION_FRAMES, seed + Math.round(c.orb * 100), 4)} ${praxis.watch}.`,
              hard ? `Because this contact is tense: ${praxis.hard}.` : soft ? `Because this contact is easy: ${praxis.soft}.` : '',
              TARGET_FIELD[c.target] ? `What it lands on: ${TARGET_FIELD[c.target]}.` : '',
              room ? `In their own chart the natal ${c.target} sits in ${room.sign}, ${room.house ? HOUSE_FIELD[room.house] : 'in a room only a birth time would name'} — that is the room this season is being lived in.` : '',
              partsLine(parts),
              timeKnown ? `Where it plays out: ${HOUSE_FIELD[c.house]}.` : '',
              c.retrograde && RETROGRADE_NOTE[c.body] ? `${RETROGRADE_NOTE[c.body]}.` : '',
            ].filter(Boolean).join(' ');
          })
          .join(' ')
      : '',
  };

  // This chart's own opening move, closing move and set of stock phrases to
  // avoid. Two charts touched the same way by the same sky are handed the same
  // substance — that part is honest and stays — but they are handed different
  // shapes and a different three lines to keep out, so the two mornings cannot
  // come out in the same words.
  const voice = {
    opening: pick(OPENING_MOVES, seed, 3) || OPENING_MOVES[0],
    closing: pick(CLOSING_MOVES, seed, 5) || CLOSING_MOVES[0],
    avoid: pick(STOCK_PHRASES, seed, 7) || [],
  };

  // THE MOON TODAY — the one body in the sky that is different every morning.
  //
  // The Moon moves about thirteen degrees a day and meets a different point of a
  // chart every few hours, so its contacts are the only part of the sky that
  // turns over between one reading and the next. Folded in among every other
  // body's notes, though, the Moon arrived as one more line of advice: the note
  // said what to do about it, and nothing said what the Moon was actually doing
  // there, in which room of the member's own life it was doing it, or what the
  // point it touched carries in their chart. That is the half a member can feel
  // and cannot name, so it is handed over here whole, tightest first: the room
  // the Moon is crossing, the room each natal point lives in, the shape of the
  // contact, whether it is still building, and the hour it is exact.
  const moonRow = sky.find((s) => s.body === 'Moon') || null;
  const natalMoonRoom = natalRoom('Moon');

  // THE LUNAR RETURN — the one morning a month the Moon comes back to the exact
  // degree it held when the member was born. It is the strongest thing the Moon
  // does to a chart all month, and it is invisible unless it is looked for: the
  // contact itself can be out of orb when the member wakes (the return can land at
  // eleven at night), so it is not read off the contact list at all. It is read
  // from the sky's own path across the member's day: the Moon runs forward without
  // ever turning back, so if the distance to that degree changes sign between their
  // midnight and the next one, the exact degree is met inside the day they are
  // living. Without a birth time the natal Moon is a noon cast and can be most of a
  // sign out, so the day itself would be a guess and nothing is claimed.
  const lunarReturn = (() => {
    const natalMoon = natal.planets?.Moon;
    if (!timeKnown || !natalMoon || typeof natalMoon.longitude !== 'number') return null;
    const dayStart = when.startOf('day');
    const offStart = signedOffset(lonAt('Moon', julianDay(dayStart)), natalMoon.longitude, 0);
    const offEnd = signedOffset(lonAt('Moon', julianDay(dayStart.plus({ days: 1 }))), natalMoon.longitude, 0);
    const met = (offStart <= 0 && offEnd >= 0) || (offStart >= 0 && offEnd <= 0);
    if (!met) return null;
    // The hour it comes exact, walked onto the same way every other peak in the
    // brief is, so the member can check it against their own clock.
    const moment = timing({ body: 'Moon', targetLon: natalMoon.longitude, angle: 0 });
    const room = natalRoom('Moon');
    return {
      at: moment ? moment.label : '',
      time: moment ? moment.time : '',
      minutes: moment ? moment.minutes : null,
      sign: signOf(natalMoon.longitude),
      degree: Math.round((natalMoon.longitude % 30) * 100) / 100,
      house: room ? room.house : null,
      room: room && room.house ? (HOUSE_FIELD as any)[room.house] || '' : '',
    };
  })();

  const moonAspects = contacts
    .filter((c) => c.body === 'Moon')
    // By orb, so "tightest first" is literally true: the contact the writer is
    // told to explain is the one closest to exact, not merely the heaviest.
    .sort((a, b) => a.orb - b.orb)
    .slice(0, 4)
    .map((c) => {
      const room = natalRoom(c.target);
      const praxis: any = (MOON_TO_NATAL as any)[c.target];
      const moment = timing(c);
      // Whether the Moon is still walking towards the point or has just gone
      // past it. A contact that is building and one that has just broken are
      // different days, and the brief reads differently for each.
      const nowOff = Math.abs(signedOffset(lonAt('Moon', JD), c.targetLon, c.angle));
      const laterOff = Math.abs(signedOffset(lonAt('Moon', JD + 1 / 24), c.targetLon, c.angle));
      return {
        target: c.target,
        field: (TARGET_FIELD as any)[c.target] || '',
        aspect: c.aspect,
        tone: (ASPECT_TONE as any)[c.aspect] || '',
        orb: c.orb,
        applying: laterOff < nowOff,
        exact: moment ? moment.label : '',
        natalSign: room ? room.sign : '',
        natalHouse: room && room.house ? room.house : null,
        natalRoom: room && room.house ? (HOUSE_FIELD as any)[room.house] || '' : '',
        mood: praxis ? praxis.field : '',
        asks: praxis ? praxis.byAspect[c.aspect as MoonAspect] || '' : '',
        trap: praxis ? (HARD.has(c.aspect) ? praxis.hard : praxis.soft) || '' : '',
      };
    });

  // THE MOON TO EACH PERSONAL PLANET — one line per planet, every morning.
  //
  // The Moon meets the whole chart inside a month, so on any one morning it is in
  // orb of one or two personal planets and wide of the rest. Handing the writer
  // only the contacts that happen to be in orb is what left the brief describing
  // the room the Moon was crossing instead of the planets it was touching: on a
  // morning with one contact, there was one planet to talk about and no way to
  // say anything about the other four. So every personal planet is handed over
  // here, with the contact nearest to it in time — building, exact, or just past,
  // with the hour — or, when the Moon is nowhere near it today, the plain fact of
  // that. The writer is then able to go round all five and say what the Moon is
  // doing to each of them, which is the reading an astrologer actually gives.
  const PERSONAL_POINTS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars'];
  const PERSONAL_ORB = 8;

  // How long until the Moon is exactly on one of the five aspects to a given
  // point, in hours: negative once it has gone past, and null when it is further
  // off than a day and a half either way. Walked onto the same way every other
  // peak in the brief is, so the hour can be checked against the member's clock.
  const hoursToExact = (targetLon: number, angle: number): number | null => {
    const offAt = (jd: number) => signedOffset(lonAt('Moon', jd), targetLon, angle);
    let at = JD;
    for (let pass = 0; pass < 3; pass++) {
      const here = offAt(at);
      const next = offAt(at + 1 / 24);
      let rate = next - here;
      if (rate > 180) rate -= 360;
      if (rate < -180) rate += 360;
      if (Math.abs(rate) < 1e-5) return null;
      const step = -here / rate;
      if (!isFinite(step) || Math.abs(step) > 60) return null;
      at += step / 24;
    }
    const hours = (at - JD) * 24;
    return isFinite(hours) && Math.abs(hours) <= 36 ? hours : null;
  };

  const moonToPersonals = !moonRow
    ? []
    : PERSONAL_POINTS.map((target) => {
        const natalPos = natal.planets?.[target];
        if (!natalPos || typeof natalPos.longitude !== 'number') return null;
        const praxis: any = (MOON_TO_NATAL as any)[target];
        const room = natalRoom(target);
        // The shape the Moon is meeting this planet in: the aspect it is closest
        // to, and how far it still is from exact.
        let near: { aspect: string; angle: number; orb: number } | null = null;
        for (const a of ASPECTS) {
          const orb = Math.abs(signedOffset(moonRow.longitude, natalPos.longitude, a.angle));
          if (!near || orb < near.orb) near = { aspect: a.name, angle: a.angle, orb };
        }
        if (!near) return null;
        const off = signedOffset(moonRow.longitude, natalPos.longitude, near.angle);
        const offLater = signedOffset(lonAt('Moon', JD + 1 / 24), natalPos.longitude, near.angle);
        const hours = hoursToExact(natalPos.longitude, near.angle);
        return {
          planet: target,
          aspect: near.aspect,
          orb: Math.round(near.orb * 10) / 10,
          // In orb is what makes it today's: the Moon crosses about thirteen
          // degrees a day, so eight degrees either side is roughly a day of its
          // approach and a day of its going.
          inOrb: near.orb <= PERSONAL_ORB,
          applying: Math.abs(offLater) < Math.abs(off),
          hours: hours == null ? null : Math.round(hours * 10) / 10,
          // The hour it is exact, and which side of midnight it falls on. A
          // contact the Moon has just left was exact YESTERDAY evening, and a
          // bare clock time reads as tonight: the member checks the hour against
          // their own day in a second, so the day is said as well as the time.
          at: hours == null
            ? ''
            : (() => {
                const moment = when.plus({ minutes: Math.round(hours * 60) });
                const day = moment.toISODate() === when.toISODate()
                  ? 'today'
                  : moment < when
                    ? 'yesterday'
                    : 'tomorrow';
                return `at ${moment.toFormat('HH:mm')} ${day}`;
              })(),
          natalSign: room ? room.sign : '',
          natalRoom: room && room.house ? (HOUSE_FIELD as any)[room.house] || '' : '',
          field: praxis ? praxis.field : '',
          asks: praxis ? praxis.byAspect[near.aspect as MoonAspect] || '' : '',
          hard: praxis && HARD.has(near.aspect) ? praxis.hard : '',
          soft: praxis && (near.aspect === 'trine' || near.aspect === 'sextile') ? praxis.soft : '',
        };
      })
        .filter(Boolean);

  const moonToday = moonRow
    ? {
        sign: moonRow.sign,
        degree: moonRow.degree,
        // Where the Moon is crossing in THEIR chart. Without a birth time the
        // houses come from a noon cast, so the room is not claimed at all.
        house: timeKnown ? moonRow.house : null,
        room: timeKnown ? (HOUSE_FIELD as any)[moonRow.house] || '' : '',
        scene: timeKnown ? (HOUSE_SCENES as any)[moonRow.house] || '' : '',
        natalSign: natalMoonRoom ? natalMoonRoom.sign : '',
        natalRoom:
          natalMoonRoom && natalMoonRoom.house
            ? (HOUSE_FIELD as any)[natalMoonRoom.house] || ''
            : '',
        // Null on every ordinary morning, and the whole day on the one morning a
        // month it is not: the writer is told to build the brief around it.
        lunarReturn,
        aspects: moonAspects,
        personals: moonToPersonals,
      }
    : null;

  return {
    date: when.toISODate(),
    sky,
    contacts: contacts.map((c) => ({ body: c.body, target: c.target, aspect: c.aspect, orb: c.orb, house: c.house })),
    signals,
    // The day's movements in the order they arrive, on the member's own clock.
    arc: arcRows.sort((a, b) => a.minutes - b.minutes).slice(0, 6),
    retrogrades,
    haste,
    leaning,
    love,
    bodyCare,
    selfBelief,
    comms,
    clarity,
    bright,
    standing,
    // The day's work and income, read from real aspects to the natal Venus and to
    // the cusp of the natal second house. Inactive when nothing is measured.
    money,
    // The day's own opening for love and its own opening for the work and the money
    // ahead, each read from an easy aspect alone. Inactive unless the sky really
    // carries it, and the brief then says nothing of the kind at all.
    loveOutlook,
    careerOutlook,
    timeKnown,
    // The rooms of this member's own chart the day is moving through now: the
    // floor under the examples, and the part of the reading that belongs to this
    // chart alone.
    passages,
    // The transiting Moon's own day: the room of their chart it is crossing and
    // every point of that chart it meets while it is there. Handed over whole
    // because it is the only part of the sky that is new every morning.
    moonToday,
    voice,
    hardCount,
    softCount,
    moonHouse: sky.find((s) => s.body === 'Moon')?.house || 1,
    moonSign: sky.find((s) => s.body === 'Moon')?.sign || '',
  };
}