import { ASPECT_TYPE_MEANINGS, explainNatalAspect } from "@/lib/natalAspectMeanings";
import { planetHouseMeaning } from "@/lib/planetHouseMeanings";
import { risingSignMeaning } from "@/lib/risingSignMeanings";
import { printHtml } from "@/lib/nativePrint";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

const ZODIAC = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

const ordinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
};

const escapeHtml = (str) =>
  String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function printNatalReading({ name, birthDate, birthTime, birthPlace, reading, chartData, lang = "en" }) {
  const dateStr = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const youName = name || "The Seeker";

  let chartHtml = "";
  let houseHtml = "";
  let aspectHtml = "";
  let angleHtml = "";

  if (chartData?.you) {
    const { you, natalAspects, angleAspects, natalHousePlacements } = chartData;
    const planets = you.planets || {};
    const houses = you.houses || {};
    const PLANET_ORDER = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto", "NorthNode", "Vertex"];

    const fmtPlanets = Object.entries(planets)
      .map(([n, p]) => `${n} in ${p.sign} ${p.degree}&deg;`)
      .join(" &middot; ");

    const fmtHouses = Array.from({ length: 12 }, (_, i) => {
      const h = i + 1;
      const lon = houses[h];
      if (lon == null) return null;
      const sign = ZODIAC[Math.floor(lon / 30) % 12];
      const deg = Math.round((lon % 30) * 10) / 10;
      return `${h}${ordinal(h)}: ${sign} ${deg}&deg;`;
    }).filter(Boolean).join(" &middot; ");

    // The Ascendant is explained in full on paper too, so the printed chart
    // says what the screen says about the lens the whole chart is read through.
    const risingText = risingSignMeaning(you.risingSign, lang);
    const risingLabel = lang === "it" ? "Il Segno Ascendente" : lang === "es" ? "El Signo Ascendente" : "The Rising Sign";

    chartHtml = `
      <div class="chart-section">
        <h2>&#10022; The Chart Foundations &#10022;</h2>
        <p class="label">${escapeHtml(you.name)}</p>
        <p class="chart-line">&#9728; ${you.sunSign} &middot; &uarr; ${you.risingSign}</p>
        ${risingText ? `
        <div class="interp-entry">
          <p class="interp-label">${escapeHtml(risingLabel)} &middot; ${escapeHtml(you.risingSign)}</p>
          <p class="interp-text">${escapeHtml(risingText)}</p>
        </div>` : ""}
        <p class="sub-label">The Planets</p>
        <p class="detail">${fmtPlanets}</p>
        <p class="sub-label" style="margin-top:10px">The Twelve Houses</p>
        <p class="detail">${fmtHouses}</p>
      </div>`;

    // Planets in the Houses
    if (Array.isArray(natalHousePlacements) && natalHousePlacements.length > 0) {
      const placements = natalHousePlacements
        .filter((p) => planetHouseMeaning(p.planet, p.house, lang))
        .sort((a, b) => {
          const ra = PLANET_ORDER.indexOf(a.planet);
          const rb = PLANET_ORDER.indexOf(b.planet);
          return (ra === -1 ? 99 : ra) - (rb === -1 ? 99 : rb);
        })
        .map((p) => {
          const meaning = planetHouseMeaning(p.planet, p.house, lang);
          const houseLabel = lang === "it" ? `Casa ${p.house}` : lang === "es" ? `Casa ${p.house}` : `${p.house}${ordinal(p.house)} House`;
          return `
            <div class="interp-entry">
              <p class="interp-label">${escapeHtml(p.planet)} in ${escapeHtml(p.sign)} ${p.degree}&deg; &middot; ${escapeHtml(houseLabel)}</p>
              <p class="interp-text">${escapeHtml(meaning)}</p>
            </div>`;
        }).join("");

      if (placements) {
        const title = lang === "it" ? "Pianeti nelle Case" : lang === "es" ? "Planetas en las Casas" : "Planets in the Houses";
        houseHtml = `
          <div class="chart-section">
            <h2>&#10022; ${escapeHtml(title)} &#10022;</h2>
            ${placements}
          </div>`;
      }
    }

    // Inner aspects
    if (Array.isArray(natalAspects) && natalAspects.length > 0) {
      const planetRank = (n) => {
        const idx = PLANET_ORDER.indexOf(n);
        return idx === -1 ? PLANET_ORDER.length : idx;
      };
      const sorted = [...natalAspects].sort((a, b) => {
        const ra = Math.min(planetRank(a.planetA), planetRank(a.planetB));
        const rb = Math.min(planetRank(b.planetA), planetRank(b.planetB));
        if (ra !== rb) return ra - rb;
        return a.orb - b.orb;
      });
      const entries = sorted.map((a) => {
        const type = ASPECT_TYPE_MEANINGS[a.aspect];
        const typeLabel = type ? `${type.glyph} ${type.label}` : a.aspect;
        return `
          <div class="interp-entry">
            <p class="interp-label">${escapeHtml(a.planetA)} ${escapeHtml(typeLabel)} ${escapeHtml(a.planetB)} <span class="orb">(orb ${a.orb}&deg;)</span></p>
            <p class="interp-text">${escapeHtml(explainNatalAspect(a))}</p>
          </div>`;
      }).join("");

      const title = lang === "it" ? "Aspetti Interni" : lang === "es" ? "Aspectos Internos" : "Inner Aspects";
      aspectHtml = `
        <div class="chart-section">
          <h2>&#10022; ${escapeHtml(title)} &#10022;</h2>
          ${entries}
        </div>`;
    }

    // Aspects to the angles
    if (Array.isArray(angleAspects) && angleAspects.length > 0) {
      const planetRank = (n) => {
        const idx = PLANET_ORDER.indexOf(n);
        return idx === -1 ? PLANET_ORDER.length : idx;
      };
      const sorted = [...angleAspects].sort((a, b) => {
        const ra = Math.min(planetRank(a.planetA), planetRank(a.planetB));
        const rb = Math.min(planetRank(b.planetA), planetRank(b.planetB));
        if (ra !== rb) return ra - rb;
        return a.orb - b.orb;
      });
      const entries = sorted.map((a) => {
        const type = ASPECT_TYPE_MEANINGS[a.aspect];
        const typeLabel = type ? `${type.glyph} ${type.label}` : a.aspect;
        return `
          <div class="interp-entry">
            <p class="interp-label">${escapeHtml(a.planetA)} ${escapeHtml(typeLabel)} ${escapeHtml(a.planetB)} <span class="orb">(orb ${a.orb}&deg;)</span></p>
            <p class="interp-text">${escapeHtml(explainNatalAspect(a))}</p>
          </div>`;
      }).join("");

      const title = lang === "it" ? "Aspetti agli Angoli" : lang === "es" ? "Aspectos a los Ángulos" : "Aspects to the Angles";
      angleHtml = `
        <div class="chart-section">
          <h2>&#10022; ${escapeHtml(title)} &#10022;</h2>
          ${entries}
        </div>`;
    }
  }

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Natal Chart Reading — ${escapeHtml(name)}</title>
<style>
  @page { margin: 1.5cm; }
  body {
    font-family: ${SERIF};
    color: #2b211a;
    max-width: 700px;
    margin: 0 auto;
    padding: 20px;
    background: #f5f0e6;
  }
  .header {
    text-align: center;
    border-bottom: 2px solid #c5a059;
    padding-bottom: 16px;
    margin-bottom: 24px;
  }
  .header h1 {
    font-size: 24px;
    margin: 0 0 4px;
    color: #2b211a;
  }
  .header .subtitle {
    font-size: 12px;
    color: #6b5a45;
    font-style: italic;
  }
  .birth-details {
    margin-bottom: 24px;
  }
  .birth-details .label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #6b5a45;
    margin-bottom: 4px;
    border-bottom: 1px solid #c5a059;
    padding-bottom: 4px;
  }
  .birth-details .name {
    font-size: 15px;
    font-weight: bold;
    margin-bottom: 4px;
  }
  .birth-details .detail {
    font-size: 12px;
    color: #6b5a45;
    margin: 2px 0;
  }
  .reading-box {
    background: #f0e6d2;
    border: 1px solid #d3bfa0;
    border-radius: 8px;
    padding: 24px;
    margin-bottom: 24px;
    font-size: 14px;
    line-height: 1.8;
    font-style: italic;
    white-space: pre-line;
  }
  .chart-section {
    background: #f0e6d2;
    border: 1px solid #d3bfa0;
    border-radius: 8px;
    padding: 20px;
    margin-bottom: 24px;
  }
  .chart-section h2 {
    text-align: center;
    font-size: 13px;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: #6b5a45;
    margin-top: 0;
    margin-bottom: 16px;
  }
  .label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #6b5a45;
    margin-bottom: 4px;
  }
  .chart-line {
    font-size: 14px;
    font-weight: bold;
    margin-bottom: 4px;
  }
  .sub-label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #6b5a45;
    margin-bottom: 4px;
  }
  .detail {
    font-size: 11px;
    color: #6b5a45;
    line-height: 1.6;
  }
  .interp-entry {
    border-left: 2px solid #c5a059;
    padding-left: 12px;
    margin-bottom: 14px;
  }
  .interp-label {
    font-size: 13px;
    font-weight: bold;
    color: #2b211a;
    margin-bottom: 2px;
  }
  .orb {
    font-size: 10px;
    font-style: italic;
    color: #6b5a45;
    font-weight: normal;
  }
  .interp-text {
    font-size: 12px;
    font-style: italic;
    line-height: 1.7;
    color: #6b5a45;
  }
  .footer {
    text-align: center;
    font-size: 10px;
    color: #b8a78a;
    margin-top: 24px;
    border-top: 1px solid #d3bfa0;
    padding-top: 12px;
  }
  @media print {
    body { background: white; padding: 0; }
    .reading-box, .chart-section { background: white; border: 1px solid #ccc; }
  }
</style>
</head>
<body>
  <div class="header">
    <h1>&#10022; The Astrologer's Reckoning &#10022;</h1>
    <p class="subtitle">A Natal Chart Reading &middot; ${dateStr}</p>
  </div>

  <div class="birth-details">
    <p class="label">Thy Stars</p>
    <p class="name">${escapeHtml(name || "The Seeker")}</p>
    <p class="detail">Born: ${escapeHtml(birthDate || "—")}</p>
    <p class="detail">Time: ${escapeHtml(birthTime || "—")}</p>
    <p class="detail">Place: ${escapeHtml(birthPlace || "—")}</p>
  </div>

  <div class="reading-box">
    ${escapeHtml(reading).replace(/\n/g, "<br>")}
  </div>

  ${chartHtml}
  ${houseHtml}
  ${aspectHtml}
  ${angleHtml}

  <div class="footer">
    Lies Buster &middot; For entertainment purposes only
  </div>
</body>
</html>`;

  // Inside the store app there is no popup to open: the shell prints the page.
  if (printHtml(html)) return;

  const printWindow = window.open("", "_blank", "width=800,height=600");
  if (!printWindow) {
    alert("Please allow popups to print your reading.");
    return;
  }
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => printWindow.print(), 300);
}