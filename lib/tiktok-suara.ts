// Voice over (teks-ke-suara) untuk video TikTok, mengikuti resep YT-Motion milik owner:
// - kamus lafal (angka → kata, Rp, %, rentang, singkatan dieja, kata serapan ditulis sesuai ucapan)
// - satu kalimat = satu potongan suara, jeda antarkalimat menurut "nada" (hook, tanya, seru, penutup, biasa)
// - rantai vokal: highpass 80 Hz, de-esser, kompresor -20 dB 2,5:1, loudnorm I=-16 TP=-1,5, 48 kHz
// - waktu tiap potongan caption (maks 5 kata, berhenti di tanda baca) dibagi menurut suku kata
// Mesin suara lewat agregator (KIE_API_KEY): premium = elevenlabs/text-to-speech-v4, standar = google/gemini-3-8-flash-lite-tts.
// Mesin "gpu" = VoxCPM 2 di GPU serverless sendiri (lib/vast.ts, VAST_ENDPOINT_SUARA); untung minimal 150%.
import { KALI_MIN, KALI_MIN_GPU, catatBiaya, hargaAman } from "./untung";
import { suaraVox, vastSuaraAktif } from "./vast";
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

// Dua kelas, pelanggan yang memilih: "premium" (ElevenLabs v4, paling natural) dan "standar" (Google Gemini Flash-Lite TTS, lebih murah).
// Keduanya lewat API agregator (KIE_API_KEY) supaya lebih murah; owner 2026-12-13.
// Nama penyedia tidak ditampilkan ke pelanggan; yang tampil hanya nama suara + kelas.
export type Mesin = "premium" | "standar" | "gpu";
type InfoSuara = { mesin: Mesin; id: string; label: string };
const g = (nama: string, label: string): InfoSuara => ({ mesin: "standar", id: nama, label });
// VoxCPM 2: id = deskripsi suara (bahasa Inggris paling stabil untuk model ini); ucapan tetap bahasa Indonesia.
const v = (deskripsi: string, label: string): InfoSuara => ({ mesin: "gpu", id: deskripsi, label: `${label} [VoxCPM 2]` });
export const SUARA = {
  liam: { mesin: "premium", id: "TX3LPaxmHKxFdv7VOQHJ", label: "Liam (pria, energik, gaya kreator) [premium]" },
  brian: { mesin: "premium", id: "nPczCjzI2devNBz1zQrb", label: "Brian (pria, dalam, tenang) [premium]" },
  adam: { mesin: "premium", id: "pNInz6obpgDQGcFmaJgB", label: "Adam (pria, tegas) [premium]" },
  sarah: { mesin: "premium", id: "EXAVITQu4vr4xnSDxMaL", label: "Sarah (wanita, lembut, meyakinkan) [premium]" },
  jessica: { mesin: "premium", id: "cgSgspJ2msm6clMCkdW9", label: "Jessica (wanita, ceria) [premium]" },
  aria: { mesin: "premium", id: "9BWtsMINqrJLrRacOk9x", label: "Aria (wanita, hangat) [premium]" },
  bima: g("Charon", "Bima (pria, informatif) [standar]"),
  raka: g("Puck", "Raka (pria, ceria) [standar]"),
  dimas: g("Fenrir", "Dimas (pria, semangat) [standar]"),
  arif: g("Orus", "Arif (pria, mantap) [standar]"),
  sekar: g("Kore", "Sekar (wanita, tegas) [standar]"),
  nadia: g("Aoede", "Nadia (wanita, santai) [standar]"),
  laras: g("Leda", "Laras (wanita, muda) [standar]"),
  tiara: g("Zephyr", "Tiara (wanita, cerah) [standar]"),
  fajar: v("A young Indonesian man in his late twenties, warm and friendly voice, relaxed conversational tone, clear articulation", "Fajar (pria, hangat, santai)"),
  yoga: v("An energetic young Indonesian male content creator, upbeat and lively voice, slightly fast pace", "Yoga (pria, energik)"),
  dewi: v("A young Indonesian woman, soft and gentle voice, calm and reassuring tone", "Dewi (wanita, lembut)"),
  rani: v("A cheerful young Indonesian woman, bright and expressive voice, friendly and lively", "Rani (wanita, ceria)"),
} satisfies Record<string, InfoSuara>;
export type NamaSuara = keyof typeof SUARA;

