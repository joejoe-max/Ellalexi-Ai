const clean = value => String(value ?? "").replace(/\s+/g, " ").trim();
const PAGE = { width: 210, height: 297, left: 18, right: 192, bottom: 276 };
const INK = [42, 45, 39];
const MUTED = [111, 114, 103];
const OLIVE = [113, 122, 76];
const PALE = [245, 245, 237];
const LINE = [222, 224, 213];

function safe(value, fallback = "Not provided") {
  const result = clean(value);
  return result || fallback;
}

export async function downloadAnalysisReport({ analysis = {}, documents = [], legalReview = null, checklist = [] }) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  let y = 24;
  let pageHasContent = false;

  const setText = (size, style = "normal", color = INK) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
  };

  const newPage = () => {
    doc.addPage();
    y = 25;
    pageHasContent = false;
  };

  const ensureSpace = (height) => {
    if (y + height > PAGE.bottom) newPage();
  };

  const paragraph = (value, { size = 9.5, color = INK, style = "normal", indent = 0, gap = 2.2, leading = 4.7 } = {}) => {
    const text = clean(value);
    if (!text) return;
    setText(size, style, color);
    const lines = doc.splitTextToSize(text, PAGE.right - PAGE.left - indent);
    for (const line of lines) {
      ensureSpace(leading + gap);
      doc.text(line, PAGE.left + indent, y);
      y += leading;
      pageHasContent = true;
    }
    y += gap;
  };

  const label = (value, color = OLIVE) => {
    setText(7.5, "bold", color);
    ensureSpace(5);
    doc.text(clean(value).toUpperCase(), PAGE.left, y);
    y += 5;
  };

  const sectionHeading = (title, subtitle = "") => {
    ensureSpace(subtitle ? 17 : 12);
    y += 3;
    setText(15, "bold");
    doc.text(clean(title), PAGE.left, y);
    y += 6;
    if (subtitle) paragraph(subtitle, { size: 8.5, color: MUTED, gap: 2 });
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.25);
    doc.line(PAGE.left, y, PAGE.right, y);
    y += 6;
  };

  const field = (title, value, options = {}) => {
    if (!clean(value)) return;
    label(title, options.labelColor || MUTED);
    paragraph(value, { size: options.size || 9.2, color: options.color || INK, leading: 4.6, gap: 2 });
  };

  const bulletList = (items) => {
    for (const item of items || []) {
      if (!clean(item)) continue;
      paragraph("•  " + clean(item), { indent: 2, leading: 4.6, gap: 1.5 });
    }
  };

  const riskColor = level => {
    const key = String(level || "").toLowerCase();
    if (key === "high" || key === "critical") return [158, 71, 57];
    if (key === "medium" || key === "warning") return [157, 112, 43];
    if (key === "low") return [79, 117, 86];
    return MUTED;
  };

  const card = ({ title, risk, source, quote, fields = [] }) => {
    const startY = y;
    const titleLines = doc.splitTextToSize(clean(title || "Finding"), 145);
    const quoteLines = quote ? doc.splitTextToSize(clean(quote), 158) : [];
    const estimated = 13 + titleLines.length * 5 + (quoteLines.length ? 12 + quoteLines.length * 4.2 : 0) + fields.reduce((sum, item) => sum + (clean(item.value) ? Math.max(8, doc.splitTextToSize(clean(item.value), 158).length * 4.5 + 5) : 0), 0) + 8;
    if (y + Math.min(estimated, 90) > PAGE.bottom) newPage();

    const top = y - 3;
    doc.setFillColor(...PALE);
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.2);
    doc.roundedRect(PAGE.left, top, PAGE.right - PAGE.left, 12, 2, 2, "FD");
    setText(10.2, "bold");
    doc.text(titleLines, PAGE.left + 4, y + 2);
    if (risk) {
      const badge = String(risk).toUpperCase();
      setText(7, "bold", riskColor(risk));
      doc.text(badge, PAGE.right - 4, y + 2, { align: "right" });
    }
    y += Math.max(10, titleLines.length * 5 + 2);

    if (quote) {
      label("Original passage");
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(...LINE);
      const lines = doc.splitTextToSize("“" + clean(quote) + "”", PAGE.right - PAGE.left - 12);
      const quoteHeight = lines.length * 4.2 + 7;
      ensureSpace(quoteHeight + 2);
      doc.roundedRect(PAGE.left, y - 3, PAGE.right - PAGE.left, quoteHeight, 1.5, 1.5, "FD");
      setText(8.6, "italic", [74, 77, 69]);
      doc.text(lines, PAGE.left + 5, y + 1);
      y += quoteHeight + 2;
    }

    for (const item of fields) field(item.label, item.value);
    if (source) paragraph("Source: " + clean(source), { size: 7.5, color: MUTED, gap: 3 });
    y = Math.max(y, startY + 10) + 4;
  };

  // Branded opening page.
  setText(10, "bold", OLIVE);
  doc.text("ELLABRIEF", PAGE.left, y);
  setText(7.5, "normal", MUTED);
  doc.text("DOCUMENT INTELLIGENCE", PAGE.right, y, { align: "right" });
  y += 22;
  setText(9, "bold", OLIVE);
  doc.text("DOCUMENT REVIEW REPORT", PAGE.left, y);
  y += 12;
  setText(25, "bold");
  const reportTitle = doc.splitTextToSize("Review of " + safe(documents[0]?.name, "uploaded document"), 165);
  doc.text(reportTitle, PAGE.left, y);
  y += reportTitle.length * 10 + 5;
  doc.setDrawColor(...OLIVE);
  doc.setLineWidth(1.2);
  doc.line(PAGE.left, y, PAGE.left + 25, y);
  y += 12;
  paragraph("A structured explanation of the supplied document(s), key provisions and points that may need further attention.", { size: 10, color: MUTED, leading: 5.5, gap: 8 });
  label("Report details");
  field("Prepared", new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }));
  field("Documents reviewed", documents.map(item => item.name).filter(Boolean).join("\n"), { size: 9 });
  field("Document type", documents.map(item => item.type).filter(Boolean).join(", "));
  y += 5;
  doc.setFillColor(...PALE);
  doc.roundedRect(PAGE.left, y, PAGE.right - PAGE.left, 27, 2, 2, "F");
  y += 7;
  label("Purpose of this report");
  paragraph("This report organises the findings from EllaBrief's document analysis. It is intended to help readers understand the supplied text and identify matters they may wish to clarify.", { size: 8.5, leading: 4.4 });
  y += 5;
  paragraph("Important: This is AI-generated informational assistance, not legal advice, a legal opinion or a recommendation to sign or reject any document. Consult a qualified Nigerian legal practitioner before making important legal decisions.", { size: 8, color: MUTED, leading: 4.2 });

  // Executive summary.
  sectionHeading("Executive summary", "A concise overview of what the document appears to do and the main points surfaced by the review.");
  field("Document overview", analysis.documentOverview);
  field("Summary", analysis.executiveSummary);
  if (analysis.parties?.length) {
    sectionHeading("People and organisations");
    for (const party of analysis.parties) {
      card({ title: safe(party.name), source: party.source, fields: [{ label: "Role in the document", value: party.role }] });
    }
  }

  if (analysis.clauses?.length) {
    sectionHeading("Detailed clause review", "Each entry separates the source wording from EllaBrief's plain-language explanation.");
    for (const clause of analysis.clauses) {
      card({
        title: safe(clause.heading, "Key clause"),
        risk: clause.riskLevel,
        quote: clause.quote,
        source: [clause.documentName, clause.page && clause.page !== "not available" ? "page " + clause.page : ""].filter(Boolean).join(", "),
        fields: [
          { label: "What this clause means", value: clause.plainMeaning },
          { label: "How it works in practice", value: clause.practicalEffect },
          { label: "Who may benefit", value: clause.beneficiary },
          { label: "Potential consequences", value: clause.consequences },
          { label: "Potential benefits", value: (clause.benefits || []).join("; ") },
          { label: "Obligations or disadvantages", value: (clause.burdens || []).join("; ") },
          { label: "Terms explained", value: (clause.terminology || []).map(term => term.term + ": " + term.meaning + " " + term.effectInThisClause).join("\n") }
        ]
      });
    }
  }

  const simpleGroups = [
    ["Rights and obligations", analysis.rightsAndObligations, item => ({
      title: safe(item.party) + " — " + safe(item.kind),
      quote: item.quote,
      source: [item.documentName, item.page && item.page !== "not available" ? "page " + item.page : ""].filter(Boolean).join(", "),
      fields: [{ label: "Explanation", value: item.description }]
    })],
    ["Issues worth examining", analysis.risks, item => ({
      title: safe(item.title),
      risk: item.severity,
      quote: item.quote,
      source: [item.documentName, item.page && item.page !== "not available" ? "page " + item.page : ""].filter(Boolean).join(", "),
      fields: [{ label: "Why it matters", value: item.whyItMatters }, { label: "Who may be affected", value: item.whoAffected }, { label: "Possible next step", value: item.suggestedNextStep }]
    })],
    ["Money and financial terms", analysis.moneyMatters, item => ({
      title: safe(item.item),
      quote: item.quote,
      source: [item.documentName, item.page && item.page !== "not available" ? "page " + item.page : ""].filter(Boolean).join(", "),
      fields: [{ label: "Amount and frequency", value: [item.amount, item.frequency].filter(Boolean).join(" · ") }, { label: "Additional details", value: item.notes }]
    })],
    ["Protections to consider", analysis.missingProtections, item => ({
      title: safe(item.protection),
      fields: [{ label: "Why it matters", value: item.whyItMatters }, { label: "Context", value: item.scope }]
    })],
    ["Questions worth asking", analysis.questions, item => ({
      title: safe(item.question),
      source: [item.documentName, item.page && item.page !== "not available" ? "page " + item.page : ""].filter(Boolean).join(", "),
      fields: [{ label: "Why ask this", value: item.reason }]
    })],
    ["Across your documents", analysis.crossDocumentFindings, item => ({
      title: safe(item.finding),
      source: (item.documents || []).join(", "),
      fields: [{ label: "Why it matters", value: item.significance }]
    })]
  ];

  for (const [title, items, format] of simpleGroups) {
    if (!items?.length) continue;
    sectionHeading(title);
    for (const item of items) card(format(item));
  }

  if (checklist.length) {
    sectionHeading("Before you sign — discussion checklist", "A practical list of points to clarify. This is not legal clearance.");
    checklist.forEach(item => card({
      title: safe(item.title),
      source: item.source,
      fields: [{ label: safe(item.category, "Discussion point"), value: item.detail }]
    }));
  }

  const legal = legalReview?.result || legalReview;
  if (legal?.findings?.length) {
    sectionHeading("Nigerian legal source review", "Source-assisted information. Check the cited material and confirm its current application with a qualified practitioner.");
    field("Overview", legal.summary);
    for (const finding of legal.findings) {
      card({
        title: safe(finding.topic, "Legal point"),
        fields: [
          { label: "Document position", value: finding.documentPosition },
          { label: "Legal position", value: finding.legalPosition },
          { label: "Status", value: finding.effectiveStatus },
          { label: "Caveat", value: finding.caveat },
          { label: "Sources", value: (finding.citations || []).map(citation => [citation.authority, citation.year, citation.provisionVerified && citation.provision, citation.publisher, citation.url].filter(Boolean).join(" · ")).join("\n") }
        ]
      });
    }
  }

  if (analysis.limitations?.length || legal?.limitations?.length) {
    sectionHeading("Scope and limitations");
    bulletList([...(analysis.limitations || []), ...(legal?.limitations || [])]);
  }

  sectionHeading("Important notice");
  paragraph("This report is an AI-generated explanation of the supplied documents and any sources identified in the review. It does not establish whether a document or clause is valid, enforceable or compliant with Nigerian law. It is not legal advice and does not recommend whether to sign. Always check the original document and consult a qualified Nigerian legal practitioner for advice on your circumstances.", { size: 9, leading: 5 });

  // Apply consistent identity to every page, including pages created by overflow.
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    if (page > 1) {
      doc.setDrawColor(...LINE);
      doc.setLineWidth(0.2);
      doc.line(PAGE.left, 16, PAGE.right, 16);
      setText(7.5, "bold", OLIVE);
      doc.text("ELLABRIEF", PAGE.left, 12);
      setText(7, "normal", MUTED);
      doc.text("DOCUMENT REVIEW REPORT", PAGE.right, 12, { align: "right" });
    }
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.2);
    doc.line(PAGE.left, 283, PAGE.right, 283);
    setText(7, "normal", MUTED);
    doc.text("Prepared with EllaBrief · Informational document analysis, not legal advice", PAGE.left, 289);
    doc.text(page + " / " + pageCount, PAGE.right, 289, { align: "right" });
  }

  const base = (documents[0]?.name || "document-review").replace(/\.[^.]+$/, "").replace(/[^a-z0-9-_]+/gi, "-").replace(/^-|-$/g, "").slice(0, 50) || "document-review";
  doc.save("ellabrief-" + base + "-review.pdf");
}
