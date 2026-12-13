// Katalog Studio AI (aman dipakai di browser): model yang bisa dipilih pelanggan, pilihan tiap model,
// dan cara menghitung "satuan" pemakaian. JANGAN taruh nama penyedia/agregator atau id model penyedia di sini:
// file ini ikut terkirim ke browser. Pemetaan ke penyedia ada di lib/studio/penyedia-*.ts (khusus server).

export type Kategori = "gambar" | "video" | "suara";

export type Param =
  | { key: string; label: string; type: "teks"; max: number; rows?: number; placeholder?: string; min?: number }
  | { key: string; label: string; type: "pilih"; options: { v: string; l: string }[]; default: string }
  | { key: string; label: string; type: "saklar"; default: boolean; hint?: string }
  | { key: string; label: string; type: "gambar"; hint?: string; wajib?: boolean };

export type Model = {
  key: string;
  nama: string; // nama model publik (merek pembuat model), bukan nama penyedia API
  pembuat: string;
  kategori: Kategori;
  ringkas: string;
  satuan: "gambar" | "detik" | "1.000 karakter";
  params: Param[];
  // varian menentukan biaya (mis. resolusi). Satu varian = satu harga per satuan.
  varian: (p: Record<string, unknown>) => string;
  satuanDipakai: (p: Record<string, unknown>) => number;
  contoh: Record<string, unknown>; // pilihan bawaan untuk "mulai dari" harga
};

const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);

const RASIO_GAMBAR = [
  { v: "1:1", l: "Kotak 1:1" },
  { v: "3:4", l: "Potret 3:4" },
  { v: "9:16", l: "Story 9:16" },
  { v: "16:9", l: "Lebar 16:9" },
];
const RASIO_VIDEO = [
  { v: "9:16", l: "Vertikal 9:16" },
  { v: "16:9", l: "Lebar 16:9" },
  { v: "1:1", l: "Kotak 1:1" },
];
const PROMPT_GAMBAR: Param = { key: "prompt", label: "Deskripsi gambar", type: "teks", max: 3000, rows: 3, min: 5, placeholder: "Contoh: foto produk botol sambal di meja kayu, cahaya pagi, latar daun pisang" };
const PROMPT_VIDEO: Param = { key: "prompt", label: "Deskripsi video", type: "teks", max: 2400, rows: 4, min: 5, placeholder: "Contoh: kamera mendekat pelan ke gelas es kopi susu, embun menetes, cahaya hangat sore" };

const FOTO_AWAL: Param = { key: "gambar", label: "Foto awal (opsional)", type: "gambar", hint: "Kalau diisi, video dimulai dari foto ini." };
const RASIO_WAN = [...RASIO_VIDEO, { v: "4:3", l: "4:3" }, { v: "3:4", l: "3:4" }];
const SUARA_GEMINI = [
  { v: "Kore", l: "Kore (tegas)" },
  { v: "Puck", l: "Puck (ceria)" },
  { v: "Charon", l: "Charon (informatif)" },
  { v: "Fenrir", l: "Fenrir (semangat)" },
  { v: "Leda", l: "Leda (muda)" },
  { v: "Aoede", l: "Aoede (santai)" },
  { v: "Zephyr", l: "Zephyr (cerah)" },
  { v: "Orus", l: "Orus (mantap)" },
];

export const SUARA_TTS = [
  { v: "TX3LPaxmHKxFdv7VOQHJ", l: "Liam (pria muda)" },
  { v: "nPczCjzI2devNBz1zQrb", l: "Brian (pria dalam)" },
  { v: "onwK4e9ZLuTAKqWW03F9", l: "Daniel (pria tegas)" },
  { v: "pNInz6obpgDQGcFmaJgB", l: "Adam (pria)" },
  { v: "EXAVITQu4vr4xnSDxMaL", l: "Sarah (wanita lembut)" },
  { v: "cgSgspJ2msm6clMCkdW9", l: "Jessica (wanita ceria)" },
  { v: "Xb7hH8MSUJpSbSDYk0k2", l: "Alice (wanita)" },
  { v: "pFZP5JQG7iQjIQuC4Bku", l: "Lily (wanita hangat)" },
];

