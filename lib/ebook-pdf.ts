// Mesin layout PDF ebook/modul Axelon: cover berjudul, halaman hak cipta, daftar isi,
// pembuka bab, header/footer, tabel asli, kotak callout, isian workbook, sampul belakang.
// Font: Plus Jakarta Sans (SIL OFL 1.1, assets/fonts).
import fs from "node:fs";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, PDFName, PDFNull, PDFHexString, PDFArray, PDFNumber, rgb, type PDFFont, type PDFPage, type RGB, type PDFRef } from "pdf-lib";
import { parseBlocks, parseInline, type Block, type Run } from "./ebook-md";

export type PdfOpts = {
  title: string;
  subtitle?: string;
  author?: string;
  cover?: Buffer | null;
  chapters: { path?: string; content: string }[];
  blurb?: string;
  color?: string; // hex aksen
  mode?: "ebook" | "workbook";
  year?: number;
  edition?: string;
  keywords?: string[];
  /** Laporan tata letak untuk QC (sub-bab terpotong, jumlah halaman). */
  onReport?: (r: LayoutReport) => void;
};

export type LayoutReport = { pages: number; splitSections: { title: string; page: number; reason: string }[] };

const FONT_DIR = path.join(process.cwd(), "assets", "fonts");
let fontCache: Record<string, Uint8Array> | null = null;
function fontBytes() {
  if (!fontCache) {
    const f = (n: string) => new Uint8Array(fs.readFileSync(path.join(FONT_DIR, `PlusJakartaSans-${n}.ttf`)));
    fontCache = { r: f("Regular"), i: f("Italic"), m: f("Medium"), sb: f("SemiBold"), b: f("Bold"), xb: f("ExtraBold") };
  }
  return fontCache;
}

