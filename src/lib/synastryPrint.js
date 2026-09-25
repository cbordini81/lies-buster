const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

const ordinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
};

const escapeHtml = (str) =>
  String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function printSynastryReading({
  name, birthDate, birthTime, birthPlace,
  theirName, theirBirthDate, theirBirthTime, theirBirthPlace,
  reading, chartData,
}) {
  const dateStr = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  let chartHtml = "";
  if (chartData) {
    const { you, them, aspects, overlaysYouToThem, overlaysThemToYou } = chartData;
    const topAspects = [...aspects].sort((a, b) => a.orb - b.orb).slice(0, 6);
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
        ${topAspects.length > 0 ? `
        <div class="sub-section">
          <p class="sub-label">Celestial Aspects</p>
          <p class="detail">${topAspects.map((a) => `${a.planetA} ${a.aspect} ${a.planetB} (${escapeHtml(name || "You")} &rarr; ${escapeHtml(theirName || "Them")})`).join(" &middot; ")}</p>
        </div>` : ""}
        <div class="two-col">
          <div>
            <p class="sub-label">${escapeHtml(you.name)} → ${escapeHtml(them.name)}'s houses</p>
            <p class="detail">${overlaysYouToThem.map((o) => `${o.planet} → ${o.house}${ordinal(o.house)}`).join(" &middot; ")}</p>
          </div>
          <div>
            <p class="sub-label">${escapeHtml(them.name)} → ${escapeHtml(you.name)}'s houses</p>
            <p class="detail">${overlaysThemToYou.map((o) => `${o.planet} → ${o.house}${ordinal(o.house)}`).join(" &middot; ")}</p>
          </div>
        </div>
      </div>`;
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

  <div class="footer">
    Lies Buster &middot; For entertainment purposes only
  </div>
</body>
</html>`;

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