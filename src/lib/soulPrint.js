import { printHtml } from "@/lib/nativePrint";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

const escapeHtml = (str) =>
  String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Opens a print-friendly window from the rendered Soul results DOM.
// The interpretations are generated asynchronously inside child components,
// so we capture the live results container rather than reconstructing it.
export function printSoulReading({ name, birthDate, birthTime, birthPlace, resultsHtml, lang }) {
  const isIt = lang === "it";
  const isEs = lang === "es";
  const L = (it, es, en) => (isIt ? it : isEs ? es : en);
  const dateStr = new Date().toLocaleDateString(isIt ? "it-IT" : isEs ? "es-ES" : "en-US", {
    year: "numeric", month: "long", day: "numeric",
  });

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${L("Lettura dell'Anima", "Lectura del Alma", "Soul Reading")} — ${escapeHtml(name)}</title>
<style>
  @page { margin: 1.5cm; }
  body {
    font-family: ${SERIF};
    color: #2a2236;
    max-width: 720px;
    margin: 0 auto;
    padding: 22px;
    background: #f6f4fb;
  }
  .header {
    text-align: center;
    border-bottom: 2px solid #9a93b0;
    padding-bottom: 14px;
    margin-bottom: 22px;
  }
  .header h1 {
    font-size: 24px;
    margin: 0 0 4px;
    color: #2a2236;
    letter-spacing: 0.02em;
  }
  .header .subtitle {
    font-size: 12px;
    color: #6a5e7a;
    font-style: italic;
  }
  .birth {
    display: flex;
    justify-content: center;
    gap: 18px;
    flex-wrap: wrap;
    margin-bottom: 22px;
    font-size: 12px;
    color: #6a5e7a;
  }
  .birth span { white-space: nowrap; }
  .results > * { page-break-inside: avoid; }
  .results svg { max-width: 100% !important; height: auto !important; }
  .results table { width: 100%; border-collapse: collapse; font-size: 12px; }
  .results th, .results td { padding: 6px 8px; text-align: left; }
  .results h3 {
    font-size: 14px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #5a4a7a;
    margin: 0 0 8px;
  }
  .results p { font-size: 12.5px; line-height: 1.7; }
  .footer {
    text-align: center;
    font-size: 10px;
    color: #9a93b0;
    margin-top: 24px;
    border-top: 1px solid #d8d4e8;
    padding-top: 12px;
  }
  @media print {
    body { background: white; padding: 0; }
  }
</style>
</head>
<body>
  <div class="header">
    <h1>${L("✦ Lo Specchio dell'Anima ✦", "✦ El Espejo del Alma ✦", "✦ The Soul's Mirror ✦")}</h1>
    <p class="subtitle">${L("Lettura del Tema Draconico", "Lectura de la Carta Dracónica", "A Draconic Soul Reading")} &middot; ${dateStr}</p>
  </div>
  <div class="birth">
    <span><strong>${escapeHtml(name || L("Il Ricercatore", "El Buscador", "The Seeker"))}</strong></span>
    <span>${L("Nato il", "Nacido el", "Born")}: ${escapeHtml(birthDate || "—")}</span>
    <span>${L("Ora", "Hora", "Time")}: ${escapeHtml(birthTime || "—")}</span>
    <span>${L("Luogo", "Lugar", "Place")}: ${escapeHtml(birthPlace || "—")}</span>
  </div>
  <div class="results">
    ${resultsHtml}
  </div>
  <div class="footer">
    Lies Buster &middot; ${L("Solo a scopo di intrattenimento", "Solo con fines de entretenimiento", "For entertainment purposes only")}
  </div>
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