function hex(h: string | undefined, fallback: RGB): RGB {
  const m = h?.match(/#?([0-9a-f]{6})/i);
  if (!m) return fallback;
  const n = parseInt(m[1], 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}
const mix = (c: RGB, t: number): RGB => rgb(c.red + (1 - c.red) * t, c.green + (1 - c.green) * t, c.blue + (1 - c.blue) * t);
const INK = rgb(0.12, 0.13, 0.18);
const MUTED = rgb(0.42, 0.44, 0.5);
const WHITE = rgb(1, 1, 1);

const CALLOUT: Record<string, { label: string; color: RGB }> = {
  TIPS: { label: "TIPS", color: rgb(0.1, 0.56, 0.36) },
  PENTING: { label: "PENTING", color: rgb(0.85, 0.27, 0.2) },
  PERINGATAN: { label: "HATI-HATI", color: rgb(0.85, 0.27, 0.2) },
  CONTOH: { label: "CONTOH", color: rgb(0.16, 0.42, 0.82) },
  "STUDI KASUS": { label: "STUDI KASUS", color: rgb(0.16, 0.42, 0.82) },
  LATIHAN: { label: "LATIHAN", color: rgb(0.55, 0.3, 0.8) },
  RINGKASAN: { label: "RINGKASAN BAB", color: rgb(0.2, 0.24, 0.35) },
  AKSI: { label: "AKSI HARI INI", color: rgb(0.1, 0.56, 0.36) },
  CATATAN: { label: "CATATAN", color: rgb(0.42, 0.44, 0.5) },
  RUMUS: { label: "RUMUS", color: rgb(0.16, 0.42, 0.82) },
};
export const CALLOUT_KINDS = Object.keys(CALLOUT);

type Tok = { text: string; font: PDFFont; w: number; blank?: boolean; box?: boolean; space: number };
type Line = { toks: Tok[]; width: number };

export async function buildEbookPdf(o: PdfOpts) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const fb = fontBytes();
  const F = {
    r: await pdf.embedFont(fb.r, { subset: true }),
    i: await pdf.embedFont(fb.i, { subset: true }),
    m: await pdf.embedFont(fb.m, { subset: true }),
    sb: await pdf.embedFont(fb.sb, { subset: true }),
    b: await pdf.embedFont(fb.b, { subset: true }),
    xb: await pdf.embedFont(fb.xb, { subset: true }),
  };
  pdf.setTitle(o.title);
  if (o.author) pdf.setAuthor(o.author);
  pdf.setLanguage("id-ID");
  if (o.subtitle) pdf.setSubject(o.subtitle);
  if (o.keywords?.length) pdf.setKeywords(o.keywords);
  pdf.catalog.getOrCreateViewerPreferences().setDisplayDocTitle(true);
  pdf.setCreator("Axelon");
  pdf.setProducer("Axelon");

  const ACC = hex(o.color, rgb(0.91, 0.35, 0.05));
  const ACC_SOFT = mix(ACC, 0.9);
  const wb = o.mode === "workbook";
  const W = 420, H = 595, ML = 46, MR = 46, MT = 58, MB = 54, LW = W - ML - MR;
  const BODY = wb ? 10.5 : 10.2, LEAD = wb ? 1.75 : 1.55;

  // Bersihkan karakter yang tidak ada di font (emoji, simbol aneh).
  const clean = (s: string) => {
    let out = "";
    for (const ch of s.replace(/→/g, "→").replace(/ /g, " ")) {
      try { F.r.encodeText(ch); out += ch; } catch { /* buang */ }
    }
    return out.replace(/\s{2,}/g, " ");
  };
  const fontFor = (r: Run) => (r.b && r.i ? F.b : r.b ? F.b : r.i ? F.i : r.code ? F.m : F.r);

  function wrap(runs: Run[], size: number, max: number, base?: PDFFont): Line[] {
    const toks: Tok[] = [];
    for (const r of runs) {
      const font = base && !r.b && !r.i ? base : fontFor(r);
      const parts = clean(r.t).split(/(\s+)/);
      for (const p of parts) {
        if (!p) continue;
        if (/^\s+$/.test(p)) { if (toks.length) toks[toks.length - 1].space = 1; continue; }
        if (p === "☐") { toks.push({ text: p, font, w: size * 0.85, box: true, space: 0 }); continue; }
        const blank = /^_{3,}[.,:;)]*$/.test(p);
        const w = blank ? Math.max(60, p.length * (wb ? 7 : 5)) : font.widthOfTextAtSize(p, size);
        toks.push({ text: p, font, w, blank, space: 0 });
      }
    }
    const lines: Line[] = [];
    let cur: Tok[] = [], width = 0;
    const sp = F.r.widthOfTextAtSize(" ", size);
    for (const t of toks) {
      const add = (cur.length && cur[cur.length - 1].space ? sp : 0) + t.w;
      if (cur.length && width + add > max) { lines.push({ toks: cur, width }); cur = [t]; width = t.w; }
      else { cur.push(t); width += add; }
    }
    if (cur.length) lines.push({ toks: cur, width });
    return lines.length ? lines : [{ toks: [], width: 0 }];
  }
  function drawLine(pg: PDFPage, line: Line, x: number, y: number, size: number, color: RGB) {
    const sp = F.r.widthOfTextAtSize(" ", size);
    let cx = x;
    for (const t of line.toks) {
      if (t.box) { pg.drawRectangle({ x: cx, y: y - 0.5, width: size * 0.72, height: size * 0.72, borderColor: MUTED, borderWidth: 0.8 }); }
      else if (t.blank) {
        const tail = t.text.replace(/_+/, "");
        const lw = t.w - (tail ? t.font.widthOfTextAtSize(tail, size) : 0);
        pg.drawLine({ start: { x: cx, y: y - 2 }, end: { x: cx + lw, y: y - 2 }, thickness: 0.6, color: MUTED });
        if (tail) pg.drawText(tail, { x: cx + lw, y, size, font: t.font, color });
      } else pg.drawText(t.text, { x: cx, y, size, font: t.font, color });
      cx += t.w + (t.space ? sp : 0);
    }
  }

  // ---------- COVER ----------
  {
    const pg = pdf.addPage([W, H]);
    const img = o.cover ? await pdf.embedJpg(o.cover).catch(async () => pdf.embedPng(o.cover!).catch(() => null)) : null;
    if (img) {
      const s = Math.max(W / img.width, H / img.height);
      pg.drawImage(img, { x: (W - img.width * s) / 2, y: (H - img.height * s) / 2, width: img.width * s, height: img.height * s });
    } else {
      pg.drawRectangle({ x: 0, y: 0, width: W, height: H, color: ACC });
      pg.drawCircle({ x: W - 40, y: H - 60, size: 150, color: mix(ACC, 0.2), opacity: 0.5 });
      pg.drawCircle({ x: 30, y: H * 0.55, size: 90, color: mix(ACC, 0.35), opacity: 0.35 });
    }
    // Panel judul
    const tl = wrap([{ t: o.title }], 30, W - 70, F.xb);
    const size = tl.length > 3 ? 24 : 30;
    const tLines = wrap([{ t: o.title }], size, W - 70, F.xb);
    const sLines = o.subtitle ? wrap([{ t: o.subtitle }], 11.5, W - 70, F.m) : [];
    const panelH = 70 + tLines.length * size * 1.12 + sLines.length * 16 + (o.author ? 30 : 0);
    pg.drawRectangle({ x: 0, y: 0, width: W, height: panelH, color: INK, opacity: img ? 0.86 : 0.0 });
    let y = panelH - 34;
    pg.drawRectangle({ x: 35, y: y + 8, width: 36, height: 4, color: ACC === undefined ? WHITE : img ? ACC : WHITE });
    y -= 14;
    for (const l of tLines) { y -= size * 1.05; drawLine(pg, l, 35, y, size, WHITE); }
    y -= 8;
    for (const l of sLines) { y -= 16; drawLine(pg, l, 35, y, 11.5, mix(INK, 0.85)); }
    if (o.author) pg.drawText(clean(o.author.toUpperCase()), { x: 35, y: 26, size: 9, font: F.sb, color: WHITE, opacity: 0.9 });
  }

  // ---------- HALAMAN JUDUL + HAK CIPTA ----------
  {
    const pg = pdf.addPage([W, H]);
    let y = H * 0.62;
    pg.drawRectangle({ x: ML, y: y + 26, width: 30, height: 4, color: ACC });
    for (const l of wrap([{ t: o.title }], 22, LW, F.xb)) { y -= 26; drawLine(pg, l, ML, y, 22, INK); }
    if (o.subtitle) { y -= 6; for (const l of wrap([{ t: o.subtitle }], 11, LW, F.m)) { y -= 16; drawLine(pg, l, ML, y, 11, MUTED); } }
    if (o.author) pg.drawText(clean(o.author), { x: ML, y: y - 34, size: 10.5, font: F.sb, color: ACC });

    const cp = pdf.addPage([W, H]);
    const yr = o.year ?? new Date().getFullYear();
    const txt = [
      `${o.title}${o.subtitle ? ` · ${o.subtitle}` : ""}`,
      `Edisi ${o.edition ?? "1.0"} · ${new Date().toLocaleDateString("id-ID", { month: "long", year: "numeric" })}`,
      `© ${yr} ${o.author ?? ""}. Hak cipta dilindungi undang-undang. Dilarang memperbanyak, membagikan, atau menjual ulang sebagian atau seluruh isi ${wb ? "workbook" : "buku"} ini tanpa izin tertulis dari penulis.`,
      "Isi buku ini adalah pengalaman dan pendapat penulis untuk tujuan edukasi. Hasil setiap pembaca bisa berbeda tergantung produk, pasar, dan konsistensi menjalankannya. Penulis tidak menjamin hasil tertentu.",
      "Nama merek, platform, dan produk yang disebut adalah milik pemiliknya masing-masing.",
    ];
    let cy = 200;
    for (const t of txt) {
      const ls = wrap([{ t }], 8, LW);
      for (const l of ls) { drawLine(cp, l, ML, cy, 8, MUTED); cy -= 12; }
      cy -= 8;
    }
  }

  // ---------- ISI ----------
  const tocPages: PDFPage[] = [];
  const blocksPer = o.chapters.map((c) => parseBlocks(c.content));
  const tocCount = wb && o.chapters.length === 1 ? 0 : Math.max(1, Math.ceil(blocksPer.reduce((a, b) => a + b.filter((x) => x.type === "h1").length, 0) / 16));
  for (let i = 0; i < tocCount; i++) tocPages.push(pdf.addPage([W, H]));

  const toc: { label: string; title: string; page: number; chap?: number }[] = [];
  const headerOf = new Map<PDFPage, string>();
  let pg: PDFPage = pdf.addPage([W, H]);
  let y = H - MT;
  let chapTitle = "";
  const bodyPages: PDFPage[] = [pg];
  headerOf.set(pg, "");
  const newPage = () => { pg = pdf.addPage([W, H]); bodyPages.push(pg); headerOf.set(pg, chapTitle); y = H - MT; };
  const need = (h: number) => { if (y - h < MB) newPage(); };

  let chapNo = 0;
  const label = (pathName: string | undefined, title: string) => {
    if (pathName?.startsWith("final/")) return "LAMPIRAN";
    const code = pathName?.match(/C(\d\d)/)?.[1];
    if (code === "00" || /^(pengantar|pendahuluan|sebelum)/i.test(title)) return "PENGANTAR";
    if (code === "99" || /^(penutup|epilog|langkah berikut)/i.test(title)) return "PENUTUP";
    chapNo += 1;
    return `BAB ${chapNo}`;
  };

  const para = (runs: Run[], opt: { size?: number; font?: PDFFont; color?: RGB; indent?: number; gap?: number; lead?: number; keepNext?: number } = {}) => {
    const size = opt.size ?? BODY, lead = size * (opt.lead ?? LEAD);
    const lines = wrap(runs, size, LW - (opt.indent ?? 0), opt.font);
    // Kontrol baris yatim/janda: paragraf pendek tidak dipotong; paragraf panjang
    // minimal 2 baris di tiap halaman; keepNext = tinggi blok berikut yang harus ikut.
    const n = lines.length, room = Math.floor((y - MB) / lead);
    if (n <= 4 || room < 2) need(n <= 4 ? n * lead + (opt.keepNext ?? 0) : 2 * lead);
    else if (room < n && n - room < 2) need(n * lead); // sisa 1 baris di halaman baru -> pindah semua
    else if (room >= n && (opt.keepNext ?? 0) > 0) need(n * lead + (opt.keepNext ?? 0));
    lines.forEach((l, li) => {
      need(lead);
      y -= lead; drawLine(pg, l, ML + (opt.indent ?? 0), y + (lead - size) * 0.35, size, opt.color ?? INK);
    });
    y -= opt.gap ?? size * 0.7;
  };

  const drawTable = (rows: string[][], x0 = ML, width = LW, measure = false): number => {
    const cols = Math.max(...rows.map((r) => r.length));
    const size = BODY - 1.2, pad = 5, lead = size * 1.4;
    const nat = Array.from({ length: cols }, (_, c) => Math.max(30, ...rows.map((r, ri) => (ri === 0 ? F.b : F.r).widthOfTextAtSize(clean(r[c] ?? ""), size) + pad * 2)));
    const sum = nat.reduce((a, b) => a + b, 0);
    let ws = sum <= width ? nat.map((n) => (n / sum) * width) : nat.map((n) => Math.sqrt(n));
    if (sum > width) { const s2 = ws.reduce((a, b) => a + b, 0); ws = ws.map((w) => Math.max(42, (w / s2) * width)); const s3 = ws.reduce((a, b) => a + b, 0); ws = ws.map((w) => (w / s3) * width); }
    const layoutRow = (r: string[], head: boolean) => r.concat(Array(cols - r.length).fill("")).map((cell, c) => wrap(head ? [{ t: cell, b: true }] : parseInline(cell), size, ws[c] - pad * 2));
    const head = layoutRow(rows[0], true);
    const rowH = (cells: Line[][]) => Math.max(...cells.map((ls) => ls.length)) * lead + pad * 2 - 2;
    const total = rows.reduce((a, r, ri) => a + rowH(layoutRow(r, ri === 0)), 0);
    const small = total <= (H - MT - MB) * 0.5 || (rows.length <= 11 && total <= (H - MT - MB) * 0.85);
    const minH = small ? total : rowH(head) + (rows[1] ? rowH(layoutRow(rows[1], false)) : 0);
    if (measure) return minH + 4;
    const drawRow = (cells: Line[][], isHead: boolean, stripe: boolean) => {
      const h = rowH(cells);
      let x = x0;
      if (isHead) pg.drawRectangle({ x: x0, y: y - h, width, height: h, color: ACC });
      else if (stripe) pg.drawRectangle({ x: x0, y: y - h, width, height: h, color: mix(ACC, 0.94) });
      cells.forEach((ls, c) => {
        let ty = y - pad;
        for (const l of ls) { ty -= lead; drawLine(pg, l, x + pad, ty + (lead - size) * 0.45, size, isHead ? WHITE : INK); }
        x += ws[c];
      });
      pg.drawLine({ start: { x: x0, y: y - h }, end: { x: x0 + width, y: y - h }, thickness: 0.4, color: mix(INK, 0.8) });
      y -= h;
    };
    need(minH + 4); // tabel kecil tidak dipecah
    drawRow(head, true, false);
    rows.slice(1).forEach((r, i) => {
      const cells = layoutRow(r, false);
      if (y - rowH(cells) < MB) { newPage(); drawRow(head, true, false); }
      drawRow(cells, false, i % 2 === 1);
    });
    y -= BODY;
    return 0;
  };

  const listH = (items: { runs: Run[] }[], indent = 0) => items.reduce((a, it) => a + wrap(it.runs, BODY, LW - 16 - indent).length * BODY * LEAD + 2.5, 0);
  const renderList = (items: { runs: Run[]; check?: boolean; n?: number }[], indent = 0) => {
    // list pendek (muat sepertiga halaman) dijaga utuh dalam satu halaman
    const total = listH(items, indent);
    if (total <= (H - MT - MB) * 0.5 || (items.length <= 8 && total <= (H - MT - MB) * 0.85)) need(total);
    for (const it of items) {
      const size = BODY, lead = size * LEAD;
      const lines = wrap(it.runs, size, LW - 16 - indent);
      // satu poin list tidak dipotong antarhalaman (kecuali sangat panjang)
      need(lines.length <= 8 ? lines.length * lead + 2.5 : 2 * lead);
      const x = ML + indent;
      lines.forEach((l, li) => {
        if (li > 0) need(lead);
        y -= lead;
        const by = y + (lead - size) * 0.35;
        if (li === 0) {
          if (it.check) pg.drawRectangle({ x, y: by - 1, width: 8, height: 8, borderColor: ACC, borderWidth: 1 });
          else if (it.n !== undefined) pg.drawText(`${it.n}.`, { x, y: by, size, font: F.b, color: ACC });
          else pg.drawCircle({ x: x + 3, y: by + size * 0.32, size: 1.8, color: ACC });
        }
        drawLine(pg, l, x + 16, by, size, INK);
      });
      y -= 2.5;
    }
    y -= BODY * 0.5;
  };

  const calloutH = (b: Extract<Block, { type: "callout" }>) => {
    const pad = 10, inner = LW - pad * 2 - 4, size = BODY - 0.4, lead = size * LEAD;
    let h = pad * 2 + 12 + (b.title ? wrap([{ t: b.title, b: true }], size + 0.6, inner).length * (size + 0.6) * 1.4 : 0);
    for (const x of b.body) {
      if (x.type === "p") h += wrap(x.runs, size, inner).length * lead + 3;
      else if (x.type === "list") x.items.forEach((it) => { h += wrap(it.runs, size, inner - 14).length * lead + 3; });
    }
    return h;
  };

  const renderCallout = (b: Extract<Block, { type: "callout" }>) => {
    const c = CALLOUT[b.kind] ?? CALLOUT.CATATAN;
    const pad = 10, inner = LW - pad * 2 - 4;
    // ukur
    const size = BODY - 0.4, lead = size * LEAD;
    type Item = { lines: Line[]; bullet?: "dot" | "check" | number; font?: PDFFont };
    const items: Item[] = [];
    for (const x of b.body) {
      if (x.type === "p") items.push({ lines: wrap(x.runs, size, inner) });
      else if (x.type === "list") x.items.forEach((it) => items.push({ lines: wrap(it.runs, size, inner - 14), bullet: it.check ? "check" : it.n ?? "dot" }));
    }
    const titleLines = b.title ? wrap([{ t: b.title, b: true }], size + 0.6, inner) : [];
    const h = calloutH(b);
    if (h > H - MT - MB) { // terlalu panjang untuk satu kotak: tulis biasa
      para([{ t: c.label, b: true }], { color: c.color, size: 8.5 });
      for (const x of b.body) x.type === "p" ? para(x.runs) : x.type === "list" ? renderList(x.items) : null;
      return;
    }
    need(h + 4);
    y -= 4;
    pg.drawRectangle({ x: ML, y: y - h, width: LW, height: h, color: mix(c.color, 0.92) });
    pg.drawRectangle({ x: ML, y: y - h, width: 3.5, height: h, color: c.color });
    let ty = y - pad - 8;
    pg.drawText(c.label, { x: ML + pad + 4, y: ty, size: 7.5, font: F.xb, color: c.color });
    ty -= 4;
    for (const l of titleLines) { ty -= (size + 0.6) * 1.4; drawLine(pg, l, ML + pad + 4, ty + 3, size + 0.6, INK); }
    for (const it of items) {
      it.lines.forEach((l, li) => {
        ty -= lead;
        const by = ty + (lead - size) * 0.35;
        let x = ML + pad + 4;
        if (it.bullet !== undefined) {
          if (li === 0) {
            if (it.bullet === "check") pg.drawRectangle({ x, y: by - 1, width: 7.5, height: 7.5, borderColor: c.color, borderWidth: 1 });
            else if (typeof it.bullet === "number") pg.drawText(`${it.bullet}.`, { x, y: by, size, font: F.b, color: c.color });
            else pg.drawCircle({ x: x + 3, y: by + size * 0.32, size: 1.7, color: c.color });
          }
          x += 14;
        }
        drawLine(pg, l, x, by, size, INK);
      });
      ty -= 3;
    }
    y -= h + BODY;
  };

  // tinggi minimal blok berikut agar kalimat pengantar ("...berikut:") tidak terpisah
  // kalimat pengantar (berakhir ":") dan judul kecil tebal ikut ke blok berikutnya
  const isIntro = (b: Block, nx: Block | undefined) => {
    if (!nx || b.type !== "p") return false;
    const txt = b.runs.map((r) => r.t).join("").trim();
    const boldHead = b.runs.length > 0 && b.runs.every((r) => r.b || !r.t.trim()) && txt.length < 90;
    // kalimat pengantar pendek (≤ 2 baris) tepat sebelum tabel/list/kotak/garis isian juga ikut
    const nxBold = nx.type === "p" && nx.runs.length > 0 && nx.runs.every((r) => r.b || !r.t.trim()) && nx.runs.map((r) => r.t).join("").trim().length < 90;
    const shortLead = (["table", "list", "callout", "lines"].includes(nx.type) || nxBold) && wrap(b.runs, BODY, LW).length <= 2;
    return boldHead || /:$/.test(txt) || shortLead;
  };
  const firstAt = (bl: Block[], i: number, depth = 0): number => {
    const b = bl[i], nx = bl[i + 1];
    if (!b) return 0;
    if (b.type === "p" && depth < 4 && isIntro(b, nx)) return wrap(b.runs, BODY, LW).length * BODY * LEAD + BODY * 0.7 + firstAt(bl, i + 1, depth + 1);
    return firstH(b);
  };
  const firstH = (b: Block | undefined): number => {
    if (!b) return 0;
    const lead = BODY * LEAD;
    if (b.type === "list") { const t = listH(b.items); return t <= (H - MT - MB) * 0.5 || (b.items.length <= 8 && t <= (H - MT - MB) * 0.85) ? t : wrap(b.items[0].runs, BODY, LW - 16).length * lead + 2.5; }
    if (b.type === "table") return drawTable(b.rows, ML, LW, true);
    if (b.type === "callout") { const h = calloutH(b); return h > H - MT - MB ? BODY * 3 : h + 8; }
    if (b.type === "quote") return wrap(b.runs, BODY + 1, LW - 24).length * (BODY + 1) * LEAD + 10;
    if (b.type === "p") { const n = wrap(b.runs, BODY, LW).length; return (n <= 4 ? n : 2) * lead; }
    if (b.type === "lines") return 22 * Math.min(2, b.n);
    return 0;
  };

  // Perkiraan tinggi satu blok (untuk menjaga satu sub-bab tetap utuh)
  const blockH = (b: Block): number => {
    const lead = BODY * LEAD;
    switch (b.type) {
      case "p": return wrap(b.runs, BODY, LW).length * lead + BODY * 0.7;
      case "list": return listH(b.items) + BODY * 0.5;
      case "table": { const r = b.rows; let t = 0; for (let i = 0; i < r.length; i++) t += (wrap(parseInline(r[i].join(" ")), BODY - 1.2, LW).length + 1) * (BODY - 1.2) * 1.4; return t + BODY; }
      case "callout": return calloutH(b) + BODY + 4;
      case "quote": return wrap(b.runs, BODY + 1, LW - 24).length * (BODY + 1) * LEAD + BODY;
      case "h3": return 34;
      case "lines": return b.n * 22 + 8;
      case "hr": return 20;
      default: return 0;
    }
  };
  // Tinggi sub-bab mulai dari blok i sampai judul berikutnya (level sama atau lebih tinggi)
  const sectionH = (blocks: Block[], i: number, stop: string[]) => {
    let h = 0;
    for (let j = i; j < blocks.length && !stop.includes(blocks[j].type); j++) h += blockH(blocks[j]);
    return h * 1.04;
  };
  const BODY_H = H - MT - MB;
  // Inti sub-bab yang wajib satu halaman dengan judulnya: paragraf pengantar + blok inti pertama + 2 baris.
  const coreAt = (bl: Block[], i: number) => {
    let h = 0, j = i, paras = 0;
    while (bl[j] && bl[j].type === "p" && paras < 3) { const b = bl[j] as Extract<Block, { type: "p" }>; h += wrap(b.runs, BODY, LW).length * BODY * LEAD + BODY * 0.7; j++; paras++; }
    const nb = bl[j];
    if (nb && !["h1", "h2", "h3", "pagebreak"].includes(nb.type)) h += firstAt(bl, j) + (nb.type === "p" ? 0 : 2 * BODY * LEAD);
    return Math.min(h, BODY_H * 0.9);
  };
  type Sec = { title: string; page: number; y0: number; h: number; chap: number; coreStart: number; last?: number };
  const secs: Sec[] = [];
  const subs: { title: string; page: number; chap: number }[] = [];
  const split: LayoutReport["splitSections"] = [];
  const closed = new Set<Sec>();
  const closeSec = (sc: Sec) => {
    if (closed.has(sc)) return;
    closed.add(sc);
    const endPage = sc.last ?? sc.page;
    if (sc.coreStart > sc.page) split.push({ title: sc.title, page: sc.page, reason: "blok inti (daftar/tabel/kotak pertama) pindah ke halaman berikutnya" });
    else if (endPage > sc.page && sc.h <= BODY_H * 0.85) split.push({ title: sc.title, page: sc.page, reason: "sub-bab pendek (muat 1 halaman) terbelah ke halaman berikutnya" });
    else if (endPage > sc.page && sc.y0 - MB < sc.h / 3) split.push({ title: sc.title, page: sc.page, reason: "kurang dari 1/3 isi sub-bab ada di halaman judulnya" });
  };

  blocksPer.forEach((blocks, ci) => {
    const p = o.chapters[ci].path;
    for (const [bi, b] of blocks.entries()) {
      const cur = secs[secs.length - 1];
      if ((b.type === "h1" || b.type === "h2") && cur && cur.chap === ci) closeSec(cur);
      const isCore = !!cur && cur.chap === ci && cur.coreStart === 0 && !["p", "h1", "h2", "h3", "pagebreak"].includes(b.type);
      if (b.type === "h3") subs.push({ title: clean(b.text), page: pdf.getPageCount(), chap: ci });
      switch (b.type) {
        case "h1": {
          const t = clean(b.text);
          const lab = wb && o.chapters.length === 1 ? "" : label(p, t);
          chapTitle = t;
          if (y < H - MT - 1 || bodyPages.length > 1 || toc.length > 0) newPage();
          headerOf.set(pg, "");
          // Pembuka bab: blok warna di atas
          pg.drawRectangle({ x: 0, y: H - 150, width: W, height: 150, color: ACC_SOFT });
          pg.drawRectangle({ x: ML, y: H - 150, width: 40, height: 4, color: ACC });
          let hy = H - 56;
          if (lab) { pg.drawText(lab, { x: ML, y: hy, size: 9, font: F.xb, color: ACC }); hy -= 8; }
          const tls = wrap([{ t }], 20, LW, F.xb);
          const ts = tls.length > 3 ? 16 : 20;
          for (const l of wrap([{ t }], ts, LW, F.xb)) { hy -= ts * 1.18; drawLine(pg, l, ML, hy, ts, INK); }
          y = Math.min(H - 172, hy - 26);
          toc.push({ label: lab, title: t, page: pdf.getPageCount(), chap: ci });
          break;
        }
        case "h2": {
          // Sub-bab pendek (muat satu halaman) tidak dipisah dari isinya: kalau tidak cukup, mulai di halaman baru.
          const sh = 45 + sectionH(blocks, bi + 1, ["h1", "h2", "pagebreak"]);
          const fits = y - sh >= MB, top = y >= H - MT - 1;
          if (!top && !fits) {
            if (sh <= BODY_H * 0.85) newPage(); // sub-bab pendek (muat 1 halaman): selalu pindah utuh, termasuk di halaman pembuka bab
            else if (y - MB < BODY_H * 0.25) newPage(); // judul tidak boleh mulai di 25% bawah halaman
          }
          need(45 + coreAt(blocks, bi + 1));
          secs.push({ title: clean(b.text), page: pdf.getPageCount(), y0: y, h: sh, chap: ci, coreStart: 0 });
          y -= 10;
          const ls = wrap([{ t: b.text }], 13, LW - 12, F.b);
          const h = ls.length * 17;
          pg.drawRectangle({ x: ML, y: y - h + 1, width: 3, height: h - 2, color: ACC });
          for (const l of ls) { y -= 17; drawLine(pg, l, ML + 10, y + 4, 13, INK); }
          y -= 6;
          break;
        }
        case "h3": { const sh = 34 + sectionH(blocks, bi + 1, ["h1", "h2", "h3", "pagebreak"]); if (y < H - MT - 1 && y - sh < MB && (sh <= BODY_H * 0.6 || y - MB < BODY_H * 0.2)) newPage(); }
          need(34 + coreAt(blocks, bi + 1)); y -= 4; para([{ t: b.text }], { size: 11, font: F.sb, color: ACC, gap: 3 }); break;
        case "p": {
          const nx = blocks[bi + 1];
          para(b.runs, { keepNext: isIntro(b, nx) ? firstAt(blocks, bi + 1) : 0 });
          break;
        }
        case "list": renderList(b.items); break;
        case "table": drawTable(b.rows); break;
        case "callout": renderCallout(b); break;
        case "quote": {
          const ls = wrap(b.runs.map((r) => ({ ...r, i: true })), BODY + 1, LW - 24);
          const lead = (BODY + 1) * LEAD;
          need(ls.length * lead + 10);
          const top = y;
          for (const l of ls) { y -= lead; drawLine(pg, l, ML + 18, y + 3, BODY + 1, mix(INK, 0.15)); }
          pg.drawRectangle({ x: ML + 4, y, width: 2.5, height: top - y, color: ACC });
          y -= BODY;
          break;
        }
        case "hr": need(20); y -= 8; pg.drawLine({ start: { x: ML + LW / 2 - 30, y }, end: { x: ML + LW / 2 + 30, y }, thickness: 0.8, color: ACC }); y -= 12; break;
        case "pagebreak": newPage(); break;
        case "lines": {
          for (let i = 0; i < b.n; i++) { need(22); y -= 22; pg.drawLine({ start: { x: ML, y }, end: { x: ML + LW, y }, thickness: 0.5, color: mix(INK, 0.75) }); }
          y -= 8;
          break;
        }
      }
      if (isCore) cur!.coreStart = pdf.getPageCount();
      const cs = secs[secs.length - 1];
      if (cs && cs.chap === ci && b.type !== "pagebreak" && b.type !== "h1") cs.last = pdf.getPageCount();
    }
    const last = secs[secs.length - 1];
    if (last && last.chap === ci) closeSec(last);
  });

  // ---------- SAMPUL BELAKANG ----------
  if (o.blurb && !wb) {
    const bp = pdf.addPage([W, H]);
    bp.drawRectangle({ x: 0, y: 0, width: W, height: H, color: INK });
    bp.drawRectangle({ x: ML, y: H - 92, width: 36, height: 4, color: ACC });
    let by = H - 110;
    for (const l of wrap([{ t: o.title }], 18, LW, F.xb)) { by -= 22; drawLine(bp, l, ML, by, 18, WHITE); }
    by -= 14;
    for (const b of parseBlocks(o.blurb)) {
      if (b.type === "p") { for (const l of wrap(b.runs, 10, LW)) { by -= 15; if (by < 60) break; drawLine(bp, l, ML, by, 10, mix(INK, 0.85)); } by -= 6; }
      else if (b.type === "list") for (const it of b.items) { for (const [li, l] of wrap(it.runs, 10, LW - 14).entries()) { by -= 15; if (by < 60) break; if (li === 0) bp.drawCircle({ x: ML + 3, y: by + 3.5, size: 1.8, color: ACC }); drawLine(bp, l, ML + 14, by, 10, mix(INK, 0.85)); } }
    }
    if (o.author) bp.drawText(clean(o.author), { x: ML, y: 40, size: 9, font: F.sb, color: ACC });
  }

  // ---------- DAFTAR ISI ----------
  const tocLinks: { page: PDFPage; rect: number[]; target: number }[] = [];
  tocPages.forEach((tp, i) => {
    let ty = H - MT;
    if (i === 0) {
      tp.drawRectangle({ x: ML, y: ty + 4, width: 30, height: 4, color: ACC });
      tp.drawText(wb ? "Isi Workbook" : "Daftar Isi", { x: ML, y: ty - 22, size: 20, font: F.xb, color: INK });
      ty -= 56;
    }
    for (const t of toc.slice(i * 16, i * 16 + 16)) {
      const n = String(t.page);
      if (t.label) tp.drawText(t.label, { x: ML, y: ty + 11, size: 6.8, font: F.xb, color: ACC });
      const titleLine = wrap([{ t: t.title }], 10.5, LW - 40, F.sb)[0];
      drawLine(tp, titleLine, ML, ty, 10.5, INK);
      const nx = W - MR - F.b.widthOfTextAtSize(n, 10.5);
      const dotsFrom = ML + titleLine.width + 6;
      for (let dx = dotsFrom; dx < nx - 6; dx += 4) tp.drawCircle({ x: dx, y: ty + 3, size: 0.45, color: MUTED });
      tp.drawText(n, { x: nx, y: ty, size: 10.5, font: F.b, color: ACC });
      tocLinks.push({ page: tp, rect: [ML, ty - 4, W - MR, ty + 18], target: t.page });
      ty -= 28;
    }
  });

  // ---------- HEADER & FOOTER ----------
  const all = pdf.getPages();
  const firstBody = all.indexOf(bodyPages[0]);
  const shortTitle = clean(o.title).slice(0, 48);
  all.forEach((p, i) => {
    if (i < firstBody || !bodyPages.includes(p)) {
      if (tocPages.includes(p)) { const n = String(i + 1); p.drawText(n, { x: (W - F.m.widthOfTextAtSize(n, 8)) / 2, y: 26, size: 8, font: F.m, color: MUTED }); }
      return;
    }
    const n = String(i + 1);
    p.drawText(n, { x: i % 2 ? W - MR - F.b.widthOfTextAtSize(n, 8) : ML, y: 26, size: 8, font: F.b, color: ACC });
    const hdr = headerOf.get(p);
    if (hdr) {
      p.drawText(shortTitle, { x: ML, y: H - 32, size: 7, font: F.m, color: MUTED });
      const ht = clean(hdr).slice(0, 40);
      p.drawText(ht, { x: W - MR - F.m.widthOfTextAtSize(ht, 7), y: H - 32, size: 7, font: F.m, color: MUTED });
      p.drawLine({ start: { x: ML, y: H - 38 }, end: { x: W - MR, y: H - 38 }, thickness: 0.4, color: mix(INK, 0.85) });
    }
  });
  // ---------- NAVIGASI: daftar isi bisa diklik + bookmark (H1 > H2) ----------
  const ctx = pdf.context;
  const pageRef = (n: number) => all[Math.min(Math.max(n - 1, 0), all.length - 1)].ref;
  const dest = (n: number) => ctx.obj([pageRef(n), PDFName.of("XYZ"), PDFNull, PDFNull, PDFNull]);
  for (const l of tocLinks) {
    const annot = ctx.register(ctx.obj({ Type: "Annot", Subtype: "Link", Rect: l.rect, Border: [0, 0, 0], Dest: dest(l.target) }));
    const annots = l.page.node.lookup(PDFName.of("Annots"));
    if (annots instanceof PDFArray) annots.push(annot); else l.page.node.set(PDFName.of("Annots"), ctx.obj([annot]));
  }
  type OL = { title: string; page: number; kids: OL[] };
  const tree: OL[] = toc.map((t) => ({ title: (t.label && !/^(LAMPIRAN)$/.test(t.label) ? `${t.label[0]}${t.label.slice(1).toLowerCase()}: ` : "") + t.title, page: t.page, kids: secs.filter((sc) => sc.chap === t.chap && sc.page >= t.page).map((sc) => ({ title: sc.title, page: sc.page, kids: [] })) }));
  if (tree.length) {
    const rootRef = ctx.nextRef();
    const build = (items: OL[], parent: PDFRef): PDFRef[] => {
      const refs = items.map(() => ctx.nextRef());
      items.forEach((it, i) => {
        const kidRefs = build(it.kids, refs[i]);
        const d: Record<string, unknown> = { Title: PDFHexString.fromText(it.title), Parent: parent, Dest: dest(it.page) };
        if (i > 0) d.Prev = refs[i - 1];
        if (i < items.length - 1) d.Next = refs[i + 1];
        if (kidRefs.length) { d.First = kidRefs[0]; d.Last = kidRefs[kidRefs.length - 1]; d.Count = PDFNumber.of(-kidRefs.length); }
        ctx.assign(refs[i], ctx.obj(d as never));
      });
      return refs;
    };
    const top = build(tree, rootRef);
    ctx.assign(rootRef, ctx.obj({ Type: "Outlines", First: top[0], Last: top[top.length - 1], Count: PDFNumber.of(top.length) }));
    pdf.catalog.set(PDFName.of("Outlines"), rootRef);
    pdf.catalog.set(PDFName.of("PageMode"), PDFName.of("UseOutlines"));
  }
  o.onReport?.({ pages: all.length, splitSections: split });
  return Buffer.from(await pdf.save());
}
