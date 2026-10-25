// TEMPORARY audit function. Its only job is to prove (or disprove) that the sky
// the daily brief is read from is real:
//
//  - every body the brief uses is compared against JPL Horizons. Horizons is
//    asked for the apparent place of the body, which is the same quantity the
//    tropical zodiac is measured in: geocentric, and referred to the equator and
//    equinox of the day it is read on.
//  - the angles and the houses are checked against their own definitions: the
//    ascendant must sit exactly on the horizon and be rising, the midheaven
//    exactly on the meridian, and every Placidus cusp must satisfy the semi-arc
//    proportion that defines it.
//  - the calendar and clock work — Julian day, sidereal time, time zones — is
//    checked against published values and known offsets.
//
// Two differences are reported for each body: `rawDiff` (our longitude as it
// stands) and `dateDiff` (our longitude carried onto the equinox of the day,
// which is what the zodiac uses).
//
// Payload: { bodies: string[], epochs: string[] } — call it once per group.

import { DateTime } from 'npm:luxon@3.5.0';
import {
  julianDay, gmst, ascendant, midheaven, planetLongitude, placidusHouses, houseOf,
  rev, angularDiff, signedMotion
} from '../../shared/astronomy.ts';

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

const HORIZONS_ID: Record<string, string> = {
  Sun: '10', Moon: '301', Mercury: '199', Venus: '299', Mars: '499',
  Jupiter: '599', Saturn: '699', Uranus: '799', Neptune: '899', Pluto: '999',
  Chiron: '2060', Fast: '27719',
};

// What the brief needs each body to be good for. The orbs it uses are 2°–3.5°,
// so a body inside its tolerance can neither create nor hide a contact.
const TOLERANCE: Record<string, number> = {
  Sun: 0.3, Moon: 0.4, Mercury: 0.15, Venus: 0.3, Mars: 0.6,
  Jupiter: 0.5, Saturn: 0.5, Uranus: 0.6, Neptune: 0.6, Pluto: 0.7, Chiron: 0.8, Fast: 0.5,
};

const ZODIAC = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const signOf = (lon: number) => ZODIAC[Math.floor(rev(lon) / 30) % 12];

// Mean obliquity of the ecliptic for a date (Meeus 22.2, arcseconds).
function obliquityOfDate(jd: number) {
  const T = (jd - 2451545.0) / 36525;
  return 23.439291111111 - (46.8150 * T + 0.00059 * T * T - 0.001813 * T * T * T) / 3600;
}

// General precession in longitude from J2000 to a date, in degrees (Meeus 21.5).
function precessionInLongitude(jd: number) {
  const T = (jd - 2451545.0) / 36525;
  return (5028.796195 * T + 1.1054348 * T * T + 0.00007964 * T * T * T) / 3600;
}

// The same frame change carried out the long way: the point is taken from the
// J2000 ecliptic onto the J2000 equator, carried to the equator of the day by
// the rigorous precession angles, and brought back to the ecliptic of the day.
// It is here to test the shortcut above against a method that shares no algebra
// with it — if the two agree, the shortcut is sound.
function eclipticOfDateLongWay(lonJ2000: number, jd: number) {
  const T = (jd - 2451545.0) / 36525;
  const eps0 = obliquityOfDate(2451545.0) * RAD;
  const epsT = obliquityOfDate(jd) * RAD;
  const l = lonJ2000 * RAD;
  // ecliptic (latitude 0) → equatorial, J2000
  const dec = Math.asin(Math.sin(l) * Math.sin(eps0));
  const ra = Math.atan2(Math.sin(l) * Math.cos(eps0), Math.cos(l));
  // IAU 1976 precession angles (Meeus 21.2), arcseconds
  const zeta = (2306.2181 * T + 0.30188 * T * T + 0.017998 * T * T * T) / 3600;
  const z = (2306.2181 * T + 1.09468 * T * T + 0.018203 * T * T * T) / 3600;
  const theta = (2004.3109 * T - 0.42665 * T * T - 0.041833 * T * T * T) / 3600;
  const A = Math.cos(dec) * Math.sin(ra + zeta * RAD);
  const B = Math.cos(theta * RAD) * Math.cos(dec) * Math.cos(ra + zeta * RAD) - Math.sin(theta * RAD) * Math.sin(dec);
  const C = Math.sin(theta * RAD) * Math.cos(dec) * Math.cos(ra + zeta * RAD) + Math.cos(theta * RAD) * Math.sin(dec);
  const raT = Math.atan2(A, B) + z * RAD;
  const decT = Math.asin(C);
  return rev(Math.atan2(Math.sin(raT) * Math.cos(epsT) + Math.tan(decT) * Math.sin(epsT), Math.cos(raT)) * DEG);
}

