// Rakit naskah ebook (markdown per bab) jadi EPUB dan PDF, melengkapi ebook-docx.ts.
import JSZip from "jszip";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

type Opts = { title: string; subtitle?: string; author?: string; cover?: Buffer | null; chapters: { content: string }[] };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inline = (s: string) => esc(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");

function mdToXhtml(md: string) {
  const out: string[] = [];
  let list: "ul" | "ol" | null = null;
  let table: string[][] = [];
  const closeList = () => { if (list) { out.push(`</${list}>`); list = null; } };
  const flushTable = () => {
    if (!table.length) return;
    const [head, ...rows] = table;
    out.push(`<table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
    table = [];
  };
  for (const raw of md.split("\n")) {
    const l = raw.trimEnd();
    if (l.startsWith("|")) {
      closeList();
      if (/^[|\s:-]+$/.test(l)) continue;
      table.push(l.split("|").slice(1, -1).map((c) => c.trim()));
      continue;
    }
    flushTable();
    if (!l.trim()) { closeList(); continue; }
    let m;
    if ((m = l.match(/^(#{1,3}) (.*)/))) { closeList(); out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); }
    else if ((m = l.match(/^\s*[-*] \[ \] (.*)/))) { if (list !== "ul") { closeList(); out.push('<ul class="cek">'); list = "ul"; } out.push(`<li>☐ ${inline(m[1])}</li>`); }
    else if ((m = l.match(/^\s*[-*] (.*)/))) { if (list !== "ul") { closeList(); out.push("<ul>"); list = "ul"; } out.push(`<li>${inline(m[1])}</li>`); }
    else if ((m = l.match(/^\s*\d+[.)] (.*)/))) { if (list !== "ol") { closeList(); out.push("<ol>"); list = "ol"; } out.push(`<li>${inline(m[1])}</li>`); }
    else if ((m = l.match(/^> ?(.*)/))) { closeList(); out.push(`<blockquote><p>${inline(m[1])}</p></blockquote>`); }
    else { closeList(); out.push(`<p>${inline(l)}</p>`); }
  }
  flushTable();
  closeList();
  return out.join("\n");
}

const page = (title: string, body: string) => `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="id" lang="id">
<head><meta charset="UTF-8"/><title>${esc(title)}</title><link rel="stylesheet" href="style.css"/></head>
<body>${body}</body></html>`;

export async function buildEbookEpub(o: Opts) {
  const zip = new JSZip();
  zip.file("mimetype", "application/epub+zip", { compression: "STORE" });
  zip.file("META-INF/container.xml", `<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`);
  zip.file("OEBPS/style.css", "body{font-family:serif;line-height:1.5;margin:0 5%}h1{page-break-before:always;margin-top:2em}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:4px}blockquote{font-style:italic;margin-left:1.5em}.judul{text-align:center;margin-top:30%}ul.cek{list-style:none}");
  const chs = o.chapters.map((c, i) => {
    const t = c.content.match(/^# (.*)$/m)?.[1]?.trim() || `Bab ${i + 1}`;
    return { id: `bab${String(i + 1).padStart(2, "0")}`, title: t, html: mdToXhtml(c.content) };
  });
  const manifest: string[] = [`<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`, `<item id="css" href="style.css" media-type="text/css"/>`, `<item id="judul" href="judul.xhtml" media-type="application/xhtml+xml"/>`];
  const spine: string[] = [];
  if (o.cover) {
    zip.file("OEBPS/cover.jpg", o.cover);
    zip.file("OEBPS/cover.xhtml", page("Sampul", `<div style="text-align:center"><img src="cover.jpg" alt="Sampul" style="max-width:100%;max-height:100%"/></div>`));
    manifest.push(`<item id="cover-img" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>`, `<item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/>`);
    spine.push(`<itemref idref="cover"/>`);
  }
  zip.file("OEBPS/judul.xhtml", page(o.title, `<div class="judul"><h1 style="page-break-before:auto">${esc(o.title)}</h1>${o.subtitle ? `<p><em>${esc(o.subtitle)}</em></p>` : ""}${o.author ? `<p>${esc(o.author)}</p>` : ""}</div>`));
  spine.push(`<itemref idref="judul"/>`);
  for (const c of chs) {
    zip.file(`OEBPS/${c.id}.xhtml`, page(c.title, c.html));
    manifest.push(`<item id="${c.id}" href="${c.id}.xhtml" media-type="application/xhtml+xml"/>`);
    spine.push(`<itemref idref="${c.id}"/>`);
  }
  zip.file("OEBPS/nav.xhtml", page("Daftar Isi", `<nav epub:type="toc" id="toc"><h1 style="page-break-before:auto">Daftar Isi</h1><ol>${chs.map((c) => `<li><a href="${c.id}.xhtml">${esc(c.title)}</a></li>`).join("")}</ol></nav>`));
  const uid = `urn:uuid:${crypto.randomUUID()}`;
  zip.file("OEBPS/content.opf", `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="id">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">${uid}</dc:identifier><dc:title>${esc(o.title)}</dc:title><dc:language>id</dc:language>${o.author ? `<dc:creator>${esc(o.author)}</dc:creator>` : ""}<meta property="dcterms:modified">${new Date().toISOString().replace(/\.\d+Z$/, "Z")}</meta></metadata>
<manifest>${manifest.join("")}</manifest><spine>${spine.join("")}</spine></package>`);
  return zip.generateAsync({ type: "nodebuffer", mimeType: "application/epub+zip" });
}

// PDF: font standar (WinAnsi), jadi karakter di luar Latin-1 diganti/dibuang.
const WIN_EXTRA = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";
function clean(s: string) {
  return s
    .replace(/☐/g, "[ ]").replace(/[✓✔]/g, "v").replace(/→/g, "->").replace(/←/g, "<-").replace(/≈/g, "~").replace(/×/g, "x")
    .replace(/[   ]/g, " ")
    .split("").filter((ch) => ch.charCodeAt(0) <= 0xff || WIN_EXTRA.includes(ch)).join("");
}

export async function buildEbookPdf(o: Opts & { label?: string }) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(o.title);
  if (o.author) pdf.setAuthor(o.author);
  pdf.setLanguage("id");
  const F = { r: await pdf.embedFont(StandardFonts.TimesRoman), b: await pdf.embedFont(StandardFonts.TimesRomanBold), i: await pdf.embedFont(StandardFonts.TimesRomanItalic) };
  const W = 420, H = 595, M = 50, LW = W - 2 * M; // A5
  let pg: PDFPage = pdf.addPage([W, H]);
  let y = H - M;
  const pages: PDFPage[] = [];
  const newPage = () => { pg = pdf.addPage([W, H]); pages.push(pg); y = H - M; };
  const toc: { title: string; page: number }[] = [];

  if (o.cover) {
    const img = await pdf.embedJpg(o.cover).catch(() => null);
    if (img) {
      const s = Math.min(W / img.width, H / img.height);
      pg.drawImage(img, { x: (W - img.width * s) / 2, y: (H - img.height * s) / 2, width: img.width * s, height: img.height * s });
      pg = pdf.addPage([W, H]);
    }
  }
  const center = (t: string, f: PDFFont, size: number, yy: number) => {
    for (const line of wrap(clean(t), f, size, LW)) { pg.drawText(line, { x: (W - f.widthOfTextAtSize(line, size)) / 2, y: yy, size, font: f }); yy -= size * 1.3; }
    return yy;
  };
  let yy = center(o.title, F.b, 22, H * 0.62);
  if (o.subtitle) yy = center(o.subtitle, F.i, 13, yy - 10);
  if (o.author) center(o.author, F.r, 12, yy - 24);
  const tocPage = pdf.addPage([W, H]);
  newPage();

  const write = (t: string, f: PDFFont, size: number, indent = 0, gap = 4, color = rgb(0, 0, 0)) => {
    for (const line of wrap(clean(t), f, size, LW - indent)) {
      if (y - size < M) newPage();
      pg.drawText(line, { x: M + indent, y: y - size, size, font: f, color });
      y -= size * 1.35;
    }
    y -= gap;
  };
  const strip = (s: string) => s.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1");

  o.chapters.forEach((c, ci) => {
    if (ci > 0) newPage();
    for (const raw of c.content.split("\n")) {
      const l = raw.trimEnd();
      if (!l.trim() || /^[|\s:-]+$/.test(l) && l.includes("-")) continue;
      let m;
      if ((m = l.match(/^# (.*)/))) { toc.push({ title: strip(m[1]), page: pdf.getPageIndices().length }); y -= 30; write(strip(m[1]), F.b, 18, 0, 14); }
      else if ((m = l.match(/^## (.*)/))) { y -= 6; write(strip(m[1]), F.b, 14, 0, 6); }
      else if ((m = l.match(/^###+ (.*)/))) write(strip(m[1]), F.b, 12, 0, 4);
      else if ((m = l.match(/^\s*[-*] \[ \] (.*)/))) write(`[ ]  ${strip(m[1])}`, F.r, 11, 10, 2);
      else if ((m = l.match(/^\s*[-*] (.*)/))) write(`•  ${strip(m[1])}`, F.r, 11, 10, 2);
      else if ((m = l.match(/^> ?(.*)/))) write(strip(m[1]), F.i, 11, 16, 4, rgb(0.25, 0.25, 0.25));
      else if (l.startsWith("|")) write(l.split("|").map((x) => strip(x.trim())).filter(Boolean).join("  |  "), F.r, 10, 0, 2);
      else write(strip(l), F.r, 11, 0, 5);
    }
  });

  // Daftar isi + nomor halaman
  let ty = H - M - 20;
  tocPage.drawText(clean(o.label ?? "Daftar Isi"), { x: M, y: ty, size: 18, font: F.b });
  ty -= 34;
  for (const t of toc) {
    if (ty < M) break;
    const title = wrap(clean(t.title), F.r, 11, LW - 40)[0] ?? "";
    tocPage.drawText(title, { x: M, y: ty, size: 11, font: F.r });
    const n = String(t.page);
    tocPage.drawText(n, { x: W - M - F.r.widthOfTextAtSize(n, 11), y: ty, size: 11, font: F.r });
    ty -= 18;
  }
  const all = pdf.getPages();
  const firstBody = all.indexOf(tocPage) + 1;
  all.forEach((p, i) => { if (i >= firstBody) { const n = String(i + 1); p.drawText(n, { x: (W - F.r.widthOfTextAtSize(n, 9)) / 2, y: 25, size: 9, font: F.r, color: rgb(0.4, 0.4, 0.4) }); } });
  return Buffer.from(await pdf.save());
}

function wrap(text: string, f: PDFFont, size: number, max: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (f.widthOfTextAtSize(t, size) <= max) cur = t;
    else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [""];
}
