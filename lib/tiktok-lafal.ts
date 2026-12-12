// Lafal & prosodi voice over bahasa Indonesia untuk suara AI (Google Chirp 3 HD / ElevenLabs).
// Diadaptasi dari YT-Motion (server/prosodi.mjs + util.mjs, Des 2026). Teks di layar tidak diubah;
// yang dirapikan hanya teks yang DIUCAPKAN: angka jadi kata, singkatan dieja, kata serapan ditulis menurut lafal Indonesia,
// lalu tiap kalimat diberi nada (laju, jeda sesudahnya, emosi) supaya tidak terdengar datar seperti robot.

// ---------- nada per kalimat ----------
const SEDIH = /\b(sedih|gagal|kecewa|menangis|terpuruk|kehilangan|meninggal|wafat|duka|sakit|kesepian|ditolak|hancur|menyerah)/i;
const TEGANG = /\b(bahaya|berbahaya|ancaman|tekanan|stres|cemas|panik|krisis|perang|darurat|risiko|kecanduan|depresi)/i;
const MARAH = /\b(marah|murka|geram|kesal|muak|benci|keterlaluan|dikhianati|ditipu|tidak adil)/i;
const TAKUT = /\b(takut|ngeri|merinding|seram|hantu|teror|jeritan|mencekam|gemetar|bisikan)/i;
const SENANG = /\b(senang|bahagia|gembira|lega|berhasil|menang|tertawa|asyik|syukur)/i;
const KAGUM = /\b(menakjubkan|takjub|kagum|megah|ajaib|luar biasa|raksasa|terindah|terbesar)/i;

/** laju = kali kecepatan dasar; jeda = detik diam sesudah kalimat; tag = emosi untuk ElevenLabs v3; stab/gaya = voice_settings ElevenLabs; vol = dB. */
export const PROSODI = {
  hook: { laju: 1.06, jeda: 0.42, tag: "[excited]", stab: 0.35, gaya: 0.45, vol: 1 },
  tanya: { laju: 1, jeda: 0.5, tag: "[curious]", stab: 0.4, gaya: 0.35, vol: 0 },
  seru: { laju: 1.05, jeda: 0.38, tag: "[excited]", stab: 0.35, gaya: 0.4, vol: 2 },
  sedih: { laju: 0.92, jeda: 0.55, tag: "[sad]", stab: 0.5, gaya: 0.25, vol: -3 },
  tegang: { laju: 0.95, jeda: 0.45, tag: "[serious]", stab: 0.45, gaya: 0.3, vol: -1 },
  daftar: { laju: 1.02, jeda: 0.32, tag: "", stab: 0.5, gaya: 0.15, vol: 0 },
  penutup: { laju: 0.94, jeda: 0.6, tag: "[warmly]", stab: 0.45, gaya: 0.3, vol: -1 },
  marah: { laju: 1.04, jeda: 0.28, tag: "[serious]", stab: 0.4, gaya: 0.4, vol: 3 },
  senang: { laju: 1.04, jeda: 0.32, tag: "[excited]", stab: 0.4, gaya: 0.35, vol: 2 },
  takut: { laju: 0.93, jeda: 0.55, tag: "[serious]", stab: 0.5, gaya: 0.3, vol: -4 },
  kagum: { laju: 0.96, jeda: 0.48, tag: "[warmly]", stab: 0.45, gaya: 0.35, vol: 0 },
  biasa: { laju: 1, jeda: 0.3, tag: "", stab: 0.5, gaya: 0.15, vol: 0 },
} as const;
export type Nada = keyof typeof PROSODI;

/** Urutan: posisi kalimat (hook/penutup), tanda baca, lalu isi. */
export function nadaKalimat(teks: string, posisi: "hook" | "penutup" | "" = ""): Nada {
  const t = teks.trim();
  if (posisi === "hook") return /\?\s*$/.test(t) ? "tanya" : "hook";
  if (posisi === "penutup") return "penutup";
  if (/\?\s*$/.test(t)) return "tanya";
  if (/!\s*$/.test(t)) return "seru";
  if (SEDIH.test(t)) return "sedih";
  if (MARAH.test(t)) return "marah";
  if (TAKUT.test(t)) return "takut";
  if (TEGANG.test(t)) return "tegang";
  if (KAGUM.test(t)) return "kagum";
  if (SENANG.test(t)) return "senang";
  if ((t.match(/,/g) ?? []).length >= 2) return "daftar";
  return "biasa";
}

