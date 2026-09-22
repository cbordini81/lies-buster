import { jsPDF } from "jspdf";
import { getVerdict } from "@/lib/deceptionAnalyzer";

export function downloadAnalysisPDF(originalText, result) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const maxWidth = pageWidth - margin * 2;
  let y = margin;
  const { truthful, label: verdictLabel } = getVerdict(result.deceit_score, result.truth_score);

  const ensureSpace = (needed) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Lies Buster — Analysis Report", margin, y);
  y += 22;

  // Date
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(120);
  doc.text(new Date().toLocaleString(), margin, y);
  y += 18;
  doc.setTextColor(0);

  // Verdict
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(truthful ? 4 : 190, truthful ? 120 : 30, truthful ? 80 : 50);
  doc.text(verdictLabel, margin, y);
  y += 18;
  doc.setTextColor(0);

  // Scores
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(`Truthful: ${result.truth_score}%    Deceitful: ${result.deceit_score}%`, margin, y);
  y += 15;
  doc.text(`Confidence: ${result.confidence}%    Indicators triggered: ${result.triggeredCount} of 60+`, margin, y);
  y += 18;

  // Summary
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Summary", margin, y);
  y += 14;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const summaryLines = doc.splitTextToSize(result.summary, maxWidth);
  summaryLines.forEach((line) => {
    ensureSpace(14);
    doc.text(line, margin, y);
    y += 12;
  });
  y += 14;

  // Analyzed text
  ensureSpace(20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Analyzed Text", margin, y);
  y += 14;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(80);
  const textLines = doc.splitTextToSize(originalText || "(no text provided)", maxWidth);
  textLines.forEach((line) => {
    ensureSpace(14);
    doc.text(line, margin, y);
    y += 12;
  });
  y += 14;
  doc.setTextColor(0);

  // Parameters
  ensureSpace(20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Parameter Breakdown", margin, y);
  y += 16;

  for (const p of result.parameters) {
    ensureSpace(28);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(p.triggered ? 190 : 4, p.triggered ? 30 : 120, p.triggered ? 50 : 80);
    const label = `${String(p.number).padStart(2, "0")}. ${p.name} — ${p.triggered ? "TRIGGERED" : "clear"}`;
    doc.text(label, margin, y);
    y += 12;
    doc.setTextColor(0);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const detailLines = doc.splitTextToSize(p.detail, maxWidth - 10);
    detailLines.forEach((line) => {
      ensureSpace(13);
      doc.text(line, margin + 10, y);
      y += 11;
    });
    y += 5;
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

  doc.save("lies-buster-analysis.pdf");
}