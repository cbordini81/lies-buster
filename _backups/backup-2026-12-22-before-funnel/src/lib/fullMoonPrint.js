import { fullMoonHouseMeaning } from "@/lib/fullMoonHouses";
import { cuspReading } from "@/lib/fullMoonCusp";
import { describeFullMoonAspect } from "@/lib/fullMoonAspects";
import { signName, bodyName, aspectName } from "@/lib/astroLabels";
import { printHtml } from "@/lib/nativePrint";

// Lays the selected full moon out for paper: the same cards the reader sees,
// rebuilt as a print-ready document rather than captured from the live DOM, so
// the page keeps its parchment styling in the new window and the browser's own
// dialog saves it as a PDF. Trilingual, like the screen — the reading text comes
// from the same libraries, in the language the reader is using.

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

const escapeHtml = (str) =>
  String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const ordinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const ordinal_it = (n) => {
  const w = ["prima", "seconda", "terza", "quarta", "quinta", "sesta", "settima", "ottava", "nona", "decima", "undicesima", "dodicesima"];
  return w[n - 1] || `${n}ª`;
};

const ordinal_es = (n) => {
  const w = ["primera", "segunda", "tercera", "cuarta", "quinta", "sexta", "séptima", "octava", "novena", "décima", "undécima", "duodécima"];
  return w[n - 1] || `${n}ª`;
};

const ZODIAC_SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

const cuspSignOf = (houses, houseNum) => {
  const lon = houses?.[houseNum];
  if (lon == null) return null;
  return ZODIAC_SIGNS[Math.floor(lon / 30) % 12];
};

