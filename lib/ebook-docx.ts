// Rakit naskah ebook (markdown per bab) + cover jadi file .docx.
import { AlignmentType, Document, HeadingLevel, ImageRun, Packer, PageBreak, Paragraph, TextRun, TableOfContents } from "docx";

function runs(text: string) {
  const out: TextRun[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index! > last) out.push(new TextRun(text.slice(last, m.index)));
    const t = m[0];
    out.push(t.startsWith("**") ? new TextRun({ text: t.slice(2, -2), bold: true }) : new TextRun({ text: t.slice(1, -1), italics: true }));
    last = m.index! + t.length;
  }
  if (last < text.length) out.push(new TextRun(text.slice(last)));
  return out;
}

function mdToParagraphs(md: string) {
  const ps: Paragraph[] = [];
  for (const raw of md.split("\n")) {
    const l = raw.trimEnd();
    if (!l.trim()) continue;
    if (/^\|?\s*-{3,}/.test(l.replace(/[|:\s]/g, "-").slice(0, 3)) && /^[|\s:-]+$/.test(l)) continue;
    let m;
    if ((m = l.match(/^# (.*)/))) ps.push(new Paragraph({ text: m[1], heading: HeadingLevel.HEADING_1, pageBreakBefore: true }));
    else if ((m = l.match(/^## (.*)/))) ps.push(new Paragraph({ text: m[1], heading: HeadingLevel.HEADING_2 }));
    else if ((m = l.match(/^###+ (.*)/))) ps.push(new Paragraph({ text: m[1], heading: HeadingLevel.HEADING_3 }));
    else if ((m = l.match(/^\s*[-*] \[ \] (.*)/))) ps.push(new Paragraph({ children: [new TextRun("☐ "), ...runs(m[1])] }));
    else if ((m = l.match(/^\s*[-*] (.*)/))) ps.push(new Paragraph({ children: runs(m[1]), bullet: { level: 0 } }));
    else if ((m = l.match(/^\s*\d+[.)] (.*)/))) ps.push(new Paragraph({ children: runs(l.trim()) }));
    else if ((m = l.match(/^>\s*\[!([A-Za-z ]+)\]\s*(.*)/))) ps.push(new Paragraph({ spacing: { before: 200 }, indent: { left: 400 }, children: [new TextRun({ text: m[1].toUpperCase() + (m[2] ? `: ${m[2]}` : ""), bold: true, color: "E8590D" })] }));
    else if (/^(\\pagebreak|<!--\s*pagebreak\s*-->)$/i.test(l.trim())) ps.push(new Paragraph({ children: [new PageBreak()] }));
    else if ((m = l.match(/^\[GARIS:\s*(\d+)\]$/i))) for (let k = 0; k < Math.min(30, Number(m[1])); k++) ps.push(new Paragraph({ text: "_".repeat(70) }));
    else if ((m = l.match(/^> ?(.*)/))) ps.push(new Paragraph({ children: [new TextRun({ text: m[1], italics: true })], indent: { left: 400 } }));
    else if (l.startsWith("|")) ps.push(new Paragraph({ children: [new TextRun(l.split("|").map((c) => c.trim()).filter(Boolean).join("  ·  "))] }));
    else ps.push(new Paragraph({ children: runs(l), spacing: { after: 120 } }));
  }
  return ps;
}

export async function buildEbookDocx(opts: { title: string; subtitle?: string; author?: string; cover?: Buffer | null; chapters: { content: string }[] }) {
  const front: Paragraph[] = [];
  if (opts.cover) {
    front.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: "jpg", data: opts.cover, transformation: { width: 450, height: 600 } })] }));
    front.push(new Paragraph({ children: [new PageBreak()] }));
  }
  {
    front.push(new Paragraph({ text: opts.title, heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, spacing: { before: 3000 } }));
    if (opts.subtitle) front.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: opts.subtitle, italics: true })] }));
    if (opts.author) front.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun(opts.author)] }));
  }
  front.push(new Paragraph({ children: [new PageBreak()] }));
  front.push(new Paragraph({ text: "Daftar Isi", heading: HeadingLevel.HEADING_1 }));
  front.push(new TableOfContents("Daftar Isi", { hyperlink: true, headingStyleRange: "1-2" }) as unknown as Paragraph);
  const body = opts.chapters.flatMap((c) => mdToParagraphs(c.content));
  const doc = new Document({
    features: { updateFields: true },
    styles: { default: { document: { run: { font: "Calibri", size: 24 } } } },
    sections: [{ children: [...front, ...body] }],
  });
  return Packer.toBuffer(doc);
}
