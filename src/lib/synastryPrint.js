import { generateMysticalSummary } from "@/lib/synastryInterpretations";
import { printHtml } from "@/lib/nativePrint";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

const ordinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
};

const escapeHtml = (str) =>
  String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function renderLines(lines, directional, youName, themName) {
  return lines.map((item) => `
      <div class="interp-entry">
        <p class="interp-label">${escapeHtml(item.label)}</p>
        ${directional && item.planetA ? `<p class="interp-dir">(${escapeHtml(youName)}'s ${escapeHtml(item.planetA)} &rarr; ${escapeHtml(themName)}'s ${escapeHtml(item.planetB)})</p>` : ""}
        <p class="interp-text">${escapeHtml(item.interpretation)}</p>
      </div>`).join("");
}

export function printSynastryReading({
  name, birthDate, birthTime, birthPlace,
  theirName, theirBirthDate, theirBirthTime, theirBirthPlace,
  reading, chartData,
}) {
  const dateStr = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const youName = name || "You";
  const themName = theirName || "Them";

  let chartHtml = "";
  let mysticalHtml = "";
  if (chartData) {
    const { you, them } = chartData;
    const fmtPlanets = (planets) =>
      Object.entries(planets).map(([n, p]) => `${n} in ${p.sign}`).join(", ");

    chartHtml = `
      <div class="chart-section">
        <h2>✦ The Chart Foundations ✦</h2>
        <div class="two-col">
          <div>
            <p class="label">${escapeHtml(you.name)}</p>
            <p class="chart-line">☉ ${you.sunSign} &middot; ↑ ${you.risingSign}</p>
            <p class="detail">${fmtPlanets(you.planets)}</p>
          </div>
          <div>
            <p class="label">${escapeHtml(them.name)}</p>
            <p class="chart-line">☉ ${them.sunSign} &middot; ↑ ${them.risingSign}</p>
            <p class="detail">${fmtPlanets(them.planets)}</p>
          </div>
        </div>
      </div>`;

    const summary = generateMysticalSummary(chartData);
    if (summary) {
      const { aspectLines, nodeVertexLines, yourOverlays, theirOverlays } = summary;
      mysticalHtml = `
        <div class="chart-section">
          <h2>✦ The Celestial Dialogue ✦</h2>
          ${aspectLines.length > 0 ? `
          <div class="interp-section">
            <p class="section-title">The Aspects Between You</p>
            ${renderLines(aspectLines, true, youName, themName)}
          </div>` : ""}
          ${nodeVertexLines.length > 0 ? `
          <div class="interp-section">
            <p class="section-title">Destiny's Threads — Nodes &amp; Vertex</p>
            ${renderLines(nodeVertexLines, true, youName, themName)}
          </div>` : ""}
          ${yourOverlays.length > 0 ? `
          <div class="interp-section">
            <p class="section-title">Thy Light in Their Houses</p>
            ${renderLines(yourOverlays, false, youName, themName)}
          </div>` : ""}
          ${theirOverlays.length > 0 ? `
          <div class="interp-section">
            <p class="section-title">Their Light in Thy Houses</p>
            ${renderLines(theirOverlays, false, youName, themName)}
          </div>` : ""}
        </div>`;
    }
  }

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Synastry Reading — ${escapeHtml(name)} &amp; ${escapeHtml(theirName)}</title>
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
    display: flex;
    justify-content: space-between;
    margin-bottom: 24px;
    gap: 20px;
  }
  .birth-details .person { flex: 1; }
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
  .two-col {
    display: flex;
    gap: 20px;
    margin-bottom: 12px;
  }
  .two-col > div { flex: 1; }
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
  .sub-section { margin-bottom: 12px; }
  .detail {
    font-size: 11px;
    color: #6b5a45;
    line-height: 1.6;
  }
  .interp-section { margin-bottom: 20px; }
  .interp-section:last-child { margin-bottom: 0; }
  .section-title {
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: #6b5a45;
    text-align: center;
    margin-bottom: 14px;
    font-weight: 600;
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
  .interp-dir {
    font-size: 10px;
    font-style: italic;
    color: #6b5a45;
    margin-bottom: 4px;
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
    <h1>✦ The Astrologer's Reckoning ✦</h1>
    <p class="subtitle">A Synastry Reading &middot; ${dateStr}</p>
  </div>

  <div class="birth-details">
    <div class="person">
      <p class="label">Thy Stars</p>
      <p class="name">${escapeHtml(name || "The Seeker")}</p>
      <p class="detail">Born: ${escapeHtml(birthDate || "—")}</p>
      <p class="detail">Time: ${escapeHtml(birthTime || "—")}</p>
      <p class="detail">Place: ${escapeHtml(birthPlace || "—")}</p>
    </div>
    <div class="person">
      <p class="label">Their Stars</p>
      <p class="name">${escapeHtml(theirName || "The Other")}</p>
      <p class="detail">Born: ${escapeHtml(theirBirthDate || "—")}</p>
      <p class="detail">Time: ${escapeHtml(theirBirthTime || "—")}</p>
      <p class="detail">Place: ${escapeHtml(theirBirthPlace || "—")}</p>
    </div>
  </div>

  <div class="reading-box">
    ${escapeHtml(reading).replace(/\n/g, "<br>")}
  </div>

  ${chartHtml}

  ${mysticalHtml}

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