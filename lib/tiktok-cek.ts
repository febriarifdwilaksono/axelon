// Cek otomatis hasil agen TikTok (dipakai alat cek_tiktok). Angka dari lib/standar-tiktok.ts.
import { PENUTUP_DILARANG, TT, UMPAN_KLIK } from "./standar-tiktok";
import { pecahKalimat, sukuKata } from "./tiktok-suara";

export type Temuan = { level: "MASALAH" | "PERINGATAN"; pesan: string };
export type HasilCek = { judul: string; temuan: Temuan[]; info: string[] };

const M = (pesan: string): Temuan => ({ level: "MASALAH", pesan });
const W = (pesan: string): Temuan => ({ level: "PERINGATAN", pesan });
const kata = (s: string) => s.replace(/\[[^\]]*\]/g, " x ").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const plain = (s: string) => s.replace(/\*\*|__|`/g, "").trim();

// Kata yang hampir selalu berisiko di konten jualan (peringatan; jadi MASALAH kalau tercantum di DILARANG docs/klaim.md).
const RISIKO = ["dijamin", "garansi hasil", "100%", "pasti berhasil", "pasti laku", "menyembuhkan", "mengobati", "obat ", "permanen", "tanpa efek samping", "terbaik", "nomor 1", "no. 1", "no.1", "paling ampuh", "termurah", "memutihkan", "instan", "anti gagal"];
const HASHTAG_KOSONG = ["#fyp", "#foryou", "#foryoupage", "#viral", "#xyzbca", "#fypシ", "#trending"];

/** Ambil daftar kata/klaim terlarang dari docs/klaim.md (bagian "DILARANG:"). */
export function dilarangDari(klaim: string | null): string[] {
  if (!klaim) return [];
  const out: string[] = [];
  let aktif = false;
  for (const line of klaim.split("\n")) {
    const l = plain(line.replace(/^#+\s*/, ""));
    if (/^DILARANG\b/i.test(l)) { aktif = true; const rest = l.replace(/^DILARANG\s*:?\s*/i, ""); if (rest) out.push(...rest.split(/[,;]/)); continue; }
    if (/^(BOLEH|BELUM ADA|ASUMSI|CATATAN)\b/i.test(l)) { aktif = false; continue; }
    if (aktif && /^[-*•]\s+/.test(l)) out.push(l.replace(/^[-*•]\s+/, "").split(/[(:—–]/)[0]);
  }
  return out.map((x) => x.replace(/["“”']/g, "").trim().toLowerCase()).filter((x) => x.length >= 3 && x.length <= 40);
}

function cekJudul(judul: string | null, lokasi: string): Temuan[] {
  if (!judul) return [M(`${lokasi}: baris 'JUDUL:' tidak ada (judul dibuat sebelum naskah).`)];
  const out: Temuan[] = [];
  const j = judul.split("\n")[0].trim();
  if (j.length < TT.judulMin || j.length > TT.judulMaks) out.push(M(`${lokasi}: judul ${j.length} huruf (harus ${TT.judulMin}-${TT.judulMaks}).`));
  if (/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/u.test(j)) out.push(M(`${lokasi}: judul memuat emoji.`));
  if (/[<>{}]/.test(j)) out.push(M(`${lokasi}: judul memuat < > { }.`));
  const huruf = j.replace(/[^\p{L}]/gu, "");
  if (huruf.length >= 6 && huruf === huruf.toUpperCase()) out.push(M(`${lokasi}: judul HURUF BESAR SEMUA.`));
  const umpan = UMPAN_KLIK.filter((u) => j.toLowerCase().includes(u));
  if (umpan.length) out.push(M(`${lokasi}: kata umpan klik di judul: ${umpan.join(", ")}.`));
  return out;
}

function cekKlaim(teks: string, dilarang: string[], lokasi: string): Temuan[] {
  const t = ` ${teks.toLowerCase()} `;
  const out: Temuan[] = [];
  for (const d of dilarang) if (t.includes(d)) out.push(M(`${lokasi}: memuat "${d}" yang ada di DILARANG (docs/klaim.md).`));
  for (const r of RISIKO) if (t.includes(r) && !dilarang.includes(r.trim())) out.push(W(`${lokasi}: kata berisiko "${r.trim()}" — pastikan ada buktinya di docs/klaim.md BOLEH, atau hapus.`));
  return out;
}

/** Tabel markdown → baris (tiap baris = array sel), kolom pertama header. */
export function tabel(md: string): { header: string[]; rows: string[][] }[] {
  const out: { header: string[]; rows: string[][] }[] = [];
  const lines = md.split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s*\|/.test(lines[i]) || !/^\s*\|?\s*:?-{2,}/.test(lines[i + 1] ?? "")) continue;
    const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => plain(c));
    const header = cells(lines[i]).map((h) => h.toLowerCase());
    const rows: string[][] = [];
    let j = i + 2;
    for (; j < lines.length && /^\s*\|/.test(lines[j]); j++) rows.push(cells(lines[j]));
    out.push({ header, rows });
    i = j;
  }
  return out;
}
const kol = (header: string[], ...nama: string[]) => header.findIndex((h) => nama.some((n) => h.includes(n)));

export function cekKalender(md: string | null, pilarDoc: string | null, dilarang: string[]): HasilCek {
  const h: HasilCek = { judul: "Kalender (strategi/kalender.md)", temuan: [], info: [] };
  if (!md) { h.temuan.push(M("strategi/kalender.md belum ada.")); return h; }
  const t = tabel(md).find((x) => kol(x.header, "kode") >= 0);
  if (!t) { h.temuan.push(M("Tidak ada tabel dengan kolom Kode. Format: | Kode | Tanggal | Hari | Jam | Pilar | Format | Topik | Hook | CTA |")); return h; }
  const iK = kol(t.header, "kode"), iT = kol(t.header, "tanggal"), iP = kol(t.header, "pilar"), iH = kol(t.header, "hook"), iJ = kol(t.header, "jam"), iC = kol(t.header, "cta"), iTp = kol(t.header, "topik");
  for (const [nama, i] of [["Tanggal", iT], ["Pilar", iP], ["Hook", iH], ["Jam", iJ], ["CTA", iC], ["Topik", iTp]] as const) if (i < 0) h.temuan.push(M(`Kolom ${nama} tidak ada.`));
  const rows = t.rows.filter((r) => /TT\d{2,3}/i.test(r[iK] ?? ""));
  const target = Number(md.match(/TARGET:\s*(\d+)/i)?.[1] ?? 0);
  h.info.push(`${rows.length} video di kalender${target ? ` (target ${target})` : ""}.`);
  if (!rows.length) h.temuan.push(M("Tidak ada baris berkode TT01, TT02, ..."));
  if (target && rows.length !== target) h.temuan.push(M(`Jumlah video ${rows.length} tidak sama dengan TARGET ${target}.`));
  if (!target) h.temuan.push(W("Tulis 'TARGET: <jumlah video>' di atas tabel."));
  const kode = rows.map((r) => (r[iK].match(/TT\d{2,3}/i)?.[0] ?? "").toUpperCase());
  const dup = kode.filter((k, i) => kode.indexOf(k) !== i);
  if (dup.length) h.temuan.push(M(`Kode ganda: ${[...new Set(dup)].join(", ")}.`));
  kode.forEach((k, i) => { if (k !== `TT${String(i + 1).padStart(2, "0")}`) h.temuan.push(W(`Baris ${i + 1}: kode ${k} tidak berurutan (harusnya TT${String(i + 1).padStart(2, "0")}).`)); });
  const tgl: number[] = [];
  rows.forEach((r, i) => {
    const k = kode[i] || `baris ${i + 1}`;
    if (iT >= 0) {
      const m = (r[iT] ?? "").match(/(\d{4})-(\d{2})-(\d{2})/);
      if (!m) h.temuan.push(M(`${k}: tanggal harus YYYY-MM-DD.`));
      else tgl.push(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    }
    if (iH >= 0) {
      const hook = r[iH] ?? "";
      if (!hook.trim()) h.temuan.push(M(`${k}: hook kosong.`));
      else if (kata(hook) > TT.hookMaksKata) h.temuan.push(M(`${k}: hook ${kata(hook)} kata (maks ${TT.hookMaksKata}).`));
    }
    if (iP >= 0 && !(r[iP] ?? "").trim()) h.temuan.push(M(`${k}: pilar kosong.`));
    if (iC >= 0 && !(r[iC] ?? "").trim()) h.temuan.push(M(`${k}: CTA kosong.`));
    h.temuan.push(...cekKlaim(r.join(" "), dilarang, k));
  });
  if (tgl.length) {
    const hari = tgl.map((x) => new Date(x).toISOString().slice(0, 10));
    const ganda = hari.filter((x, i) => hari.indexOf(x) !== i);
    if (ganda.length) h.temuan.push(M(`Lebih dari 1 video di tanggal ${[...new Set(ganda)].join(", ")}.`));
    const span = (Math.max(...tgl) - Math.min(...tgl)) / 86400_000;
    if (span > 30) h.temuan.push(M(`Rentang kalender ${Math.round(span)} hari (maks 30).`));
    for (let i = 1; i < tgl.length; i++) if (tgl[i] < tgl[i - 1]) { h.temuan.push(W("Tanggal tidak urut naik.")); break; }
  }
  if (iP >= 0 && rows.length) {
    const hit = new Map<string, number>();
    for (const r of rows) { const p = (r[iP] ?? "").toLowerCase().trim(); if (p) hit.set(p, (hit.get(p) ?? 0) + 1); }
    h.info.push(`Sebaran pilar: ${[...hit.entries()].map(([p, n]) => `${p} ${n}`).join(", ")}.`);
    for (const [p, n] of hit) if (n < 2 && rows.length >= 6) h.temuan.push(W(`Pilar "${p}" hanya ${n} video (minimal 2).`));
    if (hit.size > 4) h.temuan.push(W(`${hit.size} nama pilar berbeda; pakai nama pilar yang sama persis dengan strategi/pilar.md (3-4 pilar).`));
    if (pilarDoc) for (const p of hit.keys()) if (!pilarDoc.toLowerCase().includes(p)) h.temuan.push(W(`Pilar "${p}" tidak ditemukan di strategi/pilar.md.`));
  }
  return h;
}

export function cekNaskah(md: string | null, dilarang: string[], kode: string): HasilCek {
  const h: HasilCek = { judul: `Naskah ${kode} (konten/${kode}/naskah.md)`, temuan: [], info: [] };
  if (!md) { h.temuan.push(M(`konten/${kode}/naskah.md belum ada.`)); return h; }
  const hooks = [...md.matchAll(/^\s*[-*]?\s*\**HOOK\s+([A-C])\**\s*:\s*(.+)$/gim)];
  if (hooks.length < 3) h.temuan.push(M(`Hook baru ${hooks.length}; wajib 3 baris 'HOOK A:', 'HOOK B:', 'HOOK C:'.`));
  for (const x of hooks) if (kata(x[2]) > TT.hookMaksKata) h.temuan.push(M(`HOOK ${x[1]}: ${kata(x[2])} kata (maks ${TT.hookMaksKata}).`));
  if (!/^\s*\**REKOMENDASI\**\s*:/im.test(md)) h.temuan.push(W("Belum ada baris 'REKOMENDASI: A/B/C'."));
  h.temuan.push(...cekJudul(field(md, "JUDUL"), "Naskah"));
  const durasi = Number(md.match(/DURASI\s*:\s*(\d+)/i)?.[1] ?? 0);
  if (!durasi) h.temuan.push(M("Tulis 'DURASI: <detik>' (target durasi)."));
  const ctas = md.match(/^\s*[-*]?\s*\**CTA\**\s*:/gim) ?? [];
  if (ctas.length !== 1) h.temuan.push(M(`Baris 'CTA:' harus tepat 1 (sekarang ${ctas.length}).`));
  const t = tabel(md).find((x) => kol(x.header, "detik") >= 0);
  if (!t) { h.temuan.push(M("Tidak ada tabel adegan dengan kolom Detik. Format: | Detik | Visual / arahan kamera | Voice over | Teks layar |")); }
  else {
    const iD = kol(t.header, "detik"), iV = kol(t.header, "voice", "vo", "ucapan", "narasi"), iS = kol(t.header, "teks layar", "teks", "on-screen");
    if (iV < 0) h.temuan.push(M("Kolom Voice over tidak ada."));
    if (iS < 0) h.temuan.push(M("Kolom Teks layar tidak ada."));
    let akhir = 0, mulaiPertama = -1, vo = 0, suku = 0;
    const voTeks: string[] = [];
    t.rows.forEach((r, i) => {
      const m = (r[iD] ?? "").match(/(\d+(?:[.,]\d+)?)\s*[-–—]\s*(\d+(?:[.,]\d+)?)/);
      if (!m) { h.temuan.push(M(`Adegan ${i + 1}: kolom Detik harus rentang, mis. 0-3.`)); return; }
      const a = parseFloat(m[1].replace(",", ".")), b = parseFloat(m[2].replace(",", "."));
      if (i === 0) mulaiPertama = a;
      if (a < akhir - 0.01) h.temuan.push(W(`Adegan ${i + 1}: rentang ${a}-${b} tumpang tindih dengan adegan sebelumnya.`));
      akhir = Math.max(akhir, b);
      if (iS >= 0 && kata(r[iS] ?? "") > TT.teksLayarMaksKata) h.temuan.push(M(`Adegan ${i + 1}: teks layar ${kata(r[iS])} kata (maks ${TT.teksLayarMaksKata}).`));
      if (iV >= 0) { vo += kata(r[iV] ?? ""); suku += (r[iV] ?? "").split(/\s+/).filter(Boolean).reduce((a, w) => a + sukuKata(w), 0); if ((r[iV] ?? "").trim()) voTeks.push(r[iV]); }
    });
    if (mulaiPertama > 0) h.temuan.push(M("Adegan pertama harus mulai di detik 0."));
    if (iS >= 0 && t.rows[0] && !(t.rows[0][iS] ?? "").trim()) h.temuan.push(M("Adegan pertama (0-3 detik) wajib punya teks layar berisi hook/kata kunci."));
    const perkiraan = suku ? suku / TT.sukuKataPerDetik : vo / TT.kataPerDetik;
    // Resep YT-Motion: kalimat lisan pendek, hook tanpa sapaan, penutup tanpa like/subscribe, "!" maks 2.
    const kal = voTeks.flatMap(pecahKalimat);
    for (const [i, x] of kal.entries()) if (kata(x) > TT.kalimatMaksKata) h.temuan.push(W(`VO kalimat ${i + 1}: ${kata(x)} kata (maks ${TT.kalimatMaksKata}); pecah jadi dua supaya enak diucapkan.`));
    const semua = voTeks.join(" ");
    if ((semua.match(/!/g) ?? []).length > 2) h.temuan.push(W(`Tanda seru di VO ${(semua.match(/!/g) ?? []).length} kali (maks 2).`));
    if (/\(|\)|[\u{1F000}-\u{1FFFF}]/u.test(semua)) h.temuan.push(W("VO memuat kurung atau emoji; suara AI akan membacanya aneh."));
    if (kal[0] && /^(halo|hai|hi|assalamu|selamat (pagi|siang|sore|malam)|guys|teman-teman)/i.test(kal[0])) h.temuan.push(M("Kalimat pertama VO dibuka sapaan; hook harus langsung ke hal paling menarik."));
    const lower = ` ${semua.toLowerCase()} `;
    const pantang = PENUTUP_DILARANG.filter((x) => new RegExp(`(?<![\\p{L}])${x}(?![\\p{L}])`, "u").test(lower));
    if (pantang.length) h.temuan.push(M(`VO memuat ajakan/penutup terlarang: ${pantang.join(", ")}. Ganti dengan ajakan komentar yang bisa dijawab satu kata/angka/pilihan.`));
    if (kal.length) h.info.push(`VO ${kal.length} kalimat, ${suku} suku kata.`);
    h.info.push(`Tabel ${t.rows.length} adegan, berakhir di detik ${akhir}; voice over ${vo} kata ≈ ${Math.round(perkiraan)} detik.`);
    if (durasi && Math.abs(akhir - durasi) > Math.max(2, durasi * 0.1)) h.temuan.push(M(`Adegan berakhir di detik ${akhir}, tidak sesuai DURASI ${durasi}.`));
    if (durasi && vo && perkiraan > durasi * 1.15) h.temuan.push(M(`Voice over terlalu panjang: ${vo} kata ≈ ${Math.round(perkiraan)} detik untuk durasi ${durasi} detik (maks ±${Math.round(durasi * TT.kataPerDetik)} kata).`));
    if (durasi && vo && perkiraan < durasi * 0.5) h.temuan.push(W(`Voice over pendek (${vo} kata) untuk ${durasi} detik; pastikan ada visual/teks yang mengisi.`));
  }
  if (durasi > 90) h.temuan.push(W(`Durasi ${durasi} detik; untuk video jualan/edukasi pendek biasanya 15-45 detik.`));
  h.temuan.push(...cekKlaim(md, dilarang, "Naskah"));
  return h;
}

/** Ambil isi field "KUNCI:" di dokumen (bisa multi-baris sampai field berikutnya). */
export function field(md: string, key: string): string | null {
  const re = new RegExp(`^\\s*\\**${key}\\**\\s*:\\s*(.*)$`, "im");
  const m = md.match(re);
  if (!m) return null;
  const start = (m.index ?? 0) + m[0].length;
  const rest = md.slice(start).split("\n");
  const lines = [m[1]];
  for (const l of rest.slice(1)) {
    if (/^\s*\**[A-Z][A-Z ]{2,}\**\s*:/.test(l) || /^#{1,3}\s/.test(l)) break;
    lines.push(l);
  }
  return lines.join("\n").trim();
}

export function cekCaption(md: string | null, bio: string | null, dilarang: string[], kode: string): HasilCek {
  const h: HasilCek = { judul: `Caption ${kode} (konten/${kode}/caption.md)`, temuan: [], info: [] };
  if (!md) { h.temuan.push(M(`konten/${kode}/caption.md belum ada.`)); return h; }
  const cap = field(md, "CAPTION");
  const tag = field(md, "HASHTAG") ?? "";
  const pin = field(md, "KOMENTAR PIN");
  if (!cap) h.temuan.push(M("Baris 'CAPTION:' tidak ada."));
  else {
    const total = `${cap} ${tag}`.trim().length;
    const baris1 = cap.split(/\n|(?<=[.!?])\s/)[0] ?? "";
    h.info.push(`Caption + hashtag ${total} karakter; kalimat pertama ${baris1.length} karakter.`);
    if (total > TT.captionMaks) h.temuan.push(M(`Caption + hashtag ${total} karakter (maks ${TT.captionMaks}).`));
    if (baris1.length > TT.captionTerlihat) h.temuan.push(W(`Kalimat pertama ${baris1.length} karakter; yang terlihat sebelum "lainnya" ± ${TT.captionTerlihat}.`));
    if (/https?:\/\/|www\./i.test(cap)) h.temuan.push(M("Caption memuat tautan luar."));
    const umpan = UMPAN_KLIK.filter((u) => cap.toLowerCase().includes(u));
    if (umpan.length) h.temuan.push(W(`Caption memuat kata umpan klik: ${umpan.join(", ")}.`));
    if (/suara ai/i.test(cap)) h.temuan.push(W("Caption menyebut 'suara AI'; label konten AI dipasang lewat pengaturan TikTok saat upload."));
  }
  const tags = tag.match(/#[\p{L}\p{N}_]+/gu) ?? [];
  if (tags.length < TT.hashtagMin || tags.length > TT.hashtagMaks) h.temuan.push(M(`Hashtag ${tags.length} (harus ${TT.hashtagMin}-${TT.hashtagMaks}).`));
  const aneh = tags.filter((t) => t.length - 1 < 3 || t.length - 1 > 30 || /_/.test(t));
  if (aneh.length) h.temuan.push(W(`Hashtag sebaiknya 3-30 huruf/angka tanpa garis bawah: ${aneh.join(" ")}.`));
  const judulCap = field(md, "JUDUL");
  if (!judulCap) h.temuan.push(W("Tambahkan baris 'JUDUL:' (sama dengan judul naskah) supaya caption & cover konsisten."));
  const kosong = tags.filter((t) => HASHTAG_KOSONG.includes(t.toLowerCase()));
  if (kosong.length) h.temuan.push(M(`Hashtag pengisi umum: ${kosong.join(" ")}. Ganti dengan topik spesifik.`));
  const dobel = tags.filter((t, i) => tags.map((x) => x.toLowerCase()).indexOf(t.toLowerCase()) !== i);
  if (dobel.length) h.temuan.push(W(`Hashtag ganda: ${dobel.join(" ")}.`));
  if (!pin) h.temuan.push(M("Baris 'KOMENTAR PIN:' tidak ada."));
  else if (pin.length > TT.komentarMaks) h.temuan.push(M(`Komentar pin ${pin.length} karakter (maks ${TT.komentarMaks}).`));
  if (bio !== null) {
    const b = field(bio, "BIO");
    if (!b) h.temuan.push(W("akun/bio.md belum punya baris 'BIO:'."));
    else if (b.length > TT.bioMaks) h.temuan.push(M(`Bio ${b.length} karakter (maks ${TT.bioMaks}).`));
    else h.info.push(`Bio ${b.length}/${TT.bioMaks} karakter.`);
  } else h.temuan.push(W("akun/bio.md belum ada."));
  h.temuan.push(...cekKlaim(`${cap ?? ""} ${tag} ${pin ?? ""}`, dilarang, "Caption"));
  return h;
}

export function cekCover(md: string | null, adaGambar: boolean, meta: string | null, dilarang: string[], kode: string): HasilCek {
  const h: HasilCek = { judul: `Cover ${kode}`, temuan: [], info: [] };
  if (!md) h.temuan.push(M(`konten/${kode}/cover.md belum ada.`));
  const teks = md ? field(md, "TEKS") : null;
  if (md && !teks) h.temuan.push(M("Baris 'TEKS:' (teks cover terpilih) tidak ada."));
  if (teks) {
    if (kata(teks) > TT.coverMaksKata) h.temuan.push(M(`Teks cover ${kata(teks)} kata (maks ${TT.coverMaksKata}).`));
    h.temuan.push(...cekKlaim(teks, dilarang, "Cover"));
  }
  if (!adaGambar) h.temuan.push(M(`Gambar cover media/${kode.toLowerCase()}-cover.jpg belum dibuat (buat_visual nama="${kode.toLowerCase()}-cover").`));
  if (meta) h.info.push(meta);
  return h;
}

export function ringkas(list: HasilCek[]) {
  const masalah = list.reduce((a, x) => a + x.temuan.filter((t) => t.level === "MASALAH").length, 0);
  const warn = list.reduce((a, x) => a + x.temuan.filter((t) => t.level === "PERINGATAN").length, 0);
  const body = list.map((x) => `## ${x.judul}\n${x.info.map((i) => `- ${i}`).join("\n")}${x.info.length ? "\n" : ""}${x.temuan.length ? x.temuan.map((t) => `- ${t.level}: ${t.pesan}`).join("\n") : "- Lolos, 0 masalah."}`).join("\n\n");
  return `HASIL CEK: ${masalah} masalah, ${warn} peringatan.\n\n${body}\n\nMASALAH wajib diperbaiki lalu cek ulang sampai 0. PERINGATAN perbaiki atau jelaskan alasannya ke direktur.`;
}
