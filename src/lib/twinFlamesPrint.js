import { interpretKarmicAspects, bodyLabel } from "@/lib/karmicAspects";
import { interpretCompositeAspects } from "@/lib/compositeAspects";
import { salientAspects } from "@/lib/salientAspects";
import { signName } from "@/lib/astroLabels";
import { printHtml } from "@/lib/nativePrint";

// The printed pack carries the same strongest contacts the screen reads, not the
// whole crowd of minor ones, and names every body as a reader would say it.
const PRINT_LIMIT = 24;

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

const escapeHtml = (str) =>
  String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const fmtPoints = (points, lang) =>
  Object.entries(points)
    .map(([n, p]) => `${bodyLabel(n, lang)} in ${signName(p.sign, lang)} (${p.degree}°)`)
    .join(" &middot; ");

const ASPECT_GLYPH = { conjunction: "⚭", opposition: "☍", trine: "△", square: "◻", sextile: "✶" };

function aspectsLine(aspects, lang) {
  if (!aspects || !aspects.length) return "";
  const major = salientAspects(aspects, PRINT_LIMIT)
    .filter((a) => ["conjunction", "opposition", "trine", "square", "sextile"].includes(a.aspect));
  return major
    .map((a) => `${bodyLabel(a.planetA, lang)} ${ASPECT_GLYPH[a.aspect] || "·"} ${bodyLabel(a.planetB, lang)}`)
    .join(" &middot; ");
}

// Whose point is whose. English says "Marco's Sun", Italian and Spanish say
// "il Sole di Marco" — the possessive apostrophe is not a word in either.
function dirLine(it, youName, themName, lang) {
  const a = escapeHtml(bodyLabel(it.planetA, lang));
  const b = escapeHtml(bodyLabel(it.planetB, lang));
  const y = escapeHtml(youName);
  const t = escapeHtml(themName);
  if (lang === "it") return `${a} di ${y} &rarr; ${b} di ${t}`;
  if (lang === "es") return `${a} de ${y} &rarr; ${b} de ${t}`;
  return `${y}'s ${a} &rarr; ${t}'s ${b}`;
}

function interpretationsHtml(interpreted, youName, themName, lang) {
  if (!interpreted || !interpreted.length) return "";
  const directional = !!youName && !!themName;
  return interpreted
    .map(
      (it) => `
    <div class="interp">
      <p class="interp-label">${escapeHtml(it.label)} <span class="orb">${lang === "it" || lang === "es" ? "orbe" : "orb"} ${it.orb}°</span></p>
      ${directional ? `<p class="interp-dir">(${dirLine(it, youName, themName, lang)})</p>` : ""}
      <p class="interp-text">${escapeHtml(it.text)}</p>
    </div>`
    )
    .join("");
}

