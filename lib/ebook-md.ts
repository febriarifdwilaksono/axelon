// Parser markdown sederhana untuk naskah ebook (dipakai PDF & EPUB).
// Konvensi khusus Axelon:
//   > [!TIPS] Judul opsional        kotak callout (TIPS, PENTING, CONTOH, STUDI KASUS, LATIHAN, RINGKASAN, AKSI, CATATAN, RUMUS, PERINGATAN)
//   > isi callout (paragraf / daftar)
//   ---                              garis pemisah
//   \pagebreak  atau  <!-- pagebreak -->   halaman baru
//   [GARIS: 5]                       5 baris kosong untuk ditulis tangan (workbook)
//   ____                             isian kosong

export type Run = { t: string; b?: boolean; i?: boolean; code?: boolean };
export type Item = { runs: Run[]; check?: boolean; n?: number };
export type Block =
  | { type: "h1" | "h2" | "h3"; text: string }
  | { type: "p"; runs: Run[] }
  | { type: "list"; items: Item[] }
  | { type: "table"; rows: string[][] }
  | { type: "callout"; kind: string; title?: string; body: Block[] }
  | { type: "quote"; runs: Run[] }
  | { type: "hr" }
  | { type: "pagebreak" }
  | { type: "lines"; n: number };

export function parseInline(s: string): Run[] {
  const out: Run[] = [];
  const re = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|(?<![\w*])\*[^*\s][^*]*\*(?!\w)|`[^`]+`)/g;
  let last = 0;
  for (const m of s.matchAll(re)) {
    if (m.index! > last) out.push({ t: s.slice(last, m.index) });
    const t = m[0];
    if (t.startsWith("***")) out.push({ t: t.slice(3, -3), b: true, i: true });
    else if (t.startsWith("**")) out.push({ t: t.slice(2, -2), b: true });
    else if (t.startsWith("`")) out.push({ t: t.slice(1, -1), code: true });
    else out.push({ t: t.slice(1, -1), i: true });
    last = m.index! + t.length;
  }
  if (last < s.length) out.push({ t: s.slice(last) });
  return out.map((r) => ({ ...r, t: r.t.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, "$1 ($2)") }));
}

// Sel tabel: "- [ ]", "[ ]", "[x]" atau "☐" jadi kotak centang
const boxCell = (c: string) => c.replace(/^(?:[-*+]\s*)?\[(?: |x|X)?\]\s*/, "☐ ").replace(/(^|\s)\[ \](?=\s|$)/g, "$1☐").trim();
const cells = (l: string) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => boxCell(c.trim()));

export function parseBlocks(md: string): Block[] {
  const lines = md.replace(/\r/g, "").split("\n");
  const out: Block[] = [];
  let i = 0;
  let para: string[] = [];
  const flush = () => { if (para.length) { out.push({ type: "p", runs: parseInline(para.join(" ")) }); para = []; } };
  while (i < lines.length) {
    const l = lines[i].trimEnd();
    const t = l.trim();
    let m: RegExpMatchArray | null;
    if (!t) { flush(); i++; continue; }
    if (/^(\\pagebreak|<!--\s*pagebreak\s*-->)$/i.test(t)) { flush(); out.push({ type: "pagebreak" }); i++; continue; }
    if ((m = t.match(/^\[GARIS:\s*(\d+)\]$/i))) { flush(); out.push({ type: "lines", n: Math.min(30, Number(m[1])) }); i++; continue; }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(t) && !para.length) { out.push({ type: "hr" }); i++; continue; }
    if ((m = t.match(/^(#{1,3})\s+(.*)/))) { flush(); out.push({ type: (["h1", "h2", "h3"] as const)[m[1].length - 1], text: m[2].replace(/\*\*/g, "").trim() }); i++; continue; }
    if (t.startsWith(">")) {
      flush();
      const q: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) { q.push(lines[i].trim().replace(/^>\s?/, "")); i++; }
      const head = q[0]?.match(/^\[!([A-Za-z ]+)\]\s*(.*)$/);
      if (head) {
        out.push({ type: "callout", kind: head[1].toUpperCase().trim(), title: head[2]?.trim() || undefined, body: parseBlocks(q.slice(1).join("\n")) });
      } else out.push({ type: "quote", runs: parseInline(q.join(" ")) });
      continue;
    }
    if (t.startsWith("|")) {
      flush();
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const r = lines[i].trim();
        if (!/^\|?[\s:|-]+\|?$/.test(r)) rows.push(cells(r));
        i++;
      }
      if (rows.length) out.push({ type: "table", rows });
      continue;
    }
    if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) {
      flush();
      const items: Item[] = [];
      while (i < lines.length && /^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) {
        const li = lines[i].trim();
        const num = li.match(/^(\d+)[.)]\s+(.*)/);
        const chk = li.match(/^[-*+]\s+\[( |x|X)\]\s+(.*)/);
        if (num) items.push({ runs: parseInline(num[2]), n: Number(num[1]) });
        else if (chk) items.push({ runs: parseInline(chk[2]), check: true });
        else items.push({ runs: parseInline(li.replace(/^[-*+]\s+/, "")) });
        i++;
        // baris lanjutan menjorok
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) { items[items.length - 1].runs.push({ t: " " }, ...parseInline(lines[i].trim())); i++; }
      }
      out.push({ type: "list", items });
      continue;
    }
    para.push(t);
    i++;
  }
  flush();
  return out;
}
