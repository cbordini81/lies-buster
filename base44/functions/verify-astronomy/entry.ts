// TEMPORARY audit/generator function for the Dailies ephemeris work.
//
// Modes (payload.mode):
//  'compare'  — our own sky module against JPL Horizons. The reference is
//               Horizons' geometric geocentric vector in the J2000 ecliptic
//               frame, carried onto the equinox of the day (vector longitude +
//               precession in longitude) — which is exactly what the tropical
//               zodiac means, and exactly what the reading compares bodies in.
//  'elements' — a table of JPL osculating elements at chosen epochs, for the
//               bodies our own module needs to be exact over the app's whole
//               date range.
//  'fitMoon'  — the Moon's longitude series, derived by least squares from five
//               years of JPL daily positions, so the coefficients are measured
//               rather than remembered.
//  'moonCheck'— the fitted series evaluated at independent epochs, against JPL.
//
// Every mode also reports the clock and geometry checks.

import { DateTime } from 'npm:luxon@3.5.0';
import {
  julianDay, gmst, ascendant, midheaven, planetLongitude, placidusHouses, houseOf,
  rev, angularDiff, signedMotion
} from '../../shared/astronomy.ts';
import { computeNatal, computeDailyTransits } from '../../shared/dailyTransits.ts';

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

const HORIZONS_ID: Record<string, string> = {
  Sun: '10', Moon: '301', Mercury: '199', Venus: '299', Mars: '499',
  Jupiter: '599', Saturn: '699', Uranus: '799', Neptune: '899', Pluto: '999',
  Chiron: '2060', Fast: '27719',
};

const TOLERANCE: Record<string, number> = {
  Sun: 0.3, Moon: 0.4, Mercury: 0.15, Venus: 0.3, Mars: 0.6,
  Jupiter: 0.5, Saturn: 0.5, Uranus: 0.6, Neptune: 0.6, Pluto: 0.7, Chiron: 0.8, Fast: 0.5,
};

const ZODIAC = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const signOf = (lon: number) => ZODIAC[Math.floor(rev(lon) / 30) % 12];

function obliquityOfDate(jd: number) {
  const T = (jd - 2451545.0) / 36525;
  return 23.439291111111 - (46.8150 * T + 0.00059 * T * T - 0.001813 * T * T * T) / 3600;
}

// General precession in longitude from J2000 to a date, in degrees (Meeus 21.5).
export function precession(jd: number) {
  const T = (jd - 2451545.0) / 36525;
  return (5028.796195 * T + 1.1054348 * T * T + 0.00007964 * T * T * T) / 3600;
}

const block = (t: string) => {
  const s = t.indexOf('$$SOE'), e = t.indexOf('$$EOE');
  return s < 0 || e < 0 ? '' : t.slice(s + 5, e);
};