const sexagesimal = (s: string) => {
  const parts = s.trim().split(/\s+/).map(parseFloat);
  return parts.length === 3 ? parts[0] + parts[1] / 60 + parts[2] / 3600 : NaN;
};

// Apparent place of a body from Horizonos: geocentric, equinox of date, one row
// a day. Turned into an ecliptic longitude with the obliquity of that same day,
// so the answer is directly comparable with the zodiac the brief works in.
async function horizonsApparent(id: string, start: string, stop: string) {
  const url = 'https://ssd.jpl.nasa.gov/api/horizons.api' +
    `?format=text&COMMAND='${id}'&OBJ_DATA='NO'&MAKE_EPHEM='YES'&EPHEM_TYPE='OBSERVER'` +
    `&CENTER='500@399'&START_TIME='${start}'&STOP_TIME='${stop}'&STEP_SIZE='1 d'` +
    `&QUANTITIES='2'&CSV_FORMAT='YES'`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Horizons ${id} failed: ${res.status}`);
  const text = await res.text();
  const block = text.slice(text.indexOf('$$SOE') + 5, text.indexOf('$$EOE'));
  // One row a day starting at the day before the epoch, so row 1 is the epoch
  // itself at 00:00 UT — the same instant our own module is asked about.
  const rows = block.split('\n').map((l) => l.trim())
    .filter((l) => /^(19|20)\d\d-/.test(l))
    .map((line) => {
      const cells = line.split(',');
      return { ra: sexagesimal(cells[3]) * 15, dec: sexagesimal(cells[4]) };
    });
  return rows.map((r, i) => {
    const jd = julianDay(DateTime.fromISO(start, { zone: 'utc' }).plus({ days: i }));
    const eps = obliquityOfDate(jd) * RAD;
    const a = r.ra * RAD;
    const d = r.dec * RAD;
    const lon = rev(Math.atan2(Math.sin(d) * Math.sin(eps) + Math.cos(d) * Math.cos(eps) * Math.sin(a), Math.cos(d) * Math.cos(a)) * DEG);
    return { jd, lon };
  });
}

// The definition of the ascendant, written out independently: altitude zero and
// east of the meridian. If our solver's answer satisfies this, it is correct.
function altitudeAndHourAngle(lon: number, lst: number, lat: number) {
  const eps = 23.4397 * RAD;
  const l = lon * RAD;
  const sinDec = Math.sin(l) * Math.sin(eps);
  const dec = Math.asin(sinDec);
  const cosDec = Math.cos(dec);
  const ra = Math.atan2(Math.sin(l) * Math.cos(eps), Math.cos(l)) * DEG;
  let H = (lst - ra) % 360;
  if (H > 180) H -= 360;
  const alt = Math.asin(Math.sin(lat * RAD) * sinDec + Math.cos(lat * RAD) * cosDec * Math.cos(H * RAD)) * DEG;
  return { alt, H, dec: dec * DEG };
}

// The Placidus definition, written out independently: each cusp sits on its own
// semi-arc proportion. Cusp 11 and 12 are a third and two thirds of the way (in
// time) from the meridian to the ascendant, 2 and 3 the same fractions from the
// ascendant down to the lower meridian.
function cuspCheck(houses: Record<number, number>, lst: number, lat: number) {
  const rows: any[] = [];
  for (const h of [11, 12, 2, 3]) {
    const { H, dec } = altitudeAndHourAngle(houses[h], lst, lat);
    const val = -Math.tan(dec * RAD) * Math.tan(lat * RAD);
    if (val > 1 || val < -1) { rows.push({ cusp: h, error: 'circumpolar' }); continue; }
    const sa = Math.acos(val) * DEG;
    const expected = h === 11 ? -sa / 3
      : h === 12 ? -(2 * sa) / 3
        : h === 2 ? -((180 + 2 * sa) / 3)
          : -((180 + sa) / 3);
    rows.push({ cusp: h, error: Math.round((H - expected) * 10000) / 10000 });
  }
  const asc = altitudeAndHourAngle(houses[1], lst, lat);
  const mc = altitudeAndHourAngle(houses[10], lst, lat);
  return {
    cuspErrors: rows,
    ascendantAltitude: Math.round(asc.alt * 10000) / 10000,
    ascendantRising: asc.H < 0,
    midheavenHourAngle: Math.round(mc.H * 10000) / 10000,
    descendantMatches: Math.round(angularDiff(houses[7], rev(houses[1] + 180)) * 10000) / 10000,
    icMatches: Math.round(angularDiff(houses[4], rev(houses[10] + 180)) * 10000) / 10000,
    ascendant: signOf(houses[1]),
    midheaven: signOf(houses[10]),
  };
}

// The same instant asked for the other way: the geometric geocentric position in
// the J2000 ecliptic frame, with no light-time or aberration correction — the
// frame our own orbital elements are written in. Comparing our longitude with
// this isolates a fault in the element set from a fault in the frame, because
// the two answers differ by exactly the precession in longitude.
async function horizonsVector(id: string, iso: string) {
  const next = DateTime.fromISO(iso, { zone: 'utc' }).plus({ days: 1 }).toISODate();
  const url = 'https://ssd.jpl.nasa.gov/api/horizons.api' +
    `?format=text&COMMAND='${id}'&OBJ_DATA='NO'&MAKE_EPHEM='YES'&EPHEM_TYPE='VECTORS'` +
    `&CENTER='500@399'&VEC_CORR='NONE'&REF_PLANE='ECLIPTIC'&REF_SYSTEM='J2000'&OUT_UNITS='AU-D'` +
    `&START_TIME='${iso}'&STOP_TIME='${next}'&STEP_SIZE='1 d'&CSV_FORMAT='YES'`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Horizons vectors ${id} failed: ${res.status}`);
  const text = await res.text();
  const line = text.slice(text.indexOf('$$SOE') + 5, text.indexOf('$$EOE')).split('\n').map((l) => l.trim()).find((l) => /^\d{7}\./.test(l));
  if (!line) return null;
  const c = line.split(',');
  return rev(Math.atan2(parseFloat(c[3]), parseFloat(c[2])) * DEG);
}