export const MODELS: Model[] = [
  {
    key: "z-image",
    nama: "Z-Image",
    pembuat: "Alibaba Tongyi",
    kategori: "gambar",
    ringkas: "Gambar cepat & paling hemat untuk ide dan konten harian.",
    satuan: "gambar",
    params: [PROMPT_GAMBAR, { key: "rasio", label: "Ukuran", type: "pilih", options: RASIO_GAMBAR, default: "1:1" }],
    varian: () => "std",
    satuanDipakai: () => 1,
    contoh: {},
  },
  {
    key: "nano-banana-3",
    nama: "Nano Banana 3",
    pembuat: "Google",
    kategori: "gambar",
    ringkas: "Paling pintar ikut instruksi, bagus untuk teks di gambar dan edit foto produk.",
    satuan: "gambar",
    params: [
      PROMPT_GAMBAR,
      { key: "gambar", label: "Foto acuan (opsional, untuk edit)", type: "gambar", hint: "Unggah foto produk kalau mau diedit / dijadikan acuan." },
      { key: "rasio", label: "Ukuran", type: "pilih", options: [...RASIO_GAMBAR, { v: "4:5", l: "Feed 4:5" }], default: "1:1" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "1K", l: "1K" }, { v: "2K", l: "2K (tajam)" }, { v: "4K", l: "4K (cetak)" }], default: "1K" },
    ],
    varian: (p) => (["1K", "2K", "4K"].includes(str(p.resolusi)) ? str(p.resolusi) : "1K"),
    satuanDipakai: () => 1,
    contoh: { resolusi: "1K" },
  },
  {
    key: "flux-2-pro",
    nama: "FLUX.2 Pro",
    pembuat: "Black Forest Labs",
    kategori: "gambar",
    ringkas: "Foto realistis yang rapi, cocok untuk foto produk dan iklan.",
    satuan: "gambar",
    params: [
      PROMPT_GAMBAR,
      { key: "rasio", label: "Ukuran", type: "pilih", options: [...RASIO_GAMBAR, { v: "4:3", l: "4:3" }], default: "1:1" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "1K", l: "1K" }, { v: "2K", l: "2K (tajam)" }], default: "1K" },
    ],
    varian: (p) => (str(p.resolusi) === "2K" ? "2K" : "1K"),
    satuanDipakai: () => 1,
    contoh: { resolusi: "1K" },
  },
  {
    key: "seedream-5-5",
    nama: "Seedream 5.5",
    pembuat: "ByteDance",
    kategori: "gambar",
    ringkas: "Detail tajam dan warna kuat, enak untuk poster dan banner.",
    satuan: "gambar",
    params: [
      PROMPT_GAMBAR,
      { key: "rasio", label: "Ukuran", type: "pilih", options: [...RASIO_GAMBAR, { v: "21:9", l: "Banner 21:9" }], default: "1:1" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "2K", l: "2K" }, { v: "3K", l: "3K (cetak)" }], default: "2K" },
    ],
    varian: (p) => (str(p.resolusi) === "3K" ? "3K" : "2K"),
    satuanDipakai: () => 1,
    contoh: { resolusi: "2K" },
  },
  {
    key: "seedance-2-fast",
    nama: "Seedance 2 Fast",
    pembuat: "ByteDance",
    kategori: "video",
    ringkas: "Video dari teks atau foto, gerakan halus, bisa sekalian suara.",
    satuan: "detik",
    params: [
      PROMPT_VIDEO,
      { key: "gambar", label: "Foto awal (opsional)", type: "gambar", hint: "Kalau diisi, video dimulai dari foto ini." },
      { key: "rasio", label: "Ukuran", type: "pilih", options: RASIO_VIDEO, default: "9:16" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "480p", l: "480p (hemat)" }, { v: "720p", l: "720p (HD)" }], default: "720p" },
      { key: "durasi", label: "Durasi", type: "pilih", options: [{ v: "5", l: "5 detik" }, { v: "8", l: "8 detik" }, { v: "10", l: "10 detik" }, { v: "15", l: "15 detik" }], default: "5" },
      { key: "audio", label: "Buat suara/musik otomatis", type: "saklar", default: true },
    ],
    varian: (p) => (str(p.resolusi) === "480p" ? "480p" : "720p"),
    satuanDipakai: (p) => durasi(p.durasi, [5, 8, 10, 15]),
    contoh: { resolusi: "480p", durasi: "5" },
  },
  {
    key: "seedance-2",
    nama: "Seedance 2.0",
    pembuat: "ByteDance",
    kategori: "video",
    ringkas: "Versi penuh Seedance: detail dan gerakan paling bagus, bisa sekalian suara.",
    satuan: "detik",
    params: [
      PROMPT_VIDEO,
      { key: "gambar", label: "Foto awal (opsional)", type: "gambar", hint: "Kalau diisi, video dimulai dari foto ini." },
      { key: "rasio", label: "Ukuran", type: "pilih", options: RASIO_VIDEO, default: "9:16" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "480p", l: "480p (hemat)" }, { v: "720p", l: "720p (HD)" }], default: "720p" },
      { key: "durasi", label: "Durasi", type: "pilih", options: [{ v: "5", l: "5 detik" }, { v: "8", l: "8 detik" }, { v: "10", l: "10 detik" }, { v: "15", l: "15 detik" }], default: "5" },
      { key: "audio", label: "Buat suara/musik otomatis", type: "saklar", default: true },
    ],
    varian: (p) => (str(p.resolusi) === "480p" ? "480p" : "720p"),
    satuanDipakai: (p) => durasi(p.durasi, [5, 8, 10, 15]),
    contoh: { resolusi: "480p", durasi: "5" },
  },
  {
    key: "kling-3",
    nama: "Kling 3.0",
    pembuat: "Kuaishou",
    kategori: "video",
    ringkas: "Video sinematik dengan gerakan realistis, ada mode Pro 1080p.",
    satuan: "detik",
    params: [
      PROMPT_VIDEO,
      { key: "gambar", label: "Foto awal (opsional)", type: "gambar", hint: "Kalau diisi, video dimulai dari foto ini." },
      { key: "rasio", label: "Ukuran", type: "pilih", options: RASIO_VIDEO, default: "9:16" },
      { key: "mode", label: "Kualitas", type: "pilih", options: [{ v: "std", l: "Standar 720p" }, { v: "pro", l: "Pro 1080p" }], default: "std" },
      { key: "durasi", label: "Durasi", type: "pilih", options: [{ v: "5", l: "5 detik" }, { v: "10", l: "10 detik" }, { v: "15", l: "15 detik" }], default: "5" },
      { key: "suara", label: "Suara & efek otomatis", type: "saklar", default: false },
    ],
    varian: (p) => `${str(p.mode) === "pro" ? "pro" : "std"}-${p.suara === true ? "suara" : "senyap"}`,
    satuanDipakai: (p) => durasi(p.durasi, [5, 10, 15]),
    contoh: { mode: "std", durasi: "5", suara: false },
  },
  {
    key: "elevenlabs-v4",
    nama: "ElevenLabs v4",
    pembuat: "ElevenLabs",
    kategori: "suara",
    ringkas: "Suara manusia paling natural untuk voice over iklan dan video.",
    satuan: "1.000 karakter",
    params: [
      { key: "teks", label: "Teks yang dibacakan", type: "teks", max: 5000, rows: 6, min: 2, placeholder: "Tulis naskah voice over di sini. Tag seperti [tertawa] atau [berbisik] boleh dipakai." },
      { key: "suara", label: "Suara", type: "pilih", options: SUARA_TTS, default: SUARA_TTS[0].v },
    ],
    varian: () => "std",
    // dibulatkan ke atas per 100 karakter, minimal 100 karakter
    satuanDipakai: (p) => Math.max(1, Math.ceil(str(p.teks).length / 100)) / 10,
    contoh: { teks: "x".repeat(1000) },
  },
  {
    key: "nano-banana-pro",
    nama: "Nano Banana Pro",
    pembuat: "Google",
    kategori: "gambar",
    ringkas: "Gambar paling detail dengan teks yang rapi; bisa edit dari foto acuan sampai 4K.",
    satuan: "gambar",
    params: [
      PROMPT_GAMBAR,
      { key: "gambar", label: "Foto acuan (opsional, untuk edit)", type: "gambar", hint: "Unggah foto produk kalau mau diedit / dijadikan acuan." },
      { key: "rasio", label: "Ukuran", type: "pilih", options: [...RASIO_GAMBAR, { v: "4:5", l: "Feed 4:5" }, { v: "21:9", l: "Banner 21:9" }], default: "1:1" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "1K", l: "1K" }, { v: "2K", l: "2K (tajam)" }, { v: "4K", l: "4K (cetak)" }], default: "1K" },
    ],
    varian: (p) => (["1K", "2K", "4K"].includes(str(p.resolusi)) ? str(p.resolusi) : "1K"),
    satuanDipakai: () => 1,
    contoh: { resolusi: "1K" },
  },
  {
    key: "gpt-image-2",
    nama: "GPT Image 2",
    pembuat: "OpenAI",
    kategori: "gambar",
    ringkas: "Paham perintah panjang, teks di gambar akurat, cocok untuk poster dan infografik.",
    satuan: "gambar",
    params: [
      PROMPT_GAMBAR,
      { key: "rasio", label: "Ukuran", type: "pilih", options: [{ v: "1:1", l: "Kotak 1:1" }, { v: "2:3", l: "Potret 2:3" }, { v: "3:2", l: "Foto 3:2" }, { v: "9:16", l: "Story 9:16" }, { v: "16:9", l: "Lebar 16:9" }], default: "1:1" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "1K", l: "1K" }, { v: "2K", l: "2K (tajam)" }, { v: "4K", l: "4K (cetak)" }], default: "1K" },
    ],
    varian: (p) => (["1K", "2K", "4K"].includes(str(p.resolusi)) ? str(p.resolusi) : "1K"),
    satuanDipakai: () => 1,
    contoh: { resolusi: "1K" },
  },
  {
    key: "veo-3-1",
    nama: "Veo 3.1",
    pembuat: "Google",
    kategori: "video",
    ringkas: "Video sinematik Google dengan suara & musik otomatis, hasil paling natural.",
    satuan: "detik",
    params: [
      PROMPT_VIDEO,
      FOTO_AWAL,
      { key: "rasio", label: "Ukuran", type: "pilih", options: [{ v: "9:16", l: "Vertikal 9:16" }, { v: "16:9", l: "Lebar 16:9" }], default: "9:16" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "720p", l: "720p (hemat)" }, { v: "1080p", l: "1080p (8 detik)" }], default: "720p" },
      { key: "durasi", label: "Durasi", type: "pilih", options: [{ v: "4", l: "4 detik" }, { v: "6", l: "6 detik" }, { v: "8", l: "8 detik" }], default: "8" },
    ],
    varian: (p) => (str(p.resolusi) === "1080p" ? "1080p" : "720p"),
    // 1080p hanya tersedia untuk 8 detik
    satuanDipakai: (p) => (str(p.resolusi) === "1080p" ? 8 : durasi(p.durasi, [4, 6, 8])),
    contoh: { resolusi: "720p", durasi: "4" },
  },
  {
    key: "kling-2-6",
    nama: "Kling 2.6",
    pembuat: "Kuaishou",
    kategori: "video",
    ringkas: "Video realistis yang stabil dan hemat, favorit untuk konten produk dan orang.",
    satuan: "detik",
    params: [
      PROMPT_VIDEO,
      FOTO_AWAL,
      { key: "rasio", label: "Ukuran (kalau tanpa foto)", type: "pilih", options: RASIO_VIDEO, default: "9:16" },
      { key: "durasi", label: "Durasi", type: "pilih", options: [{ v: "5", l: "5 detik" }, { v: "10", l: "10 detik" }], default: "5" },
      { key: "suara", label: "Suara & efek otomatis", type: "saklar", default: false },
    ],
    varian: (p) => (p.suara === true ? "suara" : "senyap"),
    satuanDipakai: (p) => durasi(p.durasi, [5, 10]),
    contoh: { durasi: "5", suara: false },
  },
  {
    key: "hailuo-2-3",
    nama: "Hailuo 2.3 Pro",
    pembuat: "MiniMax",
    kategori: "video",
    ringkas: "Ubah foto jadi video dengan gerakan ekspresif dan dinamis, bagus untuk orang dan produk.",
    satuan: "detik",
    params: [
      PROMPT_VIDEO,
      { key: "gambar", label: "Foto awal (wajib)", type: "gambar", hint: "Model ini membuat video dari sebuah foto.", wajib: true },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "768P", l: "768p (hemat)" }, { v: "1080P", l: "1080p (6 detik)" }], default: "768P" },
      { key: "durasi", label: "Durasi", type: "pilih", options: [{ v: "6", l: "6 detik" }, { v: "10", l: "10 detik" }], default: "6" },
    ],
    varian: (p) => (str(p.resolusi) === "1080P" ? "1080P" : "768P"),
    // 1080p hanya tersedia untuk 6 detik
    satuanDipakai: (p) => (str(p.resolusi) === "1080P" ? 6 : durasi(p.durasi, [6, 10])),
    contoh: { resolusi: "768P", durasi: "6" },
  },
  {
    key: "wan-2-7",
    nama: "Wan 2.7",
    pembuat: "Alibaba",
    kategori: "video",
    ringkas: "Video teks atau foto sampai 1080p dengan durasi panjang (maks 15 detik), harga bersahabat.",
    satuan: "detik",
    params: [
      PROMPT_VIDEO,
      FOTO_AWAL,
      { key: "rasio", label: "Ukuran (kalau tanpa foto)", type: "pilih", options: RASIO_WAN, default: "9:16" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "720p", l: "720p (hemat)" }, { v: "1080p", l: "1080p (HD)" }], default: "720p" },
      { key: "durasi", label: "Durasi", type: "pilih", options: [{ v: "5", l: "5 detik" }, { v: "10", l: "10 detik" }, { v: "15", l: "15 detik" }], default: "5" },
    ],
    varian: (p) => (str(p.resolusi) === "1080p" ? "1080p" : "720p"),
    satuanDipakai: (p) => durasi(p.durasi, [5, 10, 15]),
    contoh: { resolusi: "720p", durasi: "5" },
  },
  {
    key: "seedance-2-5",
    nama: "Seedance 2.5",
    pembuat: "ByteDance",
    kategori: "video",
    ringkas: "Generasi terbaru Seedance: lebih tajam sampai 1080p, gerakan dan suara lebih hidup.",
    satuan: "detik",
    params: [
      PROMPT_VIDEO,
      FOTO_AWAL,
      { key: "rasio", label: "Ukuran", type: "pilih", options: RASIO_VIDEO, default: "9:16" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "480p", l: "480p (hemat)" }, { v: "720p", l: "720p (HD)" }, { v: "1080p", l: "1080p (Full HD)" }], default: "720p" },
      { key: "durasi", label: "Durasi", type: "pilih", options: [{ v: "5", l: "5 detik" }, { v: "8", l: "8 detik" }, { v: "10", l: "10 detik" }, { v: "15", l: "15 detik" }], default: "5" },
      { key: "audio", label: "Buat suara/musik otomatis", type: "saklar", default: true },
    ],
    varian: (p) => (["480p", "1080p"].includes(str(p.resolusi)) ? str(p.resolusi) : "720p"),
    satuanDipakai: (p) => durasi(p.durasi, [5, 8, 10, 15]),
    contoh: { resolusi: "480p", durasi: "5" },
  },
  {
    key: "grok-imagine",
    nama: "Grok Imagine",
    pembuat: "xAI",
    kategori: "video",
    ringkas: "Video cepat dari teks dengan gaya kreatif; tulis deskripsi dalam bahasa Inggris.",
    satuan: "detik",
    params: [
      { ...(PROMPT_VIDEO as Extract<Param, { type: "teks" }>), placeholder: "Tulis dalam bahasa Inggris. Contoh: slow dolly shot of iced coffee being poured, condensation, warm afternoon light" },
      { key: "rasio", label: "Ukuran", type: "pilih", options: [{ v: "9:16", l: "Vertikal 9:16" }, { v: "16:9", l: "Lebar 16:9" }, { v: "1:1", l: "Kotak 1:1" }, { v: "2:3", l: "Potret 2:3" }, { v: "3:2", l: "Foto 3:2" }], default: "9:16" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "480p", l: "480p (hemat)" }, { v: "720p", l: "720p (HD)" }], default: "480p" },
      { key: "durasi", label: "Durasi", type: "pilih", options: [{ v: "6", l: "6 detik" }, { v: "10", l: "10 detik" }, { v: "15", l: "15 detik" }], default: "6" },
    ],
    varian: (p) => (str(p.resolusi) === "720p" ? "720p" : "480p"),
    satuanDipakai: (p) => durasi(p.durasi, [6, 10, 15]),
    contoh: { resolusi: "480p", durasi: "6" },
  },
  {
    key: "gemini-tts",
    nama: "Gemini TTS",
    pembuat: "Google",
    kategori: "suara",
    ringkas: "Suara AI serbaguna dengan banyak gaya bicara (iklan, berita, berbisik), harga paling hemat.",
    satuan: "1.000 karakter",
    params: [
      { key: "teks", label: "Teks yang dibacakan", type: "teks", max: 5000, rows: 6, min: 2, placeholder: "Tulis naskah voice over di sini. Tag seperti [berbisik] boleh dipakai." },
      { key: "suara", label: "Suara", type: "pilih", options: SUARA_GEMINI, default: "Kore" },
      { key: "gaya", label: "Gaya bicara", type: "pilih", options: [{ v: "none", l: "Natural" }, { v: "Promo/Hype", l: "Promo / iklan" }, { v: "Newscaster", l: "Pembawa berita" }, { v: "Empathetic", l: "Empatik" }, { v: "Vocal Smile", l: "Ramah tersenyum" }, { v: "Whisper", l: "Berbisik" }], default: "none" },
    ],
    varian: () => "std",
    satuanDipakai: (p) => Math.max(1, Math.ceil(str(p.teks).length / 100)) / 10,
    contoh: { teks: "x".repeat(1000) },
  },
];