// Untung minimal 100% (aturan owner): harga = max(env, HPP x 2), naik otomatis kalau biaya nyata (creditsConsumed) lebih tinggi.
// HPP per 100 huruf: ElevenLabs v4 di kie $0,028/1.000 huruf -> $0,0028; standar (Gemini Flash-Lite TTS) perkiraan $0,0015, dikoreksi dari biaya nyata.
// GPU (VoxCPM 2): RTF ±0,12 di RTX 4090; modal dihitung per voice over termasuk ±60 detik worker bangun/menunggu,
// dibagi per 100 huruf (voice over 30 detik ±450 huruf). Perkiraan awal $0,0013/100 huruf, dikoreksi dari biaya nyata.
const HPP_100: Record<Mesin, number> = { premium: 0.0028, standar: 0.0015, gpu: 0.0013 };
const HARGA_100: Record<Mesin, () => number> = {
  premium: () => hargaAman("suara:premium", Number(process.env.KOIN_SUARA_100 ?? 100), HPP_100.premium, KALI_MIN, 10),
  standar: () => hargaAman("suara:standar", Number(process.env.KOIN_SUARA_STD_100 ?? 60), HPP_100.standar, KALI_MIN, 10),
  gpu: () => hargaAman("suara:gpu", Number(process.env.KOIN_SUARA_GPU_100 ?? 60), HPP_100.gpu, KALI_MIN_GPU, 10),
};
export const mesinAktif = (m: Mesin) => HARGA_100[m]() > 0 && (m === "gpu" ? vastSuaraAktif() : !!process.env.KIE_API_KEY);
export const suaraTersedia = () => (Object.keys(SUARA) as NamaSuara[]).filter((k) => mesinAktif(SUARA[k].mesin));
/** Harga koin per 100 huruf naskah (dibulatkan ke atas). Admin mengatur lewat env KOIN_SUARA_100 / KOIN_SUARA_STD_100. */
export const koinSuara = (huruf: number, m: Mesin) => Math.max(1, Math.ceil(huruf / 100)) * HARGA_100[m]();
export const hargaPer100 = (m: Mesin) => HARGA_100[m]();

// ---------- kamus lafal ----------
const SATUAN = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
export function terbilang(n: number): string {
  n = Math.floor(Math.abs(n));
  if (n < 12) return n === 0 ? "nol" : SATUAN[n];
  if (n < 20) return `${SATUAN[n - 10]} belas`;
  if (n < 100) return `${SATUAN[Math.floor(n / 10)]} puluh${n % 10 ? ` ${SATUAN[n % 10]}` : ""}`;
  if (n < 200) return `seratus${n % 100 ? ` ${terbilang(n % 100)}` : ""}`;
  if (n < 1000) return `${SATUAN[Math.floor(n / 100)]} ratus${n % 100 ? ` ${terbilang(n % 100)}` : ""}`;
  if (n < 2000) return `seribu${n % 1000 ? ` ${terbilang(n % 1000)}` : ""}`;
  const besar: [number, string][] = [[1e12, "triliun"], [1e9, "miliar"], [1e6, "juta"], [1e3, "ribu"]];
  for (const [b, nama] of besar) if (n >= b) return `${terbilang(Math.floor(n / b))} ${nama}${n % b ? ` ${terbilang(n % b)}` : ""}`;
  return String(n);
}
function angkaKata(s: string) {
  // 1.500 / 1.500,5 / 2,5 (format Indonesia)
  const [bulat, desimal] = s.replace(/\./g, "").split(",");
  const n = Number(bulat);
  if (!Number.isFinite(n)) return s;
  return desimal ? `${terbilang(n)} koma ${desimal.split("").map((d) => terbilang(Number(d))).join(" ")}` : terbilang(n);
}