async function compareBody(body: string, epochs: string[]) {
  const id = HORIZONS_ID[body];
  const rows: any[] = [];
  for (const iso of epochs) {
    const day = DateTime.fromISO(iso, { zone: 'utc' });
    const prev = day.minus({ days: 1 }).toISODate();
    const next = day.plus({ days: 1 }).toISODate();
    const h = await horizonsApparent(id, prev, next);
    if (h.length < 3) { rows.push({ date: iso, error: 'no data' }); continue; }
    const JD = julianDay(day);
    const ours = planetLongitude(body, JD);
    const theirAt = h[1].lon;
    const ourMotion = signedMotion(planetLongitude(body, JD + 5), planetLongitude(body, JD - 5));
    const theirMotion = rev(h[2].lon - h[0].lon + 180) - 180;
    const precession = precessionInLongitude(JD);
    const vector = await horizonsVector(id, iso);
    const raw = rev(ours - theirAt + 180) - 180;
    const dated = rev(ours + precession - theirAt + 180) - 180;
    rows.push({
      date: iso,
      julianDayDiff: Math.round((JD - h[1].jd) * 100000) / 100000,
      elementError: vector == null ? null : Math.round((rev(ours - vector + 180) - 180) * 1000) / 1000,
      frameError: vector == null ? null : Math.round((rev(vector - theirAt + 180) - 180) * 1000) / 1000,
      precession: Math.round(precession * 1000) / 1000,
      ours: Math.round(ours * 1000) / 1000,
      horizons: Math.round(theirAt * 1000) / 1000,
      rawDiff: Math.round(raw * 1000) / 1000,
      dateDiff: Math.round(dated * 1000) / 1000,
      sign: signOf(ours + precession),
      signHorizons: signOf(theirAt),
      retrograde: { ours: ourMotion < 0, horizons: theirMotion < 0, agree: (ourMotion < 0) === (theirMotion < 0) },
    });
  }
  const valid = rows.filter((r) => r.rawDiff != null);
  const worstRaw = valid.reduce((m, r) => Math.max(m, Math.abs(r.rawDiff)), 0);
  const worstDated = valid.reduce((m, r) => Math.max(m, Math.abs(r.dateDiff)), 0);
  const retroOk = valid.every((r) => r.retrograde.agree);
  return {
    body,
    tolerance: TOLERANCE[body],
    worstRaw: Math.round(worstRaw * 1000) / 1000,
    worstDated: Math.round(worstDated * 1000) / 1000,
    signsAgree: valid.every((r) => r.sign === r.signHorizons),
    retrogradeAgrees: retroOk,
    rows,
  };
}

