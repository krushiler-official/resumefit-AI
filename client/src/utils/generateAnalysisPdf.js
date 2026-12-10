import { jsPDF } from "jspdf";

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 18;
const CONTENT_W = PAGE_W - MARGIN * 2;

const COLOR = {
  violet: [109, 40, 217],
  dark: [25, 25, 50],
  slate: [100, 116, 139],
  light: [248, 249, 252],
  border: [226, 232, 240],
  emerald: [5, 150, 105],
  amber: [217, 119, 6],
  blue: [37, 99, 235],
  white: [255, 255, 255],
};

const STATUS_COLOR = {
  matched: COLOR.emerald,
  partial: COLOR.blue,
  missing: COLOR.amber,
};

const STATUS_LABEL = {
  matched: "Matched",
  partial: "Partial match",
  missing: "Missing evidence",
};

export function generateAnalysisPdf(analysis) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = MARGIN;
  let page = 1;

  function addPage() {
    doc.addPage();
    page++;
    y = MARGIN;
    drawPageNumber();
  }

  function drawPageNumber() {
    doc.setFontSize(8);
    doc.setTextColor(...COLOR.slate);
    doc.text(`Page ${page}`, PAGE_W - MARGIN, PAGE_H - 8, { align: "right" });
  }

  function ensureSpace(needed) {
    if (y + needed > PAGE_H - MARGIN) addPage();
  }

  function wrappedText(str, x, size, color, style = "normal", maxWidth = CONTENT_W) {
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.setFont("helvetica", style);
    const lines = doc.splitTextToSize(str, maxWidth);
    const lineH = size * 0.4;
    ensureSpace(lines.length * lineH + 2);
    doc.text(lines, x, y);
    y += lines.length * lineH + 2;
  }

  function sectionHeading(title) {
    ensureSpace(14);
    y += 4;
    doc.setFillColor(...COLOR.violet);
    doc.roundedRect(MARGIN, y - 5, CONTENT_W, 9, 2, 2, "F");
    doc.setFontSize(10);
    doc.setTextColor(...COLOR.white);
    doc.setFont("helvetica", "bold");
    doc.text(title, MARGIN + 4, y + 1);
    y += 8;
  }

  function pill(label, color, x, pillY) {
    const w = doc.getTextWidth(label) + 6;
    doc.setFillColor(color[0], color[1], color[2]);
    doc.roundedRect(x, pillY - 4, w, 6, 1.5, 1.5, "F");
    doc.setFontSize(7.5);
    doc.setTextColor(...COLOR.white);
    doc.setFont("helvetica", "bold");
    doc.text(label, x + 3, pillY);
    return w + 3;
  }

  function bulletList(items, color) {
    items.forEach((item) => {
      ensureSpace(8);
      doc.setFillColor(...color);
      doc.circle(MARGIN + 2, y - 1, 1, "F");
      wrappedText(item, MARGIN + 6, 9, COLOR.dark, "normal", CONTENT_W - 6);
    });
  }

  // Cover header
  doc.setFillColor(...COLOR.dark);
  doc.rect(0, 0, PAGE_W, 42, "F");

  doc.setFontSize(18);
  doc.setTextColor(...COLOR.white);
  doc.setFont("helvetica", "bold");
  doc.text("ResumeFit AI", MARGIN, 16);

  doc.setFontSize(10);
  doc.setTextColor(180, 180, 220);
  doc.setFont("helvetica", "normal");
  doc.text("Resume Analysis Report", MARGIN, 24);

  doc.setFontSize(8.5);
  doc.setTextColor(150, 150, 190);
  const dateStr = analysis.createdAt
    ? new Date(analysis.createdAt).toLocaleString()
    : "Date unavailable";
  doc.text(`Generated: ${dateStr}`, MARGIN, 32);
  doc.text(`File: ${analysis.fileName || "Unknown"}`, MARGIN, 38);

  y = 52;
  drawPageNumber();

  // Score banner
  doc.setFillColor(245, 243, 255);
  doc.roundedRect(MARGIN, y, CONTENT_W, 22, 3, 3, "F");

  doc.setFontSize(28);
  doc.setTextColor(...COLOR.violet);
  doc.setFont("helvetica", "bold");
  doc.text(`${analysis.score}%`, MARGIN + 8, y + 15);

  doc.setFontSize(10);
  doc.setTextColor(...COLOR.dark);
  doc.setFont("helvetica", "bold");
  doc.text("Overall Match Score", MARGIN + 30, y + 8);

  if (analysis.summary) {
    doc.setFontSize(8.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...COLOR.slate);
    const summaryLines = doc.splitTextToSize(analysis.summary, CONTENT_W - 35);
    doc.text(summaryLines, MARGIN + 30, y + 14);
  }

  y += 28;

  // Skill count pills
  const colW = CONTENT_W / 3;
  [
    { label: "Matched", count: analysis.matchedSkills?.length ?? 0, color: COLOR.emerald },
    { label: "Partial", count: analysis.partialMatches?.length ?? 0, color: COLOR.blue },
    { label: "Missing", count: analysis.missingSkills?.length ?? 0, color: COLOR.amber },
  ].forEach(({ label, count, color }, i) => {
    const x = MARGIN + i * colW;
    doc.setFillColor(...color);
    doc.roundedRect(x, y, colW - 2, 16, 2, 2, "F");
    doc.setFontSize(16);
    doc.setTextColor(...COLOR.white);
    doc.setFont("helvetica", "bold");
    doc.text(String(count), x + colW / 2 - 1, y + 9, { align: "center" });
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text(label, x + colW / 2 - 1, y + 14, { align: "center" });
  });

  y += 22;

  // Requirement breakdown
  if (analysis.requirements?.length) {
    sectionHeading("Job Requirement Breakdown");
    y += 2;

    analysis.requirements.forEach((item) => {
      ensureSpace(20);
      const statusColor = STATUS_COLOR[item.status] || COLOR.slate;
      const statusLabel = STATUS_LABEL[item.status] || item.status;

      doc.setFontSize(9.5);
      doc.setTextColor(...COLOR.dark);
      doc.setFont("helvetica", "bold");
      const reqLines = doc.splitTextToSize(item.requirement, CONTENT_W - 32);
      doc.text(reqLines, MARGIN, y);
      pill(statusLabel, statusColor, PAGE_W - MARGIN - 30, y);
      y += reqLines.length * 4 + 1;

      if (item.evidence) {
        doc.setFontSize(8.5);
        doc.setTextColor(...COLOR.slate);
        doc.setFont("helvetica", "italic");
        const evLines = doc.splitTextToSize(`Evidence: ${item.evidence}`, CONTENT_W - 4);
        ensureSpace(evLines.length * 3.5 + 2);
        doc.text(evLines, MARGIN + 2, y);
        y += evLines.length * 3.5 + 1;
      }

      if (item.explanation) {
        doc.setFontSize(8.5);
        doc.setTextColor(...COLOR.slate);
        doc.setFont("helvetica", "normal");
        const exLines = doc.splitTextToSize(item.explanation, CONTENT_W - 4);
        ensureSpace(exLines.length * 3.5 + 2);
        doc.text(exLines, MARGIN + 2, y);
        y += exLines.length * 3.5 + 1;
      }

      doc.setDrawColor(...COLOR.border);
      doc.line(MARGIN, y + 1, PAGE_W - MARGIN, y + 1);
      y += 5;
    });
  }

  // Strengths
  if (analysis.strengths?.length) {
    sectionHeading("Strengths");
    y += 2;
    bulletList(analysis.strengths, COLOR.emerald);
    y += 2;
  }

  // Improvement areas
  if (analysis.improvementAreas?.length) {
    sectionHeading("Areas to Improve");
    y += 2;
    bulletList(analysis.improvementAreas, COLOR.amber);
    y += 2;
  }

  // Suggestions
  if (analysis.suggestions?.length) {
    sectionHeading("Recommended Next Steps");
    y += 2;
    analysis.suggestions.forEach((item, i) => {
      ensureSpace(8);
      doc.setFontSize(9);
      doc.setTextColor(...COLOR.violet);
      doc.setFont("helvetica", "bold");
      doc.text(`${i + 1}.`, MARGIN, y);
      wrappedText(item, MARGIN + 6, 9, COLOR.dark, "normal", CONTENT_W - 6);
    });
    y += 2;
  }

  // Disclaimer
  if (analysis.disclaimer) {
    ensureSpace(16);
    y += 4;
    const disclaimerLines = doc.splitTextToSize(analysis.disclaimer, CONTENT_W - 8);
    doc.setFillColor(239, 246, 255);
    doc.roundedRect(MARGIN, y - 4, CONTENT_W, disclaimerLines.length * 4 + 8, 2, 2, "F");
    doc.setFontSize(8);
    doc.setTextColor(...COLOR.blue);
    doc.setFont("helvetica", "italic");
    doc.text(disclaimerLines, MARGIN + 4, y + 1);
  }

  // Save
  const safeName = (analysis.fileName || "report")
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-z0-9_-]/gi, "_")
    .slice(0, 40);
  const dateTag = analysis.createdAt
    ? new Date(analysis.createdAt).toISOString().slice(0, 10)
    : "report";

  doc.save(`resumefit-${safeName}-${dateTag}.pdf`);
}