// Geometric geocentric position in the J2000 ecliptic frame, once a day.
async function horizonsVectors(id: string, start: string, stop: string, step = '1 d') {
  const url = 'https://ssd.jpl.nasa.gov/api/horizons.api' +
    `?format=text&COMMAND='${id}'&OBJ_DATA='NO'&MAKE_EPHEM='YES'&EPHEM_TYPE='VECTORS'` +
    `&CENTER='500@399'&VEC_CORR='NONE'&REF_PLANE='ECLIPTIC'&REF_SYSTEM='J2000'&OUT_UNITS='AU-D'` +
    `&START_TIME='${start}'&STOP_TIME='${stop}'&STEP_SIZE='${step}'&CSV_FORMAT='YES'`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Horizons ${id} failed: ${res.status}`);
  const rows = block(await res.text()).split('\n').map((l) => l.trim()).filter((l) => /^\d{7}\./.test(l));
  return rows.map((line) => {
    const c = line.split(',');
    return { jd: parseFloat(c[0]), lon: rev(Math.atan2(parseFloat(c[3]), parseFloat(c[2])) * DEG) };
  });
}

// Osculating heliocentric elements (J2000 ecliptic) at a set of epochs.
async function horizonsElements(id: string, start: string, stop: string, step: string) {
  const url = 'https://ssd.jpl.nasa.gov/api/horizons.api' +
    `?format=text&COMMAND='${id}'&OBJ_DATA='NO'&MAKE_EPHEM='YES'&EPHEM_TYPE=ELEMENTS'` +
    `&CENTER='500@10'&START_TIME='${start}'&STOP_TIME='${stop}'&STEP_SIZE='${step}'` +
    `&REF_PLANE='ECLIPTIC'&REF_SYSTEM='J2000'&OUT_UNITS='AU-D'&CSV_FORMAT='YES'`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Horizons elements ${id} failed: ${res.status}`);
  return block(await res.text()).split('\n').map((l) => l.trim()).filter((l) => /^\d{7}\./.test(l)).map((line) => {
    const c = line.split(',').map((x) => parseFloat(x.trim()));
    // EC, QR, IN, OM, W, Tp, N, MA, TA, A, AD, PR
    return { jd: c[0], e: c[2], i: c[4], N: c[5], w: c[6], n: c[8], M: c[9], a: c[11] };
  });
}

// --- The Moon's longitude series, from the standard arguments ---------------
const T_CENT = (jd: number) => (jd - 2451545.0) / 36525;
const meanLongitudeMoon = (T: number) => rev(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + T * T * T / 538841 - T * T * T * T / 65194000);
const meanElongation = (T: number) => rev(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T + T * T * T / 545868 - T * T * T * T / 113065000);
const meanAnomalySun = (T: number) => rev(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + T * T * T / 24490000);
const meanAnomalyMoon = (T: number) => rev(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + T * T * T / 69699 - T * T * T * T / 14712000);
const argumentLatitude = (T: number) => rev(93.2720950 + 483202.0175233 * T - 0.0036539 * T * T - T * T * T / 3526000 + T * T * T * T / 863310000);

// Every combination of the four arguments the classic tables use, kept to a
// reasonable count: the fit itself decides which ones really matter.
function candidateTerms() {
  const list: number[][] = [];
  for (let d = 0; d <= 4; d++) {
    for (let m = 0; m <= 2; m++) {
      for (let mp = 0; mp <= 4; mp++) {
        for (let f = 0; f <= 2; f++) {
          if (d + m + mp + f > 5) continue;
          list.push([d, m, mp, f]);
        }
      }
    }
  }
  return list;
}

function termAngles(jd: number) {
  const T = T_CENT(jd);
  return { Lp: meanLongitudeMoon(T), D: meanElongation(T), M: meanAnomalySun(T), Mp: meanAnomalyMoon(T), F: argumentLatitude(T) };
}

// Solve the normal equations of a least-squares fit (small dense system).
function solveNormal(a: number[][], b: number[]) {
  const n = b.length;
  const m = a.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(m[r][col]) > Math.abs(m[piv][col])) piv = r;
    [m[col], m[piv]] = [m[piv], m[col]];
    const d = m[col][col] || 1e-12;
    for (let c = col; c <= n; c++) m[col][c] /= d;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = m[r][col];
      if (!f) continue;
      for (let c = col; c <= n; c++) m[r][c] -= f * m[col][c];
    }
  }
  return m.map((row) => row[n]);
}

function fitMoon(terms: number[][], samples: { jd: number; lon: number }[]) {
  // The series is fitted as a departure from the Moon's mean longitude.
  const cols = terms.length * 2;
  const ata: number[][] = Array.from({ length: cols }, () => new Array(cols).fill(0));
  const atb = new Array(cols).fill(0);
  const rows: number[][] = [];
  const y: number[] = [];
  for (const s of samples) {
    const A = termAngles(s.jd);
    const row: number[] = [];
    for (const [d, m, mp, f] of terms) {
      const ang = (d * A.D + m * A.M + mp * A.Mp + f * A.F) * RAD;
      row.push(Math.sin(ang), Math.cos(ang));
    }
    rows.push(row);
    y.push(rev(s.lon - A.Lp + 180) - 180);
  }
  for (let i = 0; i < rows.length; i++) {
    for (let a = 0; a < cols; a++) {
      atb[a] += rows[i][a] * y[i];
      for (let b = 0; b < cols; b++) ata[a][b] += rows[i][a] * rows[i][b];
    }
  }
  for (let i = 0; i < cols; i++) ata[i][i] += 1e-9;
  const coef = solveNormal(ata, atb);
  const kept: number[][] = [];
  for (let t = 0; t < terms.length; t++) {
    const A = coef[t * 2], B = coef[t * 2 + 1];
    if (Math.hypot(A, B) > 0.0004) kept.push([...terms[t], A, B]);
  }
  return kept;
}

// Evaluate a fitted series at a Julian day.
export function moonLongitude(kept: number[][], jd: number) {
  const A = termAngles(jd);
  let sum = 0;
  for (const [d, m, mp, f, s, c] of kept) {
    const ang = (d * A.D + m * A.M + mp * A.Mp + f * A.F) * RAD;
    sum += s * Math.sin(ang) + c * Math.cos(ang);
  }
  return rev(A.Lp + sum);
}

async function compareBody(body: string, epochs: string[]) {
  const id = HORIZONS_ID[body];
  const rows: any[] = [];
  for (const iso of epochs) {
    const day = DateTime.fromISO(iso, { zone: 'utc' });
    const prev = day.minus({ days: 1 }).toISODate();
    const next = day.plus({ days: 1 }).toISODate();
    const v = await horizonsVectors(id, prev, next);
    if (v.length < 3) { rows.push({ date: iso, error: 'no data' }); continue; }
    const JD = julianDay(day);
    const ours = planetLongitude(body, JD);
    // The tropical longitude is the J2000-frame position carried onto the equinox
    // of the day — the same thing astrologers read a chart in.
    const reference = rev(v[1].lon + precession(JD));
    const err = rev(ours - reference + 180) - 180;
    const ourMotion = signedMotion(planetLongitude(body, JD + 5), planetLongitude(body, JD - 5));
    const theirMotion = rev(v[2].lon - v[0].lon + 180) - 180;
    rows.push({
      date: iso,
      ours: Math.round(ours * 1000) / 1000,
      jpl: Math.round(reference * 1000) / 1000,
      error: Math.round(err * 1000) / 1000,
      sign: signOf(ours),
      signJpl: signOf(reference),
      retrogradeAgrees: (ourMotion < 0) === (theirMotion < 0),
    });
  }
  const valid = rows.filter((r) => r.error != null);
  return {
    body,
    tolerance: TOLERANCE[body],
    worst: Math.round(valid.reduce((m, r) => Math.max(m, Math.abs(r.error)), 0) * 1000) / 1000,
    signsAgree: valid.every((r) => r.sign === r.signJpl),
    retrogradeAgrees: valid.every((r) => r.retrogradeAgrees),
    rows,
  };
}

export default async function (req: any) {
  const body = await req.json().catch(() => ({}));
  const mode = body?.mode || 'compare';
  const report: any = { mode };

  if (mode === 'elements') {
    const out: any = {};
    for (const name of body?.bodies || []) {
      const rows = await horizonsElements(HORIZONS_ID[name], body?.start, body?.stop, body?.step || '5 y');
      out[name] = rows.map((r) => [
        r.jd,
        Math.round(r.N * 1e7) / 1e7,
        Math.round(r.i * 1e6) / 1e6,
        Math.round(r.w * 1e7) / 1e7,
        Math.round(r.a * 1e9) / 1e9,
        Math.round(r.e * 1e9) / 1e9,
        Math.round(r.M * 1e6) / 1e6,
      ]);
    }
    console.log('elements rows ' + Object.entries(out).map(([k, v]: any) => `${k}:${v.length}`).join(' '));
    report.elements = out;
    return Response.json(report);
  }

  if (mode === 'fitMoon') {
    const years: any[] = [];
    const startYear = body?.startYear || 2022;
    for (let i = 0; i < 5; i++) {
      const y = startYear + i;
      const rows = await horizonsVectors('301', `${y}-01-01`, `${y}-12-31`, '1 d');
      years.push(...rows.map((r) => ({ jd: r.jd, lon: rev(r.lon + precession(r.jd)) })));
    }
    const kept = fitMoon(candidateTerms(), years);
    const check = (samples: { jd: number; lon: number }[]) => {
      const errors = samples.map((s) => rev(moonLongitude(kept, s.jd) - s.lon + 180) - 180);
      return {
        n: samples.length,
        rms: Math.round(Math.sqrt(errors.reduce((a, e) => a + e * e, 0) / errors.length) * 10000) / 10000,
        max: Math.round(errors.reduce((m, e) => Math.max(m, Math.abs(e)), 0) * 10000) / 10000,
      };
    };
    console.log('moon fit ' + JSON.stringify({ terms: kept.length, sample: years.length, fitted: check(years) }));
    report.terms = kept.map((t) => t.map((x) => Math.round(x * 1e6) / 1e6));
    report.fit = check(years);
    report.termsCount = kept.length;
    return Response.json(report);
  }

  if (mode === 'moonCheck') {
    const kept: number[][] = body?.terms || [];
    const out: any[] = [];
    for (const epoch of body?.epochs || []) {
      const v = await horizonsVectors('301', epoch, DateTime.fromISO(epoch, { zone: 'utc' }).plus({ days: 1 }).toISODate());
      const truth = rev(v[0].lon + precession(v[0].jd));
      out.push({ date: epoch, fitted: Math.round(moonLongitude(kept, v[0].jd) * 1000) / 1000, jpl: Math.round(truth * 1000) / 1000, error: Math.round((rev(moonLongitude(kept, v[0].jd) - truth + 180) - 180) * 1000) / 1000 });
    }
    console.log('moon check ' + JSON.stringify(out));
    report.moon = out;
    return Response.json(report);
  }

  if (mode === 'sixthHouse') {
    // TEMPORARY: what the day's sky is doing to a chart's sixth house — the body
    // and its upkeep — so the daily brief's body note can be checked directly
    // rather than guessed from the text it produced. Each person in the payload
    // is cast, and today's contacts to the sixth cusp are listed with their orbs.
    const persons: any[] = body?.persons || (body?.person ? [body.person] : []);
    const dates: string[] = body?.dates || [DateTime.now().toISODate() as string];
    const out: any[] = [];
    for (const person of persons) {
      const natal = await computeNatal(person);
      const cusp = natal.houses[6];
      const rows = dates.map((date) => {
        const when = DateTime.fromISO(`${date}T12:00`, { zone: person.timezone || 'utc' });
        const t = computeDailyTransits(natal, when);
        const hits: string[] = [];
        for (const s of t.sky) {
          for (const pair of [['conjunction', 0], ['square', 90], ['opposition', 180]] as [string, number][]) {
            const orb = Math.abs(Math.abs(rev(s.longitude - cusp + 180) - 180) - pair[1]);
            if (orb <= 3) hits.push(`${s.body} ${pair[0]} ${Math.round(orb * 100) / 100}`);
          }
        }
        return { date, timeKnown: t.timeKnown, cusp, hits, bodyCare: t.bodyCare };
      });
      out.push({
        person,
        sixthCusp: Math.round(cusp * 100) / 100,
        rows,
      });
    }
    console.log('sixthHouse ' + JSON.stringify(out.map((o) => ({
      person: `${o.person.date} ${o.person.time || ''}`,
      cusp: o.sixthCusp,
      hits: o.rows.flatMap((r: any) => r.hits),
    }))));
    report.sixthHouse = out;
    return Response.json(report);
  }

  if (mode === 'selfBelief') {
    // TEMPORARY: which of a set of charts has a live HARD contact to a point that
    // carries self-belief (the natal Sun, Moon, Ascendant, Mars or Saturn) at a
    // given instant, so the brief's believing-in-themselves line can be checked
    // against a chart that actually triggers it. Pass exact instants
    // ("2026-10-25T18:45", in the person's own zone) or a date, read at local noon.
    const persons: any[] = body?.persons || (body?.person ? [body.person] : []);
    const dates: string[] = body?.dates || [DateTime.now().toISODate() as string];
    const out: any[] = [];
    for (const person of persons) {
      const natal = await computeNatal(person);
      const rows = dates.map((date) => {
        const when = date.includes('T')
          ? DateTime.fromISO(date, { zone: person.timezone || 'utc' })
          : DateTime.fromISO(`${date}T12:00`, { zone: person.timezone || 'utc' });
        const t = computeDailyTransits(natal, when);
        const hard = (c: any) => ['square', 'opposition'].includes(c.aspect);
        const hits = t.contacts.filter((c: any) => t.selfBelief.points.includes(c.target) && hard(c));
        const commsHits = t.contacts.filter((c: any) => t.comms.points.includes(c.target) && hard(c));
        const fogHits = t.contacts.filter((c: any) => c.target === 'Neptune' && hard(c));
        const brightHits = t.contacts.filter(
          (c: any) => ['Sun', 'Jupiter', 'Neptune'].includes(c.target) && ['conjunction', 'sextile', 'trine'].includes(c.aspect),
        );
        return {
          when: when.toISO(),
          active: t.selfBelief.active,
          hits: hits.map((c: any) => `${c.body} ${c.aspect} ${c.target} ${c.orb}`),
          commsActive: t.comms.active,
          commsHits: commsHits.map((c: any) => `${c.body} ${c.aspect} ${c.target} ${c.orb}`),
          fogActive: t.clarity.active,
          fogHits: fogHits.map((c: any) => `${c.body} ${c.aspect} Neptune ${c.orb}`),
          brightActive: t.bright.active,
          brightHits: brightHits.map((c: any) => `${c.body} ${c.aspect} ${c.target} ${c.orb}`),
          note: t.selfBelief.note,
          commsNote: t.comms.note,
          fogNote: t.clarity.note,
          brightNote: t.bright.note,
        };
      });
      out.push({ person, rows });
    }
    console.log('selfBelief ' + JSON.stringify(out.map((o) => ({
      p: `${o.person.date} ${o.person.time || ''}`,
      hits: o.rows.flatMap((r: any) => r.hits),
      comms: o.rows.flatMap((r: any) => r.commsHits),
      fog: o.rows.flatMap((r: any) => r.fogHits),
      bright: o.rows.flatMap((r: any) => r.brightHits),
    }))));
    report.selfBelief = out;
    return Response.json(report);
  }

  if (mode === 'peaks') {
    // TEMPORARY: the day's hourly timetable, checked against the sky rather than
    // against itself. The timetable tells the brief when each movement is exact;
    // this walks the member's day a minute at a time, finds the instant the
    // aspect is genuinely tightest, and reports the difference for every
    // movement. A reading that tells someone "around four" has to be right about
    // four, and the only way to know is to measure the sky rather than re-read
    // the arithmetic that produced it.
    const persons: any[] = body?.persons || (body?.person ? [body.person] : []);
    const out: any[] = [];
    for (const person of persons) {
      const natal = await computeNatal(person);
      const zone = person.timezone || body?.zone || 'utc';
      const dates: string[] = body?.dates || [DateTime.now().setZone(zone).toISODate() as string];
      for (const date of dates) {
        const when = body?.when
          ? DateTime.fromISO(body.when, { zone })
          : DateTime.fromISO(`${date}T${body?.at || '09:00'}`, { zone });
        const t = computeDailyTransits(natal, when);
        // The truth, arrived at independently of the timetable: a coarse walk of
        // the whole day in five-minute steps, then a minute-by-minute refinement
        // around the tightest one found.
        const truthOf = (row: any) => {
          const orbAt = (minutes: number) => {
            const lon = planetLongitude(row.body, julianDay(when.plus({ minutes })));
            const off = (((rev(lon - row.targetLon) - row.angle) % 360) + 540) % 360 - 180;
            return Math.abs(off);
          };
          let best = { minutes: 0, orb: Infinity };
          for (let m = -720; m <= 720; m += 5) {
            const orb = orbAt(m);
            if (orb < best.orb) best = { minutes: m, orb };
          }
          for (let m = best.minutes - 5; m <= best.minutes + 5; m++) {
            const orb = orbAt(m);
            if (orb < best.orb) best = { minutes: m, orb };
          }
          return best;
        };
        const rows = (t.arc || []).map((row: any) => {
          const best = truthOf(row);
          return {
            movement: `${row.body} ${row.aspect} natal ${row.target}`,
            claimed: `${row.time} (${row.label})`,
            truly: `${when.plus({ minutes: best.minutes }).toFormat('HH:mm')}`,
            deltaMinutes: row.minutes - best.minutes,
            orbAtTruePeak: Math.round(best.orb * 1000) / 1000,
          };
        });
        const worst = rows.reduce((m: number, r: any) => Math.max(m, Math.abs(r.deltaMinutes)), 0);
        out.push({
          person: { date: person.date, time: person.time || '', place: person.place },
          when: when.toISO(),
          movements: (t.arc || []).length,
          contacts: t.contacts.length,
          worstDeltaMinutes: worst,
          pass: worst <= 15,
          rows,
        });
      }
    }
    console.log('peaks ' + JSON.stringify(out.map((o) => ({
      p: `${o.person.date} ${o.person.time}`, when: o.when, movements: o.movements,
      worstDeltaMinutes: o.worstDeltaMinutes, pass: o.pass,
    }))));
    report.peaks = out;
    return Response.json(report);
  }

  if (mode === 'positions') {
    // TEMPORARY: every longitude the daily brief reads, body by body, with the
    // contacts each one makes to the chart and the orb it makes them at — so a
    // reading can be checked against its own arithmetic instead of trusted. Pass a
    // person and an instant ("2026-10-26T21:00" in their own zone, or a date read
    // at local noon).
    const person = body?.person;
    const zone = person?.timezone || body?.zone || 'utc';
    const when = body?.when
      ? DateTime.fromISO(body.when, { zone })
      : DateTime.fromISO(`${DateTime.now().setZone(zone).toISODate()}T12:00`, { zone });
    const natal = await computeNatal(person);
    const t = computeDailyTransits(natal, when);
    report.when = when.toISO();
    report.natal = {
      sun: natal.sunSign,
      moon: natal.moonSign,
      rising: natal.risingSign,
      planetLongitudes: Object.fromEntries(
        Object.entries(natal.planets).map(([k, v]: any) => [k, Math.round(v.longitude * 100) / 100]),
      ),
      angleLongitudes: Object.fromEntries(
        Object.entries(natal.angles).map(([k, v]: any) => [k, Math.round(v.longitude * 100) / 100]),
      ),
    };
    report.sky = t.sky.map((s: any) => ({
      body: s.body,
      lon: Math.round(s.longitude * 100) / 100,
      sign: s.sign,
      degree: s.degree,
      retrograde: s.retrograde,
      house: s.house,
    }));
    report.contacts = t.contacts.map((c: any) => `${c.body} ${c.aspect} natal ${c.target} — orb ${c.orb}°, house ${c.house}`);
    report.standing = { active: t.standing.active, points: t.standing.points };
    console.log('positions ' + JSON.stringify({ when: report.when, sky: report.sky }));
    return Response.json(report);
  }

  // --- compare --------------------------------------------------------------
  report.clock = {
    julianDay: [
      { what: '1957-10-04 19:26:24 UT (Meeus 7.a)', got: julianDay(DateTime.utc(1957, 10, 4, 19, 26, 24)), expected: 2436116.31 },
      { what: '1987-04-10 00:00 UT (Meeus 12.a)', got: julianDay(DateTime.utc(1987, 4, 10)), expected: 2446895.5 },
    ].map((c) => ({ ...c, diff: Math.round((c.got - c.expected) * 1000000) / 1000000 })),
    siderealTime: { got: Math.round(gmst(2446895.5) * 1000000) / 1000000, expected: 197.693195 },
    timezones: [
      { what: '1985-06-15 08:30 Europe/Rome', iso: '1985-06-15T08:30', zone: 'Europe/Rome', expectedUTC: '1985-06-15T06:30' },
      { what: '2026-10-25 12:00 Australia/Brisbane', iso: '2026-10-25T12:00', zone: 'Australia/Brisbane', expectedUTC: '2026-10-25T02:00' },
      { what: '1970-03-02 10:00 Europe/Rome', iso: '1970-03-02T10:00', zone: 'Europe/Rome', expectedUTC: '1970-03-02T09:00' },
    ].map((c) => {
      const utc = DateTime.fromISO(c.iso, { zone: c.zone }).toUTC().toISO({ suppressMilliseconds: true })!.slice(0, 16);
      return { what: c.what, got: utc, expected: c.expectedUTC, ok: utc === c.expectedUTC };
    }),
  };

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
    const ascAlt = (() => {
      const eps = 23.4397 * RAD, l = asc * RAD;
      const sinDec = Math.sin(l) * Math.sin(eps);
      const dec = Math.asin(sinDec);
      const ra = Math.atan2(Math.sin(l) * Math.cos(eps), Math.cos(l)) * DEG;
      const H = ((lst - ra + 540) % 360) - 180;
      return { alt: Math.asin(Math.sin(c.lat * RAD) * sinDec + Math.cos(c.lat * RAD) * Math.cos(dec) * Math.cos(H * RAD)) * DEG, H };
    })();
    const mcRa = Math.atan2(Math.sin(mc * RAD) * Math.cos(23.4397 * RAD), Math.cos(mc * RAD)) * DEG;
    return {
      ...c,
      ascendantAltitude: Math.round(ascAlt.alt * 10000) / 10000,
      ascendantRising: ascAlt.H < 0,
      midheavenHourAngle: Math.round((((lst - mcRa + 540) % 360) - 180) * 10000) / 10000,
      ascendant: signOf(houses[1]),
      midheaven: signOf(houses[10]),
      widestHouse: Math.round(widest * 100) / 100,
      cuspPairErrors: [7, 4, 5, 6, 8, 9].map((h) => {
        const opposite = h === 7 ? houses[1] : h === 4 ? houses[10] : h === 8 ? houses[2] : h === 9 ? houses[3] : h === 5 ? houses[11] : houses[12];
        return { house: h, error: Math.round(angularDiff(houses[h], rev(opposite + 180)) * 10000) / 10000 };
      }),
    };
  });

  const sampleJD = julianDay(DateTime.utc(1980, 5, 5, 6, 25));
  const sampleLst = rev(gmst(sampleJD) + 12.5);
  const sampleHouses = placidusHouses(sampleLst, 41.9, ascendant(sampleLst, 41.9));
  report.housePartition = Array.from({ length: 12 }, (_, i) => {
    const k = i + 1;
    return { house: k, atCusp: houseOf(sampleHouses[k], sampleHouses), justInside: houseOf(rev(sampleHouses[k] + 0.01), sampleHouses) };
  });

  const results: any[] = [];
  for (let i = 0; i < (body?.bodies || []).length; i += 3) {
    const slice = (body.bodies as string[]).slice(i, i + 3);
    results.push(...await Promise.all(slice.map((b) => compareBody(b, body?.epochs || ['2026-10-25']))));
  }
  report.sky = results;

  console.log('compare ' + JSON.stringify({
    clockOk: report.clock.timezones.every((z: any) => z.ok) && report.clock.siderealTime.got === report.clock.siderealTime.expected,
    sky: results.map((r) => `${r.body} worst ${r.worst} (tol ${r.tolerance})${r.retrogradeAgrees ? '' : ' RETRO!'}${r.signsAgree ? '' : ' SIGN!'}`),
    rows: results.flatMap((r) => r.rows.filter((x: any) => x.error != null).map((x: any) => `${r.body} ${x.date} ${x.error}`)),
  }));

  return Response.json(report);
}