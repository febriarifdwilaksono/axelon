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
  if (status === "OK" && (fil.length || panjang)) status = "WARN";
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
