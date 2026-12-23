const clean = value => String(value ?? "").replace(/\\s+/g, " ").trim();
const PAGE = { width: 210, height: 297, left: 19, right: 191, bottom: 274 };
const C = {
  ink: [48, 48, 39], muted: [113, 112, 98], olive: [112, 119, 73],
  oliveDark: [69, 76, 48], cream: [248, 247, 240], pale: [239, 239, 225],
  line: [220, 220, 207], white: [255, 255, 252],
  red: [158, 75, 61], amber: [164, 119, 53], green: [78, 116, 83]
};
const safe = (value, fallback = "Not provided") => clean(value) || fallback;
const riskColor = level => {
  const value = String(level || "").toLowerCase();
  if (value.includes("critical") || value.includes("high")) return C.red;
  if (value.includes("medium") || value.includes("warning")) return C.amber;
  if (value.includes("low")) return C.green;
  return C.olive;
};

export async function downloadAnalysisReport({ analysis = {}, documents = [], legalReview = null, checklist = [] }) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  let y = 25;
  const text = (value, size = 9, style = "normal", color = C.ink) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.text(String(value), PAGE.left, y);
  };
  const set = (size = 9, style = "normal", color = C.ink) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
  };
  const addPage = () => { doc.addPage(); y = 25; };
  const ensure = height => { if (y + height > PAGE.bottom) addPage(); };
  const paragraph = (value, opts = {}) => {
    const valueText = clean(value);
    if (!valueText) return;
    const { size = 9, style = "normal", color = C.ink, indent = 0, leading = 4.6, gap = 2 } = opts;
    set(size, style, color);
    const lines = doc.splitTextToSize(valueText, PAGE.right - PAGE.left - indent);
    for (const line of lines) {
      ensure(leading + 1);
      doc.text(line, PAGE.left + indent, y);
      y += leading;
    }
    y += gap;
  };
  const eyebrow = (value, color = C.olive) => {
    ensure(7);
    set(7.2, "bold", color);
    doc.text(clean(value).toUpperCase(), PAGE.left, y);
    y += 5;
  };
  const section = (title, subtitle = "", accent = C.olive) => {
    ensure(subtitle ? 23 : 16);
    y += 4;
    set(16, "bold", accent);
    doc.text(clean(title), PAGE.left, y);
    y += 6;
    if (subtitle) paragraph(subtitle, { size: 8.4, color: C.muted, leading: 4.2, gap: 2 });
    doc.setDrawColor(...C.line);
    doc.setLineWidth(0.25);
    doc.line(PAGE.left, y, PAGE.right, y);
    y += 7;
  };
  const field = (label, value, opts = {}) => {
    if (!clean(value)) return;
    ensure(12);
    set(7.1, "bold", opts.labelColor || C.olive);
    doc.text(clean(label).toUpperCase(), PAGE.left, y);
    y += 4.3;
    paragraph(value, { size: opts.size || 9, color: opts.color || C.ink, leading: 4.6, gap: 2 });
  };
  const passage = quote => {
    if (!clean(quote)) return;
    const lines = doc.splitTextToSize("“" + clean(quote) + "”", PAGE.right - PAGE.left - 14);
    const height = lines.length * 4.1 + 8;
    ensure(Math.min(height, 45) + 4);
    doc.setFillColor(...C.cream);
    doc.setDrawColor(...C.line);
    doc.roundedRect(PAGE.left, y - 2, PAGE.right - PAGE.left, height, 2, 2, "FD");
    set(8.2, "italic", [75, 76, 66]);
    doc.text(lines, PAGE.left + 7, y + 3);
    y += height + 4;
  };
  const sourceLine = source => {
    if (!clean(source)) return;
    paragraph("SOURCE  ·  " + source, { size: 7.1, color: C.muted, leading: 3.8, gap: 2 });
  };
  const card = ({ number, title, risk, quote, source, fields = [], accent = C.olive }) => {
    const titleLines = doc.splitTextToSize(clean(title || "Finding"), 132);
    const headerHeight = Math.max(13, titleLines.length * 4.8 + 7);
    ensure(headerHeight + 16);
    doc.setFillColor(...C.pale);
    doc.roundedRect(PAGE.left, y - 4, PAGE.right - PAGE.left, headerHeight, 2, 2, "F");
    doc.setFillColor(...accent);
    doc.roundedRect(PAGE.left, y - 4, 2.2, headerHeight, 1, 1, "F");
    set(7.3, "bold", accent);
    if (number) doc.text(String(number).padStart(2, "0"), PAGE.left + 6, y + 1);
    set(10.2, "bold", C.ink);
    doc.text(titleLines, PAGE.left + (number ? 17 : 7), y + 1);
    if (risk) {
      const badge = String(risk).toUpperCase();
      set(6.5, "bold", riskColor(risk));
      doc.text(badge, PAGE.right - 5, y + 1, { align: "right" });
    }
    y += headerHeight + 3;
    passage(quote);
    for (const item of fields) field(item.label, item.value);
    sourceLine(source);
    y += 5;
  };

  // Dedicated cover page: no analysis text is allowed to crowd this layout.
  doc.setFillColor(...C.cream);
  doc.rect(0, 0, PAGE.width, PAGE.height, "F");
  doc.setFillColor(...C.oliveDark);
  doc.rect(0, 0, PAGE.width, 7, "F");
  doc.setDrawColor(213, 215, 194);
  doc.setLineWidth(0.45);
  doc.roundedRect(11, 14, 188, 269, 5, 5, "S");
  doc.setFillColor(...C.pale);
  doc.circle(184, 43, 31, "F");
  doc.setFillColor(231, 232, 213);
  doc.circle(22, 247, 38, "F");
  doc.setDrawColor(...C.olive);
  doc.setLineWidth(0.8);
  doc.circle(184, 43, 21, "S");
  doc.setFillColor(...C.olive);
  doc.circle(184, 43, 2.2, "F");

  set(11, "bold", C.oliveDark);
  doc.text("ELLA", 105, 39, { align: "center" });
  set(11, "bold", C.oliveDark);
  doc.text("BRIEF", 105, 45, { align: "center" });
  doc.setDrawColor(...C.olive);
  doc.setLineWidth(0.7);
  doc.line(85, 54, 125, 54);
  set(8, "bold", C.olive);
  doc.text("DOCUMENT REVIEW", 105, 70, { align: "center" });
  set(25, "bold", C.oliveDark);
  doc.text("A CLOSER LOOK", 105, 84, { align: "center" });
  set(25, "bold", C.oliveDark);
  doc.text("AT YOUR DOCUMENT", 105, 95, { align: "center" });
  set(9, "normal", C.muted);
  doc.text("A structured review of the words, obligations and", 105, 108, { align: "center" });
  doc.text("important details contained in the uploaded file.", 105, 114, { align: "center" });

  doc.setFillColor(...C.white);
  doc.setDrawColor(...C.line);
  doc.roundedRect(27, 133, 156, 65, 3, 3, "FD");
  set(7.2, "bold", C.olive);
  doc.text("DOCUMENT UNDER REVIEW", 105, 147, { align: "center" });
  const originalName = safe(documents[0]?.name, "Uploaded document").replace(/\\.[^.]+$/, "");
  const shortName = originalName
    .replace(/[_-]+/g, " ")
    .replace(/\\s+/g, " ")
    .trim()
    .split(" ")
    .slice(0, 7)
    .join(" ")
    .slice(0, 46)
    .trim() || "Uploaded document";
  const titleLines = doc.splitTextToSize("Brief Report on " + shortName, 137);
  set(titleLines.length > 2 ? 13 : 16, "bold", C.oliveDark);
  doc.text(titleLines, 105, 161, { align: "center" });
  set(8, "normal", C.muted);
  const detail = documents.length > 1 ? documents.length + " documents included in this review" : (documents[0]?.type || "Document review");
  doc.text(detail, 105, Math.min(185, 163 + titleLines.length * 6), { align: "center" });

  set(7.3, "bold", C.olive);
  doc.text("PREPARED WITH ELLABRIEF", 105, 222, { align: "center" });
  set(8.5, "normal", C.muted);
  doc.text("Understand before you agree.", 105, 230, { align: "center" });
  doc.setDrawColor(...C.line);
  doc.line(55, 244, 155, 244);
  set(7.2, "normal", C.muted);
  doc.text("GENERATED " + new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }).toUpperCase(), 105, 254, { align: "center" });
  set(7, "normal", C.muted);
  doc.text("AI-GENERATED INFORMATIONAL ASSISTANCE · NOT LEGAL ADVICE", 105, 267, { align: "center" });

  // Report body starts on a fresh page.
  addPage();
  eyebrow("ELLA BRIEF  /  DOCUMENT INTELLIGENCE");
  section("Executive summary", "A concise overview of what the supplied document appears to do and the main points surfaced by the review.");
  field("Document overview", analysis.documentOverview);
  field("Summary", analysis.executiveSummary);

  if (analysis.parties?.length) {
    section("People and organisations", "The individuals and organisations named in the document, and the roles attributed to them.", C.olive);
    analysis.parties.forEach((item, index) => card({
      number: index + 1, title: safe(item.name), source: item.source,
      fields: [{ label: "Role in the document", value: item.role }]
    }));
  }

  if (analysis.clauses?.length) {
    section("Clause-by-clause review", "The clause headings below follow the contents of your document. Each review separates the original wording from its plain-language meaning.", C.oliveDark);
    analysis.clauses.forEach((item, index) => card({
      number: index + 1,
      title: safe(item.heading, "Key clause"),
      risk: item.riskLevel,
      quote: item.quote,
      source: [item.documentName, item.page && item.page !== "not available" ? "page " + item.page : ""].filter(Boolean).join(", "),
      accent: riskColor(item.riskLevel),
      fields: [
        { label: "What this clause means", value: item.plainMeaning },
        { label: "How it works in practice", value: item.practicalEffect },
        { label: "Who may benefit", value: item.beneficiary },
        { label: "Potential consequences", value: item.consequences },
        { label: "Potential benefits", value: (item.benefits || []).join("; ") },
        { label: "Obligations or disadvantages", value: (item.burdens || []).join("; ") },
        { label: "Terms explained", value: (item.terminology || []).map(term => term.term + ": " + term.meaning + " " + term.effectInThisClause).join("\\n") }
      ]
    }));
  }

  const groups = [
    ["Rights and obligations", analysis.rightsAndObligations, item => ({
      title: safe(item.party) + " — " + safe(item.kind), quote: item.quote,
      source: [item.documentName, item.page && item.page !== "not available" ? "page " + item.page : ""].filter(Boolean).join(", "),
      fields: [{ label: "Explanation", value: item.description }]
    })],
    ["Issues that may need attention", analysis.risks, item => ({
      title: safe(item.title), risk: item.severity, quote: item.quote,
      source: [item.documentName, item.page && item.page !== "not available" ? "page " + item.page : ""].filter(Boolean).join(", "),
      accent: riskColor(item.severity),
      fields: [{ label: "Why it matters", value: item.whyItMatters }, { label: "Who may be affected", value: item.whoAffected }, { label: "Possible next step", value: item.suggestedNextStep }]
    })],
    ["Money and financial terms", analysis.moneyMatters, item => ({
      title: safe(item.item), quote: item.quote,
      source: [item.documentName, item.page && item.page !== "not available" ? "page " + item.page : ""].filter(Boolean).join(", "),
      fields: [{ label: "Amount and frequency", value: [item.amount, item.frequency].filter(Boolean).join(" · ") }, { label: "Additional details", value: item.notes }]
    })],
    ["Protections to consider", analysis.missingProtections, item => ({
      title: safe(item.protection), fields: [{ label: "Why it matters", value: item.whyItMatters }, { label: "Context", value: item.scope }]
    })],
    ["Questions worth asking", analysis.questions, item => ({
      title: safe(item.question), source: [item.documentName, item.page && item.page !== "not available" ? "page " + item.page : ""].filter(Boolean).join(", "),
      fields: [{ label: "Why ask this", value: item.reason }]
    })],
    ["Findings across documents", analysis.crossDocumentFindings, item => ({
      title: safe(item.finding), source: (item.documents || []).join(", "),
      fields: [{ label: "Why it matters", value: item.significance }]
    })]
  ];
  for (const [title, items, format] of groups) {
    if (!items?.length) continue;
    section(title);
    items.forEach((item, index) => card({ number: index + 1, ...format(item) }));
  }

  if (checklist.length) {
    section("Before you sign — discussion checklist", "Points to clarify before making a decision. This checklist is not legal clearance.");
    checklist.forEach((item, index) => card({
      number: index + 1, title: safe(item.title), source: item.source,
      fields: [{ label: safe(item.category, "Discussion point"), value: item.detail }]
    }));
  }

  const legal = legalReview?.result || legalReview;
  if (legal?.findings?.length) {
    section("Nigerian legal source review", "Source-assisted information. Confirm the current law and its application to your circumstances with a qualified practitioner.", C.oliveDark);
    field("Overview", legal.summary);
    legal.findings.forEach((item, index) => card({
      number: index + 1, title: safe(item.topic, "Legal point"),
      fields: [
        { label: "Document position", value: item.documentPosition },
        { label: "Legal position", value: item.legalPosition },
        { label: "Status", value: item.effectiveStatus },
        { label: "Caveat", value: item.caveat },
        { label: "Sources", value: (item.citations || []).map(citation => [citation.authority, citation.year, citation.provisionVerified && citation.provision, citation.publisher, citation.url].filter(Boolean).join(" · ")).join("\\n") }
      ]
    }));
  }

  if (analysis.limitations?.length || legal?.limitations?.length) {
    section("Scope and limitations");
    [...(analysis.limitations || []), ...(legal?.limitations || [])].forEach((item, index) => card({ number: index + 1, title: "Review limitation", fields: [{ label: "Details", value: item }] }));
  }

  section("Important notice");
  paragraph("This report is an AI-generated explanation of the supplied documents and any sources identified in the review. It does not establish whether a document or clause is valid, enforceable or compliant with Nigerian law. It is not legal advice and does not recommend whether to sign. Always check the original document and consult a qualified Nigerian legal practitioner for advice on your circumstances.", { size: 9, leading: 5 });

  // Apply a restrained, consistent identity to every page, including overflow pages.
  const pageCount = doc.getNumberOfPages();
  for (let page = 2; page <= pageCount; page++) {
    doc.setPage(page);
    doc.setDrawColor(...C.line);
    doc.setLineWidth(0.25);
    doc.line(PAGE.left, 17, PAGE.right, 17);
    set(7.5, "bold", C.oliveDark);
    doc.text("ELLABRIEF", PAGE.left, 12);
    set(7, "normal", C.muted);
    doc.text("DOCUMENT REVIEW", PAGE.right, 12, { align: "right" });
    doc.line(PAGE.left, 283, PAGE.right, 283);
    doc.text("Prepared with EllaBrief  ·  Informational assistance, not legal advice", PAGE.left, 289);
    doc.text(page + " / " + pageCount, PAGE.right, 289, { align: "right" });
  }

  const downloadName = shortName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 42) || "document";
  doc.save("EllaBrief - Brief Report on " + downloadName + ".pdf");
}
