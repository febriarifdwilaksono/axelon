// Cek bentuk naskah (bukan kualitas): kata vs anggaran, judul, placeholder, filler, kalimat panjang.
export const FILLER = [
  "di era digital ini", "di era modern ini", "tidak dapat dipungkiri", "tidak bisa dipungkiri", "perlu diingat bahwa",
  "penting untuk dicatat", "dalam dunia yang serba", "seperti yang kita ketahui", "pada dasarnya", "tak bisa dipungkiri",
  "mari kita selami", "mari kita bahas", "kunci sukses", "buka potensi", "sangat sangat", "benar-benar penting",
  "bukan hanya", "lebih dari sekadar", "di zaman sekarang", "rahasia sukses",
];

export type BabCek = { path: string; judul: string; kata: number; target?: number; status: "OK" | "WARN" | "OUT" | "NO-#"; catatan: string[] };

export function cekBab(path: string, md: string, target?: number): BabCek {
  const lines = md.split("\n");
  const first = lines.find((l) => l.trim()) ?? "";
  const judul = first.replace(/^#\s*/, "").trim();
  const plain = md.replace(/```[\s\S]*?```/g, "").replace(/[#>*_`|-]/g, " ");
  const kata = plain.split(/\s+/).filter(Boolean).length;
  const catatan: string[] = [];
  let status: BabCek["status"] = "OK";
  if (!/^#\s/.test(first)) { status = "NO-#"; catatan.push("Baris pertama harus judul bab diawali '# '."); }
  if (target && (kata < target * 0.85 || kata > target * 1.15)) {
    if (status === "OK") status = "OUT";
    catatan.push(`Jumlah kata ${kata}, anggaran ${target} (batas ±15%).`);
  }
  const ph = md.match(/\[(CERITA PENULIS|ISI)[^\]]*\]|\[___\]/g) ?? [];
  if (ph.length) catatan.push(`${ph.length} placeholder masih perlu diisi penulis.`);
  const low = md.toLowerCase();
  const fil = FILLER.filter((f) => low.includes(f));
  if (fil.length) catatan.push(`Frasa klise: ${fil.join(", ")}.`);
  const panjang = plain.split(/(?<=[.!?])\s+/).filter((k) => k.split(/\s+/).filter(Boolean).length > 35).length;
  if (panjang) catatan.push(`${panjang} kalimat lebih dari 35 kata.`);
  // Standar tampilan & struktur (STANDAR EBOOK)
  const inti = /C(0[1-9]|[1-8]\d)\.md$/.test(path);
  const struktur: string[] = [];
  if (inti) {
    if (!/^>\s*\[!RINGKASAN\]/m.test(md)) struktur.push("kotak > [!RINGKASAN]");
    if (!/^>\s*\[!(PENTING|TIPS|CONTOH|STUDI KASUS|LATIHAN|AKSI|RUMUS|CATATAN|PERINGATAN)\]/m.test(md)) struktur.push("minimal satu kotak tujuan/contoh/tips");
    if ((md.match(/^## /gm) ?? []).length < 3) struktur.push("minimal 3 sub-bab '## '");
  }
  const salahKotak = (md.match(/^>\s*\[![^\]]*\]/gm) ?? []).filter((x) => !/\[!(TIPS|PENTING|PERINGATAN|CONTOH|STUDI KASUS|LATIHAN|RINGKASAN|AKSI|CATATAN|RUMUS)\]/i.test(x));
  if (salahKotak.length) struktur.push(`jenis kotak tidak dikenal: ${salahKotak.join(", ")}`);
  const paraPanjang = md.split(/\n\s*\n/).filter((b) => !/^\s*[#>|\-\d]/.test(b) && b.split(/\s+/).length > 90).length;
  if (paraPanjang) struktur.push(`${paraPanjang} paragraf lebih dari 90 kata (pecah)`);
  if (/\p{Extended_Pictographic}/u.test(md)) struktur.push("hapus emoji");
  // Penyusunan halaman: sub-bab ringkas, daftar pendek, poin pendek, tabel isian pendek
  const sub = md.split(/^## /m).slice(1).map((x) => ({ j: x.split("\n")[0].trim(), w: x.replace(/[#>*_`|-]/g, " ").split(/\s+/).filter(Boolean).length }));
  const subPanjang = sub.filter((x) => x.w > 350).map((x) => `"${x.j}" (${x.w} kata)`);
  const duaTopik = sub.filter((x) => /\s(dan|&)\s/i.test(x.j)).map((x) => `"${x.j}"`);
  if (duaTopik.length) struktur.push(`judul sub-bab mungkin berisi dua topik (satu heading = satu topik): ${duaTopik.join(", ")}`);
  const judulPanjang = sub.filter((x) => x.j.split(/\s+/).length > 8).map((x) => `"${x.j}"`);
  if (judulPanjang.length) struktur.push(`judul sub-bab lebih dari 8 kata: ${judulPanjang.join(", ")}`);
  if (subPanjang.length) struktur.push(`sub-bab lebih dari 350 kata, pecah atau pakai ###: ${subPanjang.join(", ")}`);
  let run = 0, maxRun = 0, poinPanjang = 0;
  for (const l of lines) {
    const m = l.match(/^\s*(?:[-*+]|\d+[.)])\s+(.*)/);
    if (m) { run++; maxRun = Math.max(maxRun, run); if (m[1].split(/\s+/).length > 30) poinPanjang++; }
    else if (l.trim()) run = 0;
  }
  if (maxRun > 7) struktur.push(`ada daftar ${maxRun} poin (maks 7, kelompokkan dengan judul kecil tebal)`);
  if (poinPanjang) struktur.push(`${poinPanjang} poin daftar lebih dari 30 kata (pecah)`);
  const tabelPanjang = md.split(/\n(?!\|)/).filter((b) => (b.match(/^\|/gm) ?? []).length > 10).length;
  if (tabelPanjang) struktur.push(`${tabelPanjang} tabel lebih dari 8 baris isi`);
  const pengantar = (md.match(/^[^\n#>|\-\d][^\n]{180,}:\s*$/gm) ?? []).length;
  if (pengantar) struktur.push(`${pengantar} kalimat pengantar daftar/tabel terlalu panjang (maks 2 baris)`);
  // Gaya & EYD V
  const AI = ["mari kita", "penting untuk diingat", "pada akhirnya", "dengan kata lain", "tidak hanya itu", "kesimpulannya"];
  const aiN = AI.reduce((a, f) => a + (low.split(f).length - 1), 0);
  if (aiN > 1) catatan.push(`Gaya: ${aiN} penanda gaya AI (${AI.filter((f) => low.includes(f)).join(", ")}); maksimal 1 per bab.`);
  const rpSalah = (md.match(/Rp\.?\s+\d|\d,-/g) ?? []).length;
  if (rpSalah) catatan.push(`EYD: ${rpSalah} penulisan uang salah (tulis "Rp25.000", tanpa spasi/titik setelah Rp dan tanpa ",-").`);
  const prosa = lines.filter((l) => l.trim() && !/^\s*([#>|]|[-*+]\s|\d+[.)]\s)/.test(l)).join("\n");
  const angkaAwal = (prosa.match(/(^|[.!?]\s+)\d/gm) ?? []).length;
  if (angkaAwal) catatan.push(`EYD: ${angkaAwal} kalimat diawali angka (tulis dengan huruf atau ubah susunan kalimat).`);
  if (struktur.length) catatan.push(`Struktur: ${struktur.join("; ")}.`);
  if (status === "OK" && (fil.length || panjang || struktur.length || catatan.some((c) => c.startsWith("Gaya") || c.startsWith("EYD")))) status = "WARN";
  return { path, judul, kata, target, status, catatan };
}

/** Ambil anggaran kata per bab dari outline: baris tabel yang memuat kode Cxx dan angka di kolom terakhir. */
export function anggaranDariOutline(outline: string | null) {
  const m = new Map<string, number>();
  if (!outline) return m;
  for (const l of outline.split("\n")) {
    const kode = l.match(/\bC(\d{2})\b/);
    const cols = l.split("|").map((c) => c.trim()).filter(Boolean);
    const n = Number((cols[cols.length - 1] ?? "").replace(/[^\d]/g, ""));
    if (kode && n > 50 && n < 50000) m.set(`naskah/C${kode[1]}.md`, n);
  }
  return m;
}

export function ringkasCek(hasil: BabCek[]) {
  if (!hasil.length) return "Belum ada bab di naskah/C00.md ... naskah/C99.md.";
  const gagal = hasil.filter((h) => h.status === "OUT" || h.status === "NO-#").length;
  const rows = hasil.map((h) => `- ${h.status} ${h.path} "${h.judul}" ${h.kata} kata${h.target ? `/${h.target}` : ""}${h.catatan.length ? ": " + h.catatan.join(" ") : ""}`);
  const total = hasil.reduce((a, h) => a + h.kata, 0);
  return `${gagal ? `GAGAL: ${gagal} bab harus diperbaiki.` : "LOLOS cek bentuk."} Total ${total.toLocaleString("id-ID")} kata, ${hasil.length} bab.\n${rows.join("\n")}`;
}
