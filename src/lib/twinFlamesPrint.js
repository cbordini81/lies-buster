import { interpretKarmicAspects } from "@/lib/karmicAspects";
import { interpretCompositeAspects } from "@/lib/compositeAspects";
import { printHtml } from "@/lib/nativePrint";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

const escapeHtml = (str) =>
  String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const fmtPoints = (points) =>
  Object.entries(points).map(([n, p]) => `${n} in ${p.sign} (${p.degree}°)`).join(" &middot; ");

const ASPECT_GLYPH = { conjunction: "⚭", opposition: "☍", trine: "△", square: "◻", sextile: "✶" };

function aspectsLine(aspects) {
  if (!aspects || !aspects.length) return "";
  const major = aspects
    .filter((a) => ["conjunction", "opposition", "trine", "square", "sextile"].includes(a.aspect))
    .slice(0, 20);
  return major.map((a) => `${a.planetA} ${ASPECT_GLYPH[a.aspect] || "·"} ${a.planetB}`).join(" &middot; ");
}

function interpretationsHtml(interpreted, youName, themName) {
  if (!interpreted || !interpreted.length) return "";
  const directional = !!youName && !!themName;
  return interpreted
    .map(
      (it) => `
    <div class="interp">
      <p class="interp-label">${escapeHtml(it.label)} <span class="orb">orb ${it.orb}°</span></p>
      ${directional ? `<p class="interp-dir">(${escapeHtml(youName)}'s ${escapeHtml(it.planetA)} &rarr; ${escapeHtml(themName)}'s ${escapeHtml(it.planetB)})</p>` : ""}
      <p class="interp-text">${escapeHtml(it.text)}</p>
    </div>`
    )
    .join("");
}

export function printTwinFlamesReading({
  name, birthDate, birthTime, birthPlace,
  theirName, theirBirthDate, theirBirthTime, theirBirthPlace,
  reading, chartData, mode,
}) {
  const dateStr = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const modeLabel = mode === "composite" ? "Composite Chart" : "Karmic Synastry";

  let chartHtml = "";
  let interpHtml = "";

  if (chartData) {
    if (mode === "composite" && chartData.composite) {
      const c = chartData.composite;
      const housesLine = c.houses
        ? Object.entries(c.houses)
            .map(([h, lon]) => {
              const sign = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"][Math.floor(lon / 30) % 12];
              return `${h} ${sign} ${Math.round((lon % 30) * 100) / 100}°`;
            })
            .join(" &middot; ")
        : "";
      chartHtml = `
        <div class="chart-section">
          <h2>✦ The Composite Chart ✦</h2>
          <p class="sub-label">Planets</p>
          <p class="detail">${fmtPoints(c.planets)}</p>
          <p class="sub-label">Asteroids &amp; Karmic Bodies</p>
          <p class="detail">${fmtPoints(c.asteroids)}</p>
          <p class="sub-label">Angles</p>
          <p class="detail">${fmtPoints(c.angles)}</p>
          ${housesLine ? `<p class="sub-label">House Cusps (Porphyrius)</p><p class="detail">${housesLine}</p>` : ""}
          ${c.aspects && c.aspects.length ? `<p class="sub-label">Internal Aspects</p><p class="detail">${aspectsLine(c.aspects)}</p>` : ""}
        </div>`;
      interpHtml = `
        <div class="chart-section">
          <h2>✦ The Druid's Reading of the Aspects ✦</h2>
          ${interpretationsHtml(interpretCompositeAspects(c.aspects))}
        </div>`;
    } else if (chartData.you && chartData.them) {
      chartHtml = `
        <div class="chart-section">
          <h2>✦ The Karmic Chart Foundations ✦</h2>
          <div class="two-col">
            <div>
              <p class="label">${escapeHtml(name || "The Seeker")}</p>
              <p class="detail">${fmtPoints({ ...chartData.you.planets, ...chartData.you.asteroids, ...chartData.you.angles })}</p>
            </div>
            <div>
              <p class="label">${escapeHtml(theirName || "The Other")}</p>
              <p class="detail">${fmtPoints({ ...chartData.them.planets, ...chartData.them.asteroids, ...chartData.them.angles })}</p>
            </div>
          </div>
          ${chartData.karmicAspects && chartData.karmicAspects.length ? `<p class="sub-label">Cross-Chart Karmic Aspects</p><p class="detail">${aspectsLine(chartData.karmicAspects)}</p>` : ""}
        </div>`;
      interpHtml = `
        <div class="chart-section">
          <h2>✦ The Druid's Reading of the Karmic Aspects ✦</h2>
          ${interpretationsHtml(interpretKarmicAspects(chartData.karmicAspects), name || "You", theirName || "Them")}
        </div>`;
    }
  }

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Twin Flames — ${escapeHtml(name)} &amp; ${escapeHtml(theirName)}</title>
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
    <h1>✦ Twin Flames — ${escapeHtml(modeLabel)} ✦</h1>
    <p class="subtitle">A Karmic Reading &middot; ${dateStr}</p>
  </div>
  <div class="birth-details">
    <div class="person">
      <p class="label">Thy Flame</p>
      <p class="name">${escapeHtml(name || "The Seeker")}</p>
      <p class="detail">Born: ${escapeHtml(birthDate || "—")}</p>
      <p class="detail">Time: ${escapeHtml(birthTime || "—")}</p>
      <p class="detail">Place: ${escapeHtml(birthPlace || "—")}</p>
    </div>
    <div class="person">
      <p class="label">Their Flame</p>
      <p class="name">${escapeHtml(theirName || "The Other")}</p>
      <p class="detail">Born: ${escapeHtml(theirBirthDate || "—")}</p>
      <p class="detail">Time: ${escapeHtml(theirBirthTime || "—")}</p>
      <p class="detail">Place: ${escapeHtml(theirBirthPlace || "—")}</p>
    </div>
  </div>
  <div class="reading-box">${escapeHtml(reading).replace(/\n/g, "<br>")}</div>
  ${chartHtml}
  ${interpHtml}
  <div class="footer">Lies Buster &middot; For entertainment purposes only</div>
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