function durasi(v: unknown, boleh: number[]) {
  const n = Number(v);
  return boleh.includes(n) ? n : boleh[0];
}

export function modelOf(key: string) {
  return MODELS.find((m) => m.key === key);
}

export const KATEGORI: { key: Kategori; label: string; icon: string }[] = [
  { key: "gambar", label: "Gambar", icon: "🎨" },
  { key: "video", label: "Video", icon: "🎬" },
  { key: "suara", label: "Suara", icon: "🎙️" },
];

// Bersihkan input pelanggan sesuai katalog. Kembalikan pesan error kalau tidak valid.
export function bersihkan(m: Model, raw: Record<string, unknown>): { ok: Record<string, unknown> } | { error: string } {
  const out: Record<string, unknown> = {};
  for (const p of m.params) {
    const v = raw[p.key];
    if (p.type === "teks") {
      const s = str(v).trim();
      if (s.length < (p.min ?? 1)) return { error: `${p.label} masih kosong atau terlalu pendek.` };
      if (s.length > p.max) return { error: `${p.label} maksimal ${p.max.toLocaleString("id-ID")} karakter.` };
      out[p.key] = s;
    } else if (p.type === "pilih") {
      out[p.key] = p.options.some((o) => o.v === v) ? v : p.default;
    } else if (p.type === "saklar") {
      out[p.key] = typeof v === "boolean" ? v : p.default;
    } else if (p.type === "gambar") {
      const s = str(v);
      if (!s && p.wajib) return { error: "Model ini butuh foto awal. Unggah fotonya dulu." };
      if (s && !/^[a-f0-9]{32}$/.test(s)) return { error: "Foto tidak valid, unggah ulang." };
      if (s) out[p.key] = s;
    }
  }
  return { ok: out };
}

export function bawaan(m: Model): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  for (const p of m.params) if (p.type === "pilih" || p.type === "saklar") o[p.key] = p.default;
  return o;
}