/** Tanda baca lisan: koma sebelum kata sambung di kalimat panjang supaya narator bernapas di tempat wajar. */
export function rapikanUcapan(t: string) {
  let s = t.replace(/\s+/g, " ").trim();
  if (s.split(" ").length >= 9) s = s.replace(/([\p{L}\p{N}])\s+(tapi|padahal|namun|sehingga|karena itu|ternyata|lalu|kemudian)\s/giu, "$1, $2 ");
  s = s.replace(/\s*\.{3,}\s*/g, "... ").replace(/,\s*,/g, ",").trim();
  // Titik tiga di ujung kalimat cukup jadi titik; kalau tidak, mesin suara bisa membaca "titik".
  s = s.replace(/(\.\.\.|…)\s*([.!?]?)$/, (_x, _a, b) => b || ".");
  if (s && !/[.!?…]["')\]]*$/.test(s)) s += ".";
  return s;
}

// ---------- angka, tanggal, satuan ----------
const S = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
export function terbilang(x: number): string {
  const n = Math.trunc(x);
  const tail = (r: number) => (r ? " " + terbilang(r) : "");
  if (n < 12) return S[n];
  if (n < 20) return S[n - 10] + " belas";
  if (n < 100) return S[Math.trunc(n / 10)] + " puluh" + tail(n % 10);
  if (n < 200) return "seratus" + tail(n - 100);
  if (n < 1000) return S[Math.trunc(n / 100)] + " ratus" + tail(n % 100);
  if (n < 2000) return "seribu" + tail(n - 1000);
  for (const [v, w] of [[1e12, "triliun"], [1e9, "miliar"], [1e6, "juta"], [1e3, "ribu"]] as const) {
    if (n >= v) return terbilang(n / v) + " " + w + tail(n % v);
  }
  return String(n);
}
const NUM = /\d+(?:[.,]\d+)*/g;
const norm = (x: string) => (/^\d{1,3}([.,]\d{3})+$/.test(x) ? x.replace(/[.,]/g, "") : x.replace(",", "."));
/** Angka jadi kata ("3-5" → "tiga sampai lima", "2,5" → "dua koma lima", "%" → "persen"). */
export function ucapAngka(s: string) {
  return s.replace(/(\d)\s*[-–]\s*(\d)/g, "$1 sampai $2").replace(NUM, (x) => {
    const n = norm(x);
    if (!/^\d{1,15}(\.\d+)?$/.test(n)) return x;
    const [a, b] = n.split(".");
    return terbilang(+a) + (b ? " koma " + [...b].map((d) => S[+d]).join(" ") : "");
  }).replace(/%/g, " persen").replace(/\s+/g, " ").trim();
}
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const SATUAN: [string, string][] = [["km/jam", "kilometer per jam"], ["km/j", "kilometer per jam"], ["km/h", "kilometer per jam"], ["m/s", "meter per detik"], ["°C", "derajat Celsius"], ["°F", "derajat Fahrenheit"], ["°", "derajat"],
  ["km²", "kilometer persegi"], ["m²", "meter persegi"], ["m³", "meter kubik"], ["km", "kilometer"], ["cm", "sentimeter"], ["mm", "milimeter"], ["kg", "kilogram"], ["mg", "miligram"], ["ml", "mililiter"],
  ["ha", "hektare"], ["kHz", "kilohertz"], ["Hz", "hertz"], ["kW", "kilowatt"], ["GB", "gigabita"], ["MB", "megabita"], ["TB", "terabita"], ["mph", "mil per jam"], ["m", "meter"], ["g", "gram"]];
const lepasRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const RE_SATUAN = new RegExp(`(\\d)\\s?(${SATUAN.map(([k]) => lepasRe(k)).join("|")})(?![\\p{L}\\p{N}²³])`, "gu");
/** Tanggal "12/12/2026" → "12 Desember 2026", "pukul 19.30" → "pukul 19 lewat 30", "-5" → "minus 5", "10 kg" → "10 kilogram". */
export function bacaanAngka(t: string) {
  return t
    .replace(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/g, (x, d, m, y) => (+m >= 1 && +m <= 12 && +d >= 1 && +d <= 31 ? `${+d} ${BULAN[m - 1]} ${y}` : x))
    .replace(/\b(pukul|jam)\s+(\d{1,2})[.:](\d{2})\b/gi, (_x, k, h, mn) => `${k} ${+h}${+mn ? " lewat " + +mn : ""}`)
    .replace(/(^|[\s(])[-−](\d)/g, "$1minus $2")
    .replace(RE_SATUAN, (_x, d, u) => `${d} ${SATUAN.find(([k]) => k === u)![1]}`);
}

// ---------- ejaan lisan ----------
const bersihUcapan = (t: string) => t
  .replace(/\p{Extended_Pictographic}|️|‍/gu, "")
  .replace(/[*#_~`<>()[\]{}|]/g, " ")
  .replace(/\s+([,.!?;:])/g, "$1").replace(/\s+/g, " ").trim();
const HURUF: Record<string, string> = { A: "a", B: "be", C: "ce", D: "de", E: "e", F: "ef", G: "ge", H: "ha", I: "i", J: "je", K: "ka", L: "el", M: "em", N: "en", O: "o", P: "pe", Q: "ki", R: "er", S: "es", T: "te", U: "u", V: "ve", W: "we", X: "eks", Y: "ye", Z: "zet" };
/** Selalu dieja walau bisa dibaca sebagai kata. */
export const EJA = new Set(["POV", "CEO", "UFO", "USA", "UKM", "OTA", "ATM", "API", "AIDS", "COD", "BPOM", "UMKM"]);
/** Selalu dibaca sebagai kata walau ada dua konsonan berdampingan. */
export const KATA_UTUH = new Set(["BRIN", "STOP", "PLAN", "SKIP", "TREN", "FLOP", "TRIP", "BLOK", "SALE", "PROMO", "VIRAL", "LIVE", "SHOP"]);
function perlukahEja(w: string) {
  if (KATA_UTUH.has(w) || /^[IVXLCDM]+$/.test(w)) return false;
  if (EJA.has(w)) return true;
  return w.length === 2 || !/[AIUEO]/.test(w) || /[^AIUEO]{2}/.test(w);
}
const ejaHuruf = (w: string) => [...w].map((c) => HURUF[c] ?? c).join(" ");
/** Kata serapan Inggris yang sering dibaca salah oleh suara id-ID. */
export const SERAPAN: [string, string][] = [
  ["content creator", "konten kreator"], ["mindset", "mainset"], ["deadline", "dedlain"], ["feedback", "fidbek"], ["online", "onlain"], ["offline", "oflain"],
  ["update", "apdet"], ["upgrade", "apgred"], ["download", "daunlod"], ["upload", "aplod"], ["review", "riviu"], ["healing", "hiling"],
  ["meeting", "miting"], ["budget", "bajet"], ["smartphone", "smartfon"], ["gadget", "gajet"], ["followers", "folowers"], ["influencer", "influenser"],
  ["skincare", "skinker"], ["overthinking", "overtingking"], ["burnout", "bernaut"], ["self-love", "self lof"],
  ["checkout", "cekaut"], ["pH", "pe ha"], ["flash sale", "fles sel"], ["live", "laif"], ["follow", "folo"],
];
const RE_SERAPAN = SERAPAN.map(([k, v]) => [new RegExp(`(?<![\\p{L}\\p{N}])${lepasRe(k)}(?![\\p{L}\\p{N}])`, "giu"), v] as const);

/** Kamus tambahan dari pengguna (akun/lafal.md: baris "kata = ucapan"); dipasang lebih dulu supaya pilihan pengguna menang. */
export function kamusDari(md: string | null): [string, string][] {
  if (!md) return [];
  const out: [string, string][] = [];
  for (const l of md.split("\n")) {
    const m = l.replace(/^[-*•]\s*/, "").match(/^(.{2,40}?)\s*(?:=|→|->)\s*(.{1,60})$/);
    if (m) out.push([m[1].trim(), m[2].trim()]);
  }
  return out.slice(0, 200);
}

/** Teks yang diucapkan: bersih dari markdown/emoji, mata uang & angka jadi kata, serapan menurut lafal, singkatan dieja. */
export function teksUcapan(t: string, kamus: [string, string][] = []) {
  let s = bersihUcapan(t);
  for (const [k, v] of kamus) s = s.replace(new RegExp(`(?<![\\p{L}\\p{N}])${lepasRe(k)}(?![\\p{L}\\p{N}])`, "giu"), v);
  s = s.replace(/\b(?:Rp\.?|IDR)\s?(\d[\d.,]*)(\s*(?:rb|ribu|jt|juta|miliar|triliun))?/gi, (_x, n, k) => `${n}${(k ?? "").replace(/rb/i, " ribu").replace(/jt/i, " juta")} rupiah`)
    .replace(/(?:US\$|\$|USD)\s?(\d[\d.,]*)(\s*(?:ribu|juta|miliar|triliun))?/g, (_x, n, k) => `${n}${k ?? ""} dolar`)
    .replace(/(\d)\s?rb\b/gi, "$1 ribu").replace(/(\d)\s?jt\b/gi, "$1 juta");
  for (const [re, v] of RE_SERAPAN) s = s.replace(re, v);
  s = s.replace(/\s&\s/g, " dan ");
  s = s.replace(/(?<![\p{L}\p{N}])[A-Z]{2,5}(?![\p{L}\p{N}])/gu, (w) => (perlukahEja(w) ? ejaHuruf(w) : w));
  return ucapAngka(bacaanAngka(s));
}

/** Napas: kalimat ≥ 14 kata tanpa koma diberi jeda pendek di kata sambung pertama sesudah sepertiganya. */
export function napas(s: string) {
  const w = s.split(" ");
  if (w.length >= 14 && !/[,;:]|\[pause/.test(s)) {
    const i = w.findIndex((x, k) => k >= w.length / 3 && k < w.length - 3 && /^(yang|dan|tetapi|tapi|karena|sehingga|untuk|ketika|saat|padahal|namun|agar|supaya|sementara|lalu)$/i.test(x));
    if (i > 0) { w[i] = "[pause short] " + w[i]; return w.join(" "); }
  }
  return s;
}

/** Markup Chirp 3 HD: "..." → [pause]; hook/tanya/penutup diberi [pause short] sesudah tanda ":;—" pertama. */
export function markupChirp(s: string, nada: Nada) {
  let t = s.replace(/\s*\.\.\.\s*/g, " [pause] ");
  if (nada === "hook" || nada === "tanya" || nada === "penutup") t = t.replace(/([:;—])\s*/, "$1 [pause short] ");
  return t.replace(/\s+/g, " ").trim();
}

// ---------- naskah → kalimat ----------
export type Kalimat = { tampil: string; ucap: string; nada: Nada };

/** Pecah teks VO jadi kalimat (tidak memecah singkatan "dr." / angka "2.5"). */
export function pecahKalimat(teks: string) {
  return teks.replace(/\s+/g, " ").trim()
    .split(/(?<=[.!?…])\s+(?=[\p{Lu}\p{N}"“(])/u)
    .map((x) => x.trim()).filter((x) => /[\p{L}\p{N}]/u.test(x));
}

/** Ambil kolom Voice over dari tabel adegan naskah.md (format Bagas), urut. Hook terpilih dipakai di depan kalau VO baris pertama kosong. */
export function voDariNaskah(md: string): string | null {
  const lines = md.split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s*\|/.test(lines[i]) || !/^\s*\|?\s*:?-{2,}/.test(lines[i + 1] ?? "")) continue;
    const sel = (l: string) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.replace(/\*\*|__|`/g, "").trim());
    const head = sel(lines[i]).map((h) => h.toLowerCase());
    const iV = head.findIndex((h) => /voice|^vo\b|ucapan|narasi/.test(h));
    if (iV < 0 || !head.some((h) => h.includes("detik"))) continue;
    const out: string[] = [];
    for (let j = i + 2; j < lines.length && /^\s*\|/.test(lines[j]); j++) {
      const v = (sel(lines[j])[iV] ?? "").replace(/^["“]|["”]$/g, "").trim();
      if (v && !/^[-–—]$/.test(v)) out.push(v);
    }
    if (out.length) return out.join(" ");
  }
  return null;
}

/** Susun kalimat siap ucap: tampil (untuk caption layar) + ucap (untuk mesin suara) + nada. */
export function susunKalimat(teks: string, kamus: [string, string][] = []): Kalimat[] {
  const k = pecahKalimat(teks);
  return k.map((tampil, i) => {
    const nada = nadaKalimat(tampil, i === 0 ? "hook" : i === k.length - 1 && k.length > 2 ? "penutup" : "");
    return { tampil, ucap: napas(rapikanUcapan(teksUcapan(tampil, kamus))), nada };
  });
}

/** Jumlah suku kata kasar (untuk membagi waktu kata di caption). */
export const suku = (s: string) => Math.max(1, (s.toLowerCase().match(/[aiueo]+/g) ?? []).length + 2 * (s.match(/\b[A-Z]{2,}\b/g) ?? []).length + (/\d/.test(s) ? 2 : 0));
