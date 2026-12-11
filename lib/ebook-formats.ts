// Rakit naskah ebook (markdown per bab) jadi EPUB dan PDF, melengkapi ebook-docx.ts.
import JSZip from "jszip";
import { parseBlocks, type Block, type Run } from "./ebook-md";
export { buildEbookPdf } from "./ebook-pdf";

type Opts = { title: string; subtitle?: string; author?: string; cover?: Buffer | null; chapters: { path?: string; content: string }[]; blurb?: string; color?: string };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inline = (s: string) => esc(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");

const runsHtml = (rs: Run[]) => rs.map((r) => { let t = esc(r.t).replace(/_{3,}/g, (u) => `<span class="isian">${"&#160;".repeat(Math.min(40, u.length * 2))}</span>`); if (r.code) t = `<code>${t}</code>`; if (r.i) t = `<em>${t}</em>`; if (r.b) t = `<strong>${t}</strong>`; return t; }).join("");
const LABEL: Record<string, string> = { TIPS: "Tips", PENTING: "Penting", PERINGATAN: "Hati-hati", CONTOH: "Contoh", "STUDI KASUS": "Studi kasus", LATIHAN: "Latihan", RINGKASAN: "Ringkasan bab", AKSI: "Aksi hari ini", CATATAN: "Catatan", RUMUS: "Rumus" };
function blocksHtml(bs: Block[], label?: string): string {
  return bs.map((b) => {
    switch (b.type) {
      case "h1": return `<header class="bab">${label ? `<p class="label">${esc(label)}</p>` : ""}<h1>${esc(b.text)}</h1></header>`;
      case "h2": case "h3": return `<${b.type}>${esc(b.text)}</${b.type}>`;
      case "p": return `<p>${runsHtml(b.runs)}</p>`;
      case "list": { const ol = b.items.every((x) => x.n !== undefined); const cek = b.items.some((x) => x.check); return `<${ol ? "ol" : "ul"}${cek ? ' class="cek"' : ""}>${b.items.map((x) => `<li>${x.check ? "&#9744; " : ""}${runsHtml(x.runs)}</li>`).join("")}</${ol ? "ol" : "ul"}>`; }
      case "table": { const [h, ...r] = b.rows; return `<table><thead><tr>${h.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${r.map((row) => `<tr>${row.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`; }
      case "callout": { const k = b.kind.toLowerCase().replace(/\s+/g, "-"); return `<aside class="callout ${k}"><p class="clabel">${esc(LABEL[b.kind] ?? b.kind)}</p>${b.title ? `<p class="ctitle">${esc(b.title)}</p>` : ""}${blocksHtml(b.body)}</aside>`; }
      case "quote": return `<blockquote><p>${runsHtml(b.runs)}</p></blockquote>`;
      case "hr": return "<hr/>";
      case "pagebreak": return '<div class="pb"></div>';
      case "lines": return `<div class="garis">${'<p class="g">&#160;</p>'.repeat(b.n)}</div>`;
    }
  }).join("\n");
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
  const acc = (o.color?.match(/#[0-9a-f]{6}/i)?.[0]) ?? "#E8590D";
  zip.file("OEBPS/style.css", `body{font-family:Georgia,serif;line-height:1.6;margin:0 4%;color:#1f2230}
h1,h2,h3,.label,.clabel,th{font-family:"Helvetica Neue",Arial,sans-serif}
header.bab{margin:1.5em 0 1.5em;padding:1.2em 0 .8em;border-bottom:3px solid ${acc}}
.label{color:${acc};font-weight:800;letter-spacing:.12em;font-size:.8em;margin:0}
h1{font-size:1.7em;line-height:1.2;margin:.2em 0 0}
h2{font-size:1.25em;margin:1.6em 0 .5em;border-left:4px solid ${acc};padding-left:.5em}
h3{font-size:1.05em;color:${acc};margin:1.2em 0 .3em}
p{margin:0 0 .8em}
table{border-collapse:collapse;width:100%;margin:1em 0;font-size:.9em}
th{background:${acc};color:#fff;text-align:left;padding:6px}
td{border-bottom:1px solid #ddd;padding:6px;vertical-align:top}
tr:nth-child(even) td{background:#fafafa}
blockquote{margin:1em 0;padding-left:1em;border-left:3px solid ${acc};font-style:italic}
aside.callout{margin:1.2em 0;padding:.8em 1em;border-left:4px solid #888;background:#f4f4f6}
aside.callout p.clabel{font-size:.72em;font-weight:800;letter-spacing:.12em;text-transform:uppercase;margin:0 0 .3em}
aside.callout p.ctitle{font-weight:bold;margin:0 0 .4em}
aside.tips,aside.aksi{border-color:#1a8f5c;background:#eef8f3}aside.tips .clabel,aside.aksi .clabel{color:#1a8f5c}
aside.penting,aside.peringatan{border-color:#d9452f;background:#fdf0ee}aside.penting .clabel,aside.peringatan .clabel{color:#d9452f}
aside.contoh,aside.studi-kasus,aside.rumus{border-color:#2a6bd1;background:#eef3fc}aside.contoh .clabel,aside.studi-kasus .clabel,aside.rumus .clabel{color:#2a6bd1}
aside.latihan{border-color:#8c4dcc;background:#f5effc}aside.latihan .clabel{color:#8c4dcc}
aside.ringkasan{border-color:#333d59;background:#f0f1f5}
ul.cek{list-style:none;padding-left:.5em}
.isian{border-bottom:1px solid #777;display:inline-block;min-width:6em}
.garis p.g{border-bottom:1px solid #bbb;height:1.6em;margin:0}
.pb{page-break-after:always}
hr{border:0;border-top:2px solid ${acc};width:20%;margin:1.5em auto}
.judul{text-align:center;margin-top:25%}.judul h1{font-size:2em}
.hak{font-size:.75em;color:#666;margin-top:40%}`);
  let no = 0;
  const chs = o.chapters.map((c, i) => {
    const t = c.content.match(/^# (.*)$/m)?.[1]?.replace(/\*\*/g, "").trim() || `Bab ${i + 1}`;
    const code = c.path?.match(/C(\d\d)/)?.[1];
    const label = o.chapters.length === 1 ? "" : c.path?.startsWith("final/") ? "LAMPIRAN" : code === "00" || /^(pengantar|pendahuluan|sebelum)/i.test(t) ? "PENGANTAR" : code === "99" || /^(penutup|epilog)/i.test(t) ? "PENUTUP" : `BAB ${++no}`;
    return { id: `bab${String(i + 1).padStart(2, "0")}`, title: t, html: blocksHtml(parseBlocks(c.content), label) };
  });
  const manifest: string[] = [`<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`, `<item id="css" href="style.css" media-type="text/css"/>`, `<item id="judul" href="judul.xhtml" media-type="application/xhtml+xml"/>`];
  const spine: string[] = [];
  if (o.cover) {
    zip.file("OEBPS/cover.jpg", o.cover);
    zip.file("OEBPS/cover.xhtml", page("Sampul", `<div style="text-align:center"><img src="cover.jpg" alt="Sampul" style="max-width:100%;max-height:100%"/></div>`));
    manifest.push(`<item id="cover-img" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>`, `<item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/>`);
    spine.push(`<itemref idref="cover"/>`);
  }
  zip.file("OEBPS/judul.xhtml", page(o.title, `<div class="judul"><h1 style="page-break-before:auto">${esc(o.title)}</h1>${o.subtitle ? `<p><em>${esc(o.subtitle)}</em></p>` : ""}${o.author ? `<p>${esc(o.author)}</p>` : ""}</div><p class="hak">&#169; ${new Date().getFullYear()} ${esc(o.author ?? "")}. Hak cipta dilindungi undang-undang. Dilarang memperbanyak atau menjual ulang isi buku ini tanpa izin penulis. Hasil setiap pembaca bisa berbeda; penulis tidak menjamin hasil tertentu.</p>`));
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
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">${uid}</dc:identifier><dc:title>${esc(o.title)}</dc:title><dc:language>id</dc:language>${o.author ? `<dc:creator>${esc(o.author)}</dc:creator>` : ""}<meta property="dcterms:modified">${new Date().toISOString().replace(/\.\d+Z$/, "Z")}</meta>${o.subtitle ? `<dc:description>${esc(o.subtitle)}</dc:description>` : ""}<dc:publisher>${esc(o.author ?? "Axelon")}</dc:publisher><meta property="schema:accessMode">textual</meta><meta property="schema:accessMode">visual</meta><meta property="schema:accessModeSufficient">textual</meta><meta property="schema:accessibilityFeature">structuralNavigation</meta><meta property="schema:accessibilityFeature">tableOfContents</meta><meta property="schema:accessibilityFeature">readingOrder</meta><meta property="schema:accessibilityHazard">none</meta><meta property="schema:accessibilitySummary">Ebook teks dengan judul bab dan subjudul terstruktur, daftar isi navigasi, dan tabel berheader. Gambar sampul bersifat dekoratif.</meta></metadata>
<manifest>${manifest.join("")}</manifest><spine>${spine.join("")}</spine></package>`);
  return zip.generateAsync({ type: "nodebuffer", mimeType: "application/epub+zip" });
}

