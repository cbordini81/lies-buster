import { getVerdict } from "@/lib/deceptionAnalyzer";
import { fetchExpertOpinion, fetchWhyVerdict } from "@/lib/expertOpinion";
import { translate } from "@/lib/i18n/translations";

export async function downloadAnalysisPDF(originalText, result, subjectName, lang) {
  const t = (key, vars) => translate(lang, key, vars);
  // Loaded on the first download, not when the results screen opens.
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const maxWidth = pageWidth - margin * 2;
  let y = margin;
  const { label: verdictLabel } = getVerdict(result.deceit_score, result.truth_score, lang);

  const ensureSpace = (needed) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const writeWrapped = (text, size, color, lineGap) => {
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxWidth);
    lines.forEach((line) => {
      ensureSpace(lineGap);
      doc.text(line, margin, y);
      y += lineGap;
    });
  };

  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(0);
  doc.text("Lies Buster — Expert Report", margin, y);
  y += 22;

  // Date
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(120);
  doc.text(new Date().toLocaleString(), margin, y);
  y += 18;
  doc.setTextColor(0);

  // Verdict line
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(60);
  doc.text(`${t("results.assessment")}: ${verdictLabel}`, margin, y);
  y += 22;

  // --- Expert Opinion ---
  // A refused or failed call leaves the section out entirely; the report never
  // fills it with locally written text.
  const opinion = await fetchExpertOpinion(result, subjectName, lang);
  if (opinion) {
    ensureSpace(30);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(180, 120, 20);
    doc.text(t("expert.label"), margin, y);
    y += 18;
    writeWrapped(opinion, 10, [60, 60, 60], 13);
    y += 16;
  }

  // --- Why this verdict ---
  ensureSpace(30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(60);
  doc.text(t("why.title"), margin, y);
  y += 18;

  const whyData = await fetchWhyVerdict({ ...result, text: originalText }, lang);
  if (whyData?.explanation) {
    writeWrapped(whyData.explanation, 10, [60, 60, 60], 13);
    y += 10;
  }
  if (Array.isArray(whyData?.keyReasons) && whyData.keyReasons.length > 0) {
    ensureSpace(20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(180, 120, 20);
    doc.text(t("why.keyReasons"), margin, y);
    y += 15;
    whyData.keyReasons.forEach((r) => {
      const lines = doc.splitTextToSize(`• ${r}`, maxWidth - 6);
      lines.forEach((line, i) => {
        ensureSpace(13);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(80);
        doc.text(line, margin + 6, y);
        y += 13;
      });
      y += 3;
    });
  }

  // Footer disclaimer on last page
  ensureSpace(40);
  y = pageHeight - margin - 24;
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.setTextColor(140);
  const disclaimer = "Lies Buster provides a linguistic analysis for informational purposes only. It is not a lie detector and should not be used as evidence in legal, employment, or personal decisions.";
  const discLines = doc.splitTextToSize(disclaimer, maxWidth);
  doc.text(discLines, margin, y);

  doc.save("lies-buster-report.pdf");
}