export function printTwinFlamesReading({
  name, birthDate, birthTime, birthPlace,
  theirName, theirBirthDate, theirBirthTime, theirBirthPlace,
  reading, chartData, mode, lang,
}) {
  // One small map keeps the printed pack in the reader's language, instead of
  // English headings sitting over Italian readings.
  const T = (en, it, es) => (lang === "it" ? it : lang === "es" ? es : en);

  const dateStr = new Date().toLocaleDateString(
    lang === "it" ? "it-IT" : lang === "es" ? "es-ES" : "en-US",
    { year: "numeric", month: "long", day: "numeric" }
  );
  const modeLabel = mode === "composite"
    ? T("Composite Chart", "Carta Composta", "Carta Compuesta")
    : T("Karmic Synastry", "Sinastria Karmica", "Sinastría Kármica");

  let chartHtml = "";
  let interpHtml = "";

  if (chartData) {
    if (mode === "composite" && chartData.composite) {
      const c = chartData.composite;
      const housesLine = c.houses
        ? Object.entries(c.houses)
            .map(([h, lon]) => {
              const sign = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"][Math.floor(lon / 30) % 12];
              return `${h} ${signName(sign, lang)} ${Math.round((lon % 30) * 100) / 100}°`;
            })
            .join(" &middot; ")
        : "";
      chartHtml = `
        <div class="chart-section">
          <h2>✦ ${T("The Composite Chart", "La Carta Composta", "La Carta Compuesta")} ✦</h2>
          <p class="sub-label">${T("Planets", "Pianeti", "Planetas")}</p>
          <p class="detail">${fmtPoints(c.planets, lang)}</p>
          <p class="sub-label">${T("Asteroids &amp; Karmic Bodies", "Asteroidi e Corpi Karmici", "Asteroides y Cuerpos Kármicos")}</p>
          <p class="detail">${fmtPoints(c.asteroids, lang)}</p>
          <p class="sub-label">${T("Angles", "Angoli", "Ángulos")}</p>
          <p class="detail">${fmtPoints(c.angles, lang)}</p>
          ${housesLine ? `<p class="sub-label">${T("House Cusps (Porphyrius)", "Cuspidi delle Case (Porfirio)", "Cúspides de las Casas (Porfirio)")}</p><p class="detail">${housesLine}</p>` : ""}
          ${c.aspects && c.aspects.length ? `<p class="sub-label">${T("Internal Aspects", "Aspetti Interni", "Aspectos Internos")}</p><p class="detail">${aspectsLine(c.aspects, lang)}</p>` : ""}
        </div>`;
      interpHtml = `
        <div class="chart-section">
          <h2>✦ ${T("The Druid's Reading of the Aspects", "La Lettura Druidica degli Aspetti", "La Lectura Druídica de los Aspectos")} ✦</h2>
          ${interpretationsHtml(interpretCompositeAspects(salientAspects(c.aspects, PRINT_LIMIT), Infinity, lang))}
        </div>`;
    } else if (chartData.you && chartData.them) {
      chartHtml = `
        <div class="chart-section">
          <h2>✦ ${T("The Karmic Chart Foundations", "Le Fondamenta del Tema Karmico", "Los Cimientos de la Carta Kármica")} ✦</h2>
          <div class="two-col">
            <div>
              <p class="label">${escapeHtml(name || T("The Seeker", "Il Cercatore", "El Buscador"))}</p>
              <p class="detail">${fmtPoints({ ...chartData.you.planets, ...chartData.you.asteroids, ...chartData.you.angles }, lang)}</p>
            </div>
            <div>
              <p class="label">${escapeHtml(theirName || T("The Other", "L'Altro", "El Otro"))}</p>
              <p class="detail">${fmtPoints({ ...chartData.them.planets, ...chartData.them.asteroids, ...chartData.them.angles }, lang)}</p>
            </div>
          </div>
          ${chartData.karmicAspects && chartData.karmicAspects.length ? `<p class="sub-label">${T("Cross-Chart Karmic Aspects", "Aspetti Karmici tra i Due Temi", "Aspectos Kármicos entre las Dos Cartas")}</p><p class="detail">${aspectsLine(chartData.karmicAspects, lang)}</p>` : ""}
        </div>`;
      interpHtml = `
        <div class="chart-section">
          <h2>✦ ${T("The Druid's Reading of the Karmic Aspects", "La Lettura Druidica degli Aspetti Karmici", "La Lectura Druídica de los Aspectos Kármicos")} ✦</h2>
          ${interpretationsHtml(interpretKarmicAspects(salientAspects(chartData.karmicAspects, PRINT_LIMIT), Infinity, lang), name || T("You", "Tu", "Tú"), theirName || T("Them", "L'altro", "El otro"), lang)}
        </div>`;
    }
  }

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${T("Twin Flames", "Fiamme Gemelle", "Llamas Gemelas")} — ${escapeHtml(name)} &amp; ${escapeHtml(theirName)}</title>
<style>
  @page { margin: 1.5cm; }
  body { font-family: ${SERIF}; color: #2b1a3a; max-width: 700px; margin: 0 auto; padding: 20px; background: #f4ecf6; }
  .header { text-align: center; border-bottom: 2px solid #c5a059; padding-bottom: 16px; margin-bottom: 24px; }
  .header h1 { font-size: 24px; margin: 0 0 4px; color: #2b1a3a; }
  .header .subtitle { font-size: 12px; color: #7a6b8b; font-style: italic; }
  .birth-details { display: flex; justify-content: space-between; margin-bottom: 24px; gap: 20px; }
  .birth-details .person { flex: 1; }
  .birth-details .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #7a6b8b; margin-bottom: 4px; border-bottom: 1px solid #c5a059; padding-bottom: 4px; }
  .birth-details .name { font-size: 15px; font-weight: bold; margin-bottom: 4px; }
  .birth-details .detail { font-size: 12px; color: #7a6b8b; margin: 2px 0; }
  .reading-box { background: #f0eaf5; border: 1px solid #d3c8e0; border-radius: 8px; padding: 24px; margin-bottom: 24px; font-size: 14px; line-height: 1.8; font-style: italic; white-space: pre-line; }
  .chart-section { background: #f0eaf5; border: 1px solid #d3c8e0; border-radius: 8px; padding: 20px; margin-bottom: 24px; }
  .chart-section h2 { text-align: center; font-size: 13px; text-transform: uppercase; letter-spacing: 0.12em; color: #7a6b8b; margin-top: 0; margin-bottom: 16px; }
  .two-col { display: flex; gap: 20px; margin-bottom: 12px; }
  .two-col > div { flex: 1; }
  .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #7a6b8b; margin-bottom: 4px; }
  .sub-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #7a6b8b; margin: 10px 0 4px; }
  .detail { font-size: 11px; color: #5a4a6b; line-height: 1.6; }
  .interp { margin-bottom: 14px; }
  .interp-label { font-size: 12px; font-weight: bold; color: #5a2a6b; margin-bottom: 2px; }
  .interp-label .orb { font-size: 10px; font-weight: normal; color: #7a6b8b; }
  .interp-dir { font-size: 10px; font-style: italic; color: #7a6b8b; margin: 0 0 4px; }
  .interp-text { font-size: 12px; color: #2b1a3a; line-height: 1.7; font-style: italic; }
  .footer { text-align: center; font-size: 10px; color: #b8a7c8; margin-top: 24px; border-top: 1px solid #d3c8e0; padding-top: 12px; }
  @media print { body { background: white; padding: 0; } .reading-box, .chart-section { background: white; border: 1px solid #ccc; } }
</style>
</head>
<body>
  <div class="header">
    <h1>✦ ${T("Twin Flames", "Fiamme Gemelle", "Llamas Gemelas")} — ${escapeHtml(modeLabel)} ✦</h1>
    <p class="subtitle">${T("A Karmic Reading", "Una Lettura Karmica", "Una Lectura Kármica")} &middot; ${dateStr}</p>
  </div>
  <div class="birth-details">
    <div class="person">
      <p class="label">${T("Thy Flame", "La Tua Fiamma", "Tu Llama")}</p>
      <p class="name">${escapeHtml(name || T("The Seeker", "Il Cercatore", "El Buscador"))}</p>
      <p class="detail">${T("Born", "Nato", "Nacido")}: ${escapeHtml(birthDate || "—")}</p>
      <p class="detail">${T("Time", "Ora", "Hora")}: ${escapeHtml(birthTime || "—")}</p>
      <p class="detail">${T("Place", "Luogo", "Lugar")}: ${escapeHtml(birthPlace || "—")}</p>
    </div>
    <div class="person">
      <p class="label">${T("Their Flame", "La Sua Fiamma", "Su Llama")}</p>
      <p class="name">${escapeHtml(theirName || T("The Other", "L'Altro", "El Otro"))}</p>
      <p class="detail">${T("Born", "Nato", "Nacido")}: ${escapeHtml(theirBirthDate || "—")}</p>
      <p class="detail">${T("Time", "Ora", "Hora")}: ${escapeHtml(theirBirthTime || "—")}</p>
      <p class="detail">${T("Place", "Luogo", "Lugar")}: ${escapeHtml(theirBirthPlace || "—")}</p>
    </div>
  </div>
  <div class="reading-box">${escapeHtml(reading).replace(/\n/g, "<br>")}</div>
  ${chartHtml}
  ${interpHtml}
  <div class="footer">Lies Buster &middot; ${T("For entertainment purposes only", "Solo a scopo di intrattenimento", "Solo con fines de entretenimiento")}</div>
</body>
</html>`;

  // Inside the store app there is no popup to open: the shell prints the page.
  if (printHtml(html)) return;

  const printWindow = window.open("", "_blank", "width=800,height=600");
  if (!printWindow) {
    alert("Please allow popups to download your reading.");
    return;
  }
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => printWindow.print(), 300);
}