export function printFullMoonReading({ name, birthDate, birthTime, birthPlace, fullMoon, interpretation, lang }) {
  if (!fullMoon) return;
  const isIt = lang === "it";
  const isEs = lang === "es";
  const L = (it, es, en) => (isIt ? it : isEs ? es : en);
  const l = isIt ? "it" : isEs ? "es" : "en";
  const dateStr = new Date().toLocaleDateString(isIt ? "it-IT" : isEs ? "es-ES" : "en-US", {
    year: "numeric", month: "long", day: "numeric",
  });

  const house = fullMoon.house;
  const ord = l === "it" ? ordinal_it(house) : l === "es" ? ordinal_es(house) : ordinal(house);
  const cusp = cuspSignOf(fullMoon.houses, house);
  const cuspClause = cusp
    ? L(
        ` — la casa con ${signName(cusp, "it")} sulla cuspide`,
        ` — la casa con ${signName(cusp, "es")} en la cúspide`,
        ` — the house with ${signName(cusp, "en")} on its cusp`
      )
    : "";
  const houseLine = L(
    `Che illumina la tua ${ord} casa${cuspClause}, la casa di ${fullMoonHouseMeaning(house, "it").name}.`,
    `Que ilumina tu ${ord} casa${cuspClause}, la casa de ${fullMoonHouseMeaning(house, "es").name}.`,
    `Illuminating your ${ord} house${cuspClause}, the house of ${fullMoonHouseMeaning(house, "en").name}.`
  );

  // The cusp sentence the on-screen house card shows.
  const cuspLine = cusp ? ` ${cuspReading(cusp, l)}` : "";

  // The house reading sits in the house card on screen, so the print carries it
  // too — otherwise the printed reading would lose it.
  const houseSection = `<div class="section">
        <h2>${L("Posizione nella Casa", "Posición en la Casa", "House Placement")}</h2>
        <p class="house-text">${escapeHtml(fullMoonHouseMeaning(house, l).essence)}</p>
        <p class="house-text">${escapeHtml(fullMoonHouseMeaning(house, l).fullMoon)}</p>
      </div>`;

  const aspects = fullMoon.aspects || [];
  const aspectsHtml = aspects.length
    ? `<div class="section">
        <h2>${L("Aspetti ai tuoi punti natali", "Aspectos a tus puntos natales", "Aspects to your natal points")}</h2>
        ${aspects
          .map(
            (a) => `<div class="aspect">
          <p class="aspect-head">${L("Plenilunio", "Plenilunio", "Full Moon")} <span class="glyph">${escapeHtml(aspectName(a.aspect, l))}</span> <strong>${escapeHtml(bodyName(a.planet, l))}</strong> <span class="orb">${L("orbe", "orbe", "orb")} ${escapeHtml(a.orb)}°</span></p>
          <p class="aspect-text">${escapeHtml(describeFullMoonAspect(a.aspect, a.planet, l))}</p>
        </div>`
          )
          .join("")}
      </div>`
    : "";

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${L("Sentiero Lunare", "Sendero Lunar", "Lunar Path")} — ${escapeHtml(fullMoon.moonSign)} ${escapeHtml(fullMoon.dateLabel)}</title>
<style>
  @page { margin: 1.5cm; }
  body { font-family: ${SERIF}; color: #2b211a; max-width: 720px; margin: 0 auto; padding: 22px; background: #eef0f3; }
  .header { text-align: center; border-bottom: 2px solid #c5a059; padding-bottom: 14px; margin-bottom: 20px; }
  .header h1 { font-size: 24px; margin: 0 0 4px; color: #2b211a; letter-spacing: 0.02em; }
  .header .subtitle { font-size: 12px; color: #6b5a45; font-style: italic; }
  .birth { display: flex; justify-content: center; gap: 18px; flex-wrap: wrap; margin-bottom: 20px; font-size: 12px; color: #6b5a45; }
  .moon { text-align: center; margin-bottom: 20px; }
  .moon h2 { font-size: 19px; margin: 0 0 4px; color: #3a2f5a; }
  .moon .date { font-size: 12px; color: #6b5a45; font-style: italic; margin: 0 0 6px; }
  .moon .house { font-size: 13px; line-height: 1.6; margin: 0; }
  .section { background: #f7f8fa; border: 1px solid #d6dae1; border-radius: 8px; padding: 18px; margin-bottom: 20px; }
  .section h2 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.12em; color: #6b5a45; margin: 0 0 14px; text-align: center; }
  .aspect { margin-bottom: 12px; }
  .aspect-head { font-size: 13px; margin: 0 0 3px; }
  .aspect-head .glyph { color: #6b3a8a; font-weight: bold; }
  .aspect-head .orb { font-size: 10px; color: #6b5a45; }
  .aspect-text { font-size: 12px; line-height: 1.7; color: #6b5a45; font-style: italic; margin: 0; }
  .house-text { font-size: 12.5px; line-height: 1.8; margin: 0; }
  .reading { background: #f7f8fa; border: 1px solid #d6dae1; border-radius: 8px; padding: 20px; font-size: 13.5px; line-height: 1.8; font-style: italic; white-space: pre-line; }
  .footer { text-align: center; font-size: 10px; color: #8a8375; margin-top: 22px; border-top: 1px solid #d6dae1; padding-top: 12px; }
  @media print { body { background: white; padding: 0; } .section, .reading { background: white; border: 1px solid #ccc; } }
</style>
</head>
<body>
  <div class="header">
    <h1>✦ ${L("Il Sentiero Lunare", "El Sendero Lunar", "The Lunar Path")} ✦</h1>
    <p class="subtitle">${L("Lettura del Plenilunio", "Lectura del Plenilunio", "A Full Moon Reading")} &middot; ${dateStr}</p>
  </div>
  <div class="birth">
    <span><strong>${escapeHtml(name || L("Il Ricercatore", "El Buscador", "The Seeker"))}</strong></span>
    <span>${L("Nato il", "Nacido el", "Born")}: ${escapeHtml(birthDate || "—")}</span>
    <span>${L("Ora", "Hora", "Time")}: ${escapeHtml(birthTime || "—")}</span>
    <span>${L("Luogo", "Lugar", "Place")}: ${escapeHtml(birthPlace || "—")}</span>
  </div>
  <div class="moon">
    <h2>${L("Plenilunio in", "Plenilunio en", "Full Moon in")} ${escapeHtml(signName(fullMoon.moonSign, l))} ${escapeHtml(fullMoon.moonDegree)}°</h2>
    <p class="date">${escapeHtml(fullMoon.dateLabel)}</p>
    <p class="house">${escapeHtml(houseLine + cuspLine)}</p>
  </div>
  ${houseSection}
  ${aspectsHtml}
  <div class="reading">${escapeHtml(interpretation).replace(/\n/g, "<br>")}</div>
  <div class="footer">Lies Buster &middot; ${L("Solo a scopo di intrattenimento", "Solo con fines de entretenimiento", "For entertainment purposes only")}</div>
</body>
</html>`;

  // Inside the store app there is no popup to open: the shell prints the page.
  if (printHtml(html)) return;

  const printWindow = window.open("", "_blank", "width=820,height=620");
  if (!printWindow) {
    alert(L("Consenti i popup per stampare la lettura.", "Permite las ventanas emergentes para imprimir la lectura.", "Please allow popups to print your reading."));
    return;
  }
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => printWindow.print(), 350);
}