export default async function (req: any) {
  const body = await req.json().catch(() => ({}));
  const bodies: string[] = body?.bodies || ['Sun'];
  const epochs: string[] = body?.epochs || ['2026-10-25'];
  const report: any = { bodies, epochs };

  // --- Calendar and clock, against published values -------------------------
  report.clock = {
    julianDay: [
      { what: '1957-10-04 19:26:24 UT (Meeus 7.a)', got: julianDay(DateTime.utc(1957, 10, 4, 19, 26, 24)), expected: 2436116.31 },
      { what: '2000-01-01 12:00 UT (J2000)', got: julianDay(DateTime.utc(2000, 1, 1, 12)), expected: 2451545.0 },
      { what: '1987-04-10 00:00 UT (Meeus 12.a)', got: julianDay(DateTime.utc(1987, 4, 10)), expected: 2446895.5 },
    ].map((c) => ({ ...c, diff: Math.round((c.got - c.expected) * 1000000) / 1000000 })),
    siderealTime: { what: '1987-04-10 00:00 UT (Meeus 12.a)', got: Math.round(gmst(2446895.5) * 1000000) / 1000000, expected: 197.693195 },
    timezones: [
      { what: '1985-06-15 08:30 Europe/Rome', iso: '1985-06-15T08:30', zone: 'Europe/Rome', expectedUTC: '1985-06-15T06:30' },
      { what: '1985-01-01 12:00 America/New_York', iso: '1985-01-01T12:00', zone: 'America/New_York', expectedUTC: '1985-01-01T17:00' },
      { what: '2026-10-25 12:00 Australia/Brisbane', iso: '2026-10-25T12:00', zone: 'Australia/Brisbane', expectedUTC: '2026-10-25T02:00' },
      { what: '1970-03-02 10:00 Europe/Rome', iso: '1970-03-02T10:00', zone: 'Europe/Rome', expectedUTC: '1970-03-02T09:00' },
      { what: '1995-07-01 12:00 Europe/Rome', iso: '1995-07-01T12:00', zone: 'Europe/Rome', expectedUTC: '1995-07-01T10:00' },
    ].map((c) => {
      const utc = DateTime.fromISO(c.iso, { zone: c.zone }).toUTC().toISO({ suppressMilliseconds: true })!.slice(0, 16);
      return { what: c.what, got: utc, expected: c.expectedUTC, ok: utc === c.expectedUTC };
    }),
  };

  // --- Angles and houses, against their own definitions ---------------------
  report.charts = [
    { what: 'Rome 1980-05-05 08:25', date: '1980-05-05', time: '08:25', lat: 41.9, lon: 12.5, zone: 'Europe/Rome' },
    { what: 'Brisbane 1990-11-20 03:10 (southern)', date: '1990-11-20', time: '03:10', lat: -27.47, lon: 153.03, zone: 'Australia/Brisbane' },
    { what: 'Reykjavik 1975-02-02 22:40 (high latitude)', date: '1975-02-02', time: '22:40', lat: 64.15, lon: -21.94, zone: 'Atlantic/Reykjavik' },
  ].map((c) => {
    const utc = DateTime.fromISO(`${c.date}T${c.time}`, { zone: c.zone }).toUTC();
    const JD = julianDay(utc);
    const lst = rev(gmst(JD) + c.lon);
    const asc = ascendant(lst, c.lat);
    const mc = midheaven(lst);
    const houses = placidusHouses(lst, c.lat, asc);
    let widest = 0;
    for (let h = 1; h <= 12; h++) widest = Math.max(widest, angularDiff(houses[h], houses[(h % 12) + 1]));
    return {
      ...c,
      lst: Math.round(lst * 1000) / 1000,
      ...cuspCheck(houses, lst, c.lat),
      widestHouse: Math.round(widest * 100) / 100,
      ascMatchesCusp1: Math.round(angularDiff(asc, houses[1]) * 10000) / 10000,
      mcMatchesCusp10: Math.round(angularDiff(mc, houses[10]) * 10000) / 10000,
    };
  });

  // A longitude exactly on a cusp belongs to that house, and one just inside it
  // belongs to the same house: the partition houseOf() builds must hold.
  const sampleJD = julianDay(DateTime.utc(1980, 5, 5, 6, 25));
  const sampleLst = rev(gmst(sampleJD) + 12.5);
  const sampleHouses = placidusHouses(sampleLst, 41.9, ascendant(sampleLst, 41.9));
  report.housePartition = Array.from({ length: 12 }, (_, i) => {
    const k = i + 1;
    const start = sampleHouses[k];
    return { house: k, atCusp: houseOf(start, sampleHouses), justInside: houseOf(rev(start + 0.01), sampleHouses), justBefore: houseOf(rev(start - 0.01), sampleHouses) };
  });

  // --- The frame change, against the equinox itself --------------------------
  // The Sun's longitude is 0° at the March equinox by definition, so the equinox
  // instants are a free, external test of both the Sun's position and the frame
  // it is expressed in.
  const equinoxes = [
    { what: 'March equinox 2000 (2000-03-20 07:35 UT)', iso: '2000-03-20T07:35:00Z' },
    { what: 'March equinox 2026 (2026-03-20 14:46 UT)', iso: '2026-03-20T14:46:00Z' },
    { what: 'March equinox 1985 (1985-03-20 21:14 UT)', iso: '1985-03-20T21:14:00Z' },
  ].map((c) => {
    const when = DateTime.fromISO(c.iso);
    const JD = julianDay(when);
    const sun = planetLongitude('Sun', JD);
    const p = precessionInLongitude(JD);
    return {
      what: c.what,
      sunAsItStands: Math.round((rev(sun + 180) - 180) * 1000) / 1000,
      sunCarriedToTheDay: Math.round((rev(sun + p + 180) - 180) * 1000) / 1000,
      precession: Math.round(p * 1000) / 1000,
      shortWayVsLongWay: Math.round((rev(sun + p - eclipticOfDateLongWay(sun, JD) + 180) - 180) * 10000) / 10000,
    };
  });
  report.equinox = equinoxes;

  // --- The sky itself, against JPL ------------------------------------------
  const results: any[] = [];
  for (let i = 0; i < bodies.length; i += 3) {
    const slice = bodies.slice(i, i + 3);
    results.push(...await Promise.all(slice.map((b) => compareBody(b, epochs))));
  }
  report.sky = results;

  console.log('verify-astronomy ' + JSON.stringify({
    clockOk: report.clock.timezones.every((z: any) => z.ok) && report.clock.siderealTime.got === report.clock.siderealTime.expected,
    equinox: equinoxes.map((e: any) => `${e.what}: sun raw ${e.sunAsItStands} carried ${e.sunCarriedToTheDay} (short-vs-long ${e.shortWayVsLongWay})`),
    sky: results.map((r) => `${r.body}: raw ${r.worstRaw} / dated ${r.worstDated} (tol ${r.tolerance})${r.retrogradeAgrees ? '' : ' RETRO-MISMATCH'}${r.signsAgree ? '' : ' SIGN-MISMATCH'}`),
    rows: results.flatMap((r) => r.rows.filter((x: any) => x.rawDiff != null).map((x: any) => `${r.body} ${x.date} raw ${x.rawDiff} elements ${x.elementError ?? '?'} frame ${x.frameError ?? '?'}`)),
  }));

  return Response.json(report);
}