// Kata serapan ditulis seperti diucapkan orang Indonesia (dari kamus YT-Motion).
const SERAPAN: Record<string, string> = {
  mindset: "mainset", deadline: "dedlain", online: "onlain", offline: "oflain", update: "apdet", upgrade: "apgred", download: "daunlod", upload: "aplod",
  review: "riviu", skincare: "skinker", smartphone: "smartfon", influencer: "influenser", "content creator": "konten kreator", creator: "kreator",
  feedback: "fidbek", followers: "folowers", follower: "folower", live: "laif", link: "link", checkout: "cekaut", "check out": "cek aut",
  budget: "bajet", brand: "brend", branding: "brending", trend: "tren", trending: "trending", viral: "viral", hacks: "heks", hack: "hek", tips: "tips",
  overthinking: "overtingking", healing: "hiling", meeting: "miting", sharing: "syering", shopee: "sopi", tiktok: "tiktok", "tiktok shop": "tiktok syop",
  marketplace: "marketpleis", reseller: "riseler", dropship: "dropsip", dropshipper: "dropsiper", packing: "peking", freelance: "frilens", freelancer: "frilenser",
  serum: "serum", sunscreen: "sanskrin", moisturizer: "moisturaiser", glowing: "glowing", outfit: "autfit", fashion: "fesyen", custom: "kastem", order: "order",
  "free ongkir": "fri ongkir", "flash sale": "flesh sel", sale: "sel", voucher: "vocer", cashback: "kesbek", "e-commerce": "i komers", ecommerce: "i komers",
};
// Singkatan yang dibaca utuh, bukan dieja.
const DIBACA_UTUH = new Set(["BRIN", "STOP", "TREN", "COD", "UMKM", "OK", "OKE", "PIN", "NIB", "BUMN", "ASI", "KUR", "PEMDA", "PEMILU"]);
const HURUF: Record<string, string> = { A: "a", B: "be", C: "ce", D: "de", E: "e", F: "ef", G: "ge", H: "ha", I: "i", J: "je", K: "ka", L: "el", M: "em", N: "en", O: "o", P: "pe", Q: "ki", R: "er", S: "es", T: "te", U: "u", V: "ve", W: "we", X: "eks", Y: "ye", Z: "zet" };
const SATUAN_UKUR: Record<string, string> = { ml: "mililiter", l: "liter", gr: "gram", g: "gram", kg: "kilogram", cm: "senti meter", mm: "mili meter", m: "meter", km: "kilometer", jt: "juta", rb: "ribu", k: "ribu", pcs: "pis" };

/** Ubah naskah ke bentuk yang diucapkan dengan benar oleh mesin suara. `kamus` = koreksi khusus pengguna ("tulisan=ucapan"). */
export function lafal(teks: string, kamus: Record<string, string> = {}) {
  let t = ` ${teks.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").replace(/[()[\]{}*_#"“”]/g, " ")} `;
  for (const [a, b] of Object.entries(kamus)) if (a.trim()) t = t.replace(new RegExp(`(?<![\\p{L}\\d])${a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\d])`, "giu"), b);
  t = t.replace(/Rp\.?\s?(\d[\d.,]*\d|\d)(?:\s?(rb|ribu|k|jt|juta)\b)?/gi, (_, n, s) => `${angkaKata(n)}${s ? ` ${SATUAN_UKUR[s.toLowerCase()] ?? s}` : ""} rupiah`);
  t = t.replace(/(\d[\d.,]*)\s?%/g, (_, n) => `${angkaKata(n)} persen`);
  t = t.replace(/(\d+)\s?[-–]\s?(\d+)/g, (_, a, b) => `${terbilang(Number(a))} sampai ${terbilang(Number(b))}`);
  t = t.replace(/(jam\s+)?(\d{1,2})[.:](\d{2})\s?(WIB|WITA|WIT)\b/gi, (_, _j, j, m, z) => `jam ${terbilang(Number(j))}${Number(m) ? ` lewat ${terbilang(Number(m))}` : ""} ${z.toUpperCase().split("").map((c: string) => HURUF[c]).join(" ")}`);
  t = t.replace(/(\d[\d.,]*)\s?(pcs|ml|kg|gr|g|cm|mm|km|jt|rb|k|l|m)\b/gi, (_, n, s) => `${angkaKata(n)} ${SATUAN_UKUR[s.toLowerCase()] ?? s}`);
  t = t.replace(/\bx(\d+)\b/gi, (_, n) => `${terbilang(Number(n))} kali`);
  t = t.replace(/(\d+)x\b/gi, (_, n) => `${terbilang(Number(n))} kali`);
  t = t.replace(/\d[\d.]*(,\d+)?/g, (n) => angkaKata(n));
  for (const [a, b] of Object.entries(SERAPAN)) t = t.replace(new RegExp(`(?<![\\p{L}])${a}(?![\\p{L}])`, "giu"), b);
  t = t.replace(/\b[A-Z]{2,5}\b/g, (s) => (s === "AI" ? "e ai" : DIBACA_UTUH.has(s) ? s.toLowerCase() : s.split("").map((c) => HURUF[c] ?? c).join(" ")));
  t = t.replace(/&/g, " dan ").replace(/\+/g, " plus ").replace(/=/g, " sama dengan ").replace(/\//g, " per ").replace(/@/g, " et ");
  // Napas: koma sebelum kata sambung pada kalimat panjang (≥ 9 kata).
  if (t.trim().split(/\s+/).length >= 9) t = t.replace(/([^,.\s])\s+(tapi|padahal|namun|ternyata|lalu)\s/gi, "$1, $2 ");
  return t.replace(/\s+,/g, ",").replace(/,{2,}/g, ",").replace(/\s+/g, " ").trim();
}

// ---------- kalimat & nada ----------
export type Nada = "hook" | "tanya" | "seru" | "penutup" | "biasa";
/** Jeda (detik) SETELAH kalimat menurut nada (tabel prosodi YT-Motion). */
export const JEDA: Record<Nada, number> = { hook: 0.42, tanya: 0.5, seru: 0.38, penutup: 0.6, biasa: 0.3 };

export function pecahKalimat(teks: string) {
  return teks.replace(/\s+/g, " ").split(/(?<=[.!?…])\s+(?=[A-ZÀ-Ý0-9"“])/).map((s) => s.trim()).filter((s) => /\p{L}/u.test(s));
}
export function nadaKalimat(s: string, i: number, n: number): Nada {
  if (i === 0) return "hook";
  if (i === n - 1) return "penutup";
  if (/\?\s*$/.test(s)) return "tanya";
  if (/!\s*$/.test(s)) return "seru";
  return "biasa";
}
export const sukuKata = (w: string) => Math.max(1, (w.toLowerCase().match(/[aiueo]+/g) ?? []).length);

/** Ambil kalimat voice over dari naskah Bagas: kolom 'Voice over' tabel adegan, atau bagian 'VO:'. */
export function voDariNaskah(md: string): string[] {
  const lines = md.split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s*\|/.test(lines[i]) || !/^\s*\|?\s*:?-{2,}/.test(lines[i + 1] ?? "")) continue;
    const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.replace(/[*_`]/g, "").trim());
    const h = cells(lines[i]).map((x) => x.toLowerCase());
    const iv = h.findIndex((x) => /voice|vo\b|ucapan|narasi/.test(x));
    if (iv < 0 || !h.some((x) => x.includes("detik"))) continue;
    const out: string[] = [];
    for (let j = i + 2; j < lines.length && /^\s*\|/.test(lines[j]); j++) {
      const v = (cells(lines[j])[iv] ?? "").replace(/^["“]|["”]$/g, "").trim();
      if (v && v !== "-" && v !== "—") out.push(v);
    }
    if (out.length) return out.flatMap(pecahKalimat);
  }
  return [];
}

// ---------- mesin suara ----------
async function kie(model: string, input: unknown, biaya?: { kunci: string; huruf: number }): Promise<Buffer> {
  const headers = { authorization: `Bearer ${process.env.KIE_API_KEY}`, "content-type": "application/json" };
  const c = await fetch("https://api.kie.ai/api/v1/jobs/createTask", { method: "POST", headers, signal: AbortSignal.timeout(30_000), body: JSON.stringify({ model, input }) });
  const cj = (await c.json().catch(() => null)) as { code?: number; msg?: string; data?: { taskId?: string } } | null;
  const taskId = cj?.data?.taskId;
  if (!taskId) {
    console.error(`[suara] createTask ditolak: http=${c.status} code=${cj?.code ?? "-"} msg=${cj?.msg ?? "-"} model=${model}`);
    throw new Error("penyedia suara menolak permintaan");
  }
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 2500));
    const r = await fetch(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`, { headers, signal: AbortSignal.timeout(15_000) }).catch(() => null);
    const d = ((await r?.json().catch(() => null)) as { data?: { state?: string; resultJson?: string; creditsConsumed?: number } } | null)?.data;
    if (biaya && typeof d?.creditsConsumed === "number") catatBiaya(biaya.kunci, (d.creditsConsumed * 0.005) / Math.max(1, Math.ceil(biaya.huruf / 100)));
    if (d?.state === "fail") throw new Error("suara gagal dibuat untuk kalimat ini");
    if (d?.state === "success") {
      const url = (d.resultJson ?? "").match(/https:\/\/[^"\\\s]+/)?.[0];
      const a = url ? await fetch(url, { signal: AbortSignal.timeout(60_000) }).catch(() => null) : null;
      if (!a?.ok) throw new Error("hasil suara tidak bisa diunduh");
      return Buffer.from(await a.arrayBuffer());
    }
  }
  throw new Error("penyedia suara terlalu lama");
}
const ttsPremium = (teks: string, voice: string) =>
  kie(process.env.SUARA_MODEL || "elevenlabs/text-to-speech-v4", { text: teks, voice, stability: 0.45, similarity_boost: 0.75, language_code: "id" }, { kunci: "suara:premium", huruf: teks.length });

// Arahan gaya per nada (tabel prosodi YT-Motion) untuk mesin standar yang menerima arahan gaya.
const GAYA: Record<Nada, string> = {
  hook: "Narator konten TikTok berbahasa Indonesia, santai seperti ngobrol, sedikit lebih cepat dan bertenaga untuk membuka video.",
  tanya: "Narator berbahasa Indonesia, santai, nada naik di akhir pertanyaan.",
  seru: "Narator berbahasa Indonesia, antusias dan sedikit lebih cepat.",
  penutup: "Narator berbahasa Indonesia, hangat, sedikit lebih pelan, nada turun di akhir.",
  biasa: "Narator berbahasa Indonesia, santai, jelas, seperti ngobrol dengan teman.",
};
const ttsStandar = (teks: string, voice: string, nada: Nada) =>
  kie(process.env.SUARA_MODEL_STD || "google/gemini-3-8-flash-lite-tts", { temperature: 0.8, speakers: [{ speaker_id: "Speaker 1", voice_name: voice }], dialogue_turns: [{ speaker_id: "Speaker 1", style: GAYA[nada], text: teks }] }, { kunci: "suara:standar", huruf: teks.length });
export type TtsFn = (teks: string, voice: string, nada: Nada) => Promise<Buffer>;
const ttsGpu: TtsFn = async (teks, deskripsi) => {
  const r = await suaraVox(teks, deskripsi);
  // Modal per 100 huruf: waktu GPU kalimat ini + 60 detik (bangun/tunggu worker) dibagi rata ke ±450 huruf satu voice over.
  const usdJam = Number(process.env.VAST_SUARA_USD_JAM) || 0.45;
  catatBiaya("suara:gpu", ((r.detikGpu + (60 * teks.length) / 450) * usdJam / 3600) / Math.max(1, teks.length / 100));
  return r.audio;
};
export const mesinTts = (m: Mesin): TtsFn => (m === "premium" ? (t, v) => ttsPremium(t, v) : m === "gpu" ? ttsGpu : ttsStandar);

function ff(args: string[], ms = 120_000): Promise<void> {
  return new Promise((resolve, reject) => {
    const p = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-nostdin", "-y", ...args], { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => { err = (err + d).slice(-1500); });
    const t = setTimeout(() => p.kill("SIGKILL"), ms);
    p.on("error", (e) => { clearTimeout(t); reject(e); });
    p.on("close", (code) => { clearTimeout(t); code === 0 ? resolve() : reject(new Error(err.trim() || `ffmpeg ${code}`)); });
  });
}

export type Potongan = { teks: string; mulai: number; selesai: number };
export type HasilSuara = { mp3: Buffer; durasi: number; kalimat: { teks: string; ucapan: string; nada: Nada; mulai: number; selesai: number }[]; caption: Potongan[] };

const SR = 48000;
/** PCM mono s16 48 kHz dari file audio apa pun, dengan diam di awal/akhir dipangkas. */
async function kePcm(dir: string, buf: Buffer, i: number) {
  const inp = path.join(dir, `k${i}.bin`), out = path.join(dir, `k${i}.raw`);
  await fs.writeFile(inp, buf);
  await ff(["-i", inp, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ac", "1", "-ar", String(SR), "-f", "s16le", out]);
  return fs.readFile(out);
}

/** Potong kalimat jadi potongan caption: maks 5 kata, berhenti di tanda baca, waktu dibagi menurut suku kata. */
export function potongCaption(teks: string, mulai: number, selesai: number, maksKata = 5): Potongan[] {
  const kata = teks.replace(/[\u{1F000}-\u{1FFFF}]/gu, "").split(/\s+/).filter(Boolean);
  const grup: string[][] = [];
  let cur: string[] = [];
  for (const w of kata) {
    cur.push(w);
    if (cur.length >= maksKata || /[.,!?;:…—]$/.test(w)) { grup.push(cur); cur = []; }
  }
  if (cur.length) grup.push(cur);
  const bobot = grup.map((g) => g.reduce((a, w) => a + sukuKata(w), 0));
  const total = bobot.reduce((a, b) => a + b, 0) || 1;
  let t = mulai;
  return grup.map((g, i) => {
    const d = ((selesai - mulai) * bobot[i]) / total;
    const p = { teks: g.join(" ").replace(/[.,;:]+$/, ""), mulai: t, selesai: t + d };
    t += d;
    return p;
  });
}

/** Buat voice over utuh dari daftar kalimat. Kalimat dibuat paralel (maks 2 sekaligus), lalu disambung dengan jeda per nada. */
export async function buatVoiceOver(kalimat: string[], voice: string, kamus: Record<string, string> = {}, ttsFn: TtsFn): Promise<HasilSuara> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "axs-"));
  try {
    const ucapan = kalimat.map((k) => lafal(k, kamus));
    const pcm: Buffer[] = new Array(kalimat.length);
    let next = 0;
    await Promise.all(Array.from({ length: Math.min(2, kalimat.length) }, async () => {
      while (next < kalimat.length) {
        const i = next++;
        let err: unknown;
        for (let coba = 0; coba < 3; coba++) {
          if (coba > 0) await new Promise((r) => setTimeout(r, 2000 * 2 ** (coba - 1))); // jeda 2, 4 dtk
          try { pcm[i] = await kePcm(dir, await ttsFn(ucapan[i], voice, nadaKalimat(kalimat[i], i, kalimat.length)), i); err = null; break; } catch (e) { err = e; console.error(`[suara] kalimat ${i + 1} percobaan ${coba + 1}: ${(e as Error).message}`); }
        }
        if (err) throw new Error(`Kalimat ${i + 1}: ${(err as Error).message}`);
      }
    }));
    const potong: Buffer[] = [];
    const info: HasilSuara["kalimat"] = [];
    const caption: Potongan[] = [];
    let t = 0.15; // sedikit ruang di awal supaya gambar muncul sebelum suara
    potong.push(Buffer.alloc(Math.round(0.15 * SR) * 2));
    kalimat.forEach((k, i) => {
      const nada = nadaKalimat(k, i, kalimat.length);
      const d = pcm[i].length / 2 / SR;
      info.push({ teks: k, ucapan: ucapan[i], nada, mulai: t, selesai: t + d });
      caption.push(...potongCaption(k, t, t + d));
      potong.push(pcm[i]);
      // Jeda: 0,22 detik setelah hook, 0,5 sebelum penutup, lainnya menurut nada.
      const jeda = i === kalimat.length - 1 ? 0.4 : i === 0 ? 0.22 : i === kalimat.length - 2 ? 0.5 : JEDA[nada];
      potong.push(Buffer.alloc(Math.round(jeda * SR) * 2));
      t += d + jeda;
    });
    const raw = path.join(dir, "vo.raw"), out = path.join(dir, "vo.mp3");
    await fs.writeFile(raw, Buffer.concat(potong));
    await ff(["-f", "s16le", "-ar", String(SR), "-ac", "1", "-i", raw, "-af",
      "highpass=f=80,deesser=i=0.4,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", String(SR), "-ac", "1", "-c:a", "libmp3lame", "-b:a", "160k", out]);
    return { mp3: await fs.readFile(out), durasi: t, kalimat: info, caption };
  } finally { await fs.rm(dir, { recursive: true, force: true }); }
}
