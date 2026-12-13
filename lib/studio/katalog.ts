// Katalog Studio AI (aman dipakai di browser): model yang bisa dipilih pelanggan, pilihan tiap model,
// dan cara menghitung "satuan" pemakaian. JANGAN taruh nama penyedia/agregator atau id model penyedia di sini:
// file ini ikut terkirim ke browser. Pemetaan ke penyedia ada di lib/studio/penyedia-*.ts (khusus server).

export type Kategori = "gambar" | "video" | "suara";
// Kelas harga model (dari biaya per pemakaian umum): murah, sedang, mahal.
export type Tier = "murah" | "sedang" | "mahal";
export const TIERS: { key: Tier; label: string; ikon: string; ket: string }[] = [
  { key: "murah", label: "Murah", ikon: "💚", ket: "Hemat, cocok untuk coba-coba dan konten harian" },
  { key: "sedang", label: "Sedang", ikon: "💛", ket: "Seimbang antara kualitas dan harga" },
  { key: "mahal", label: "Premium", ikon: "💎", ket: "Kualitas tertinggi, harga lebih tinggi" },
];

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
  tier: Tier;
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

const RES3 = [{ v: "1K", l: "1K" }, { v: "2K", l: "2K (tajam)" }, { v: "4K", l: "4K (cetak)" }];
const res = (p: Record<string, unknown>, boleh: string[] = ["1K", "2K", "4K"]) => (boleh.includes(str(p.resolusi)) ? str(p.resolusi) : boleh[0]);
const RASIO_GAMBAR_LUAS = [...RASIO_GAMBAR, { v: "4:3", l: "4:3" }, { v: "3:2", l: "Foto 3:2" }, { v: "2:3", l: "Potret 2:3" }, { v: "21:9", l: "Banner 21:9" }];
const DURASI_5_10_15: Param = { key: "durasi", label: "Durasi", type: "pilih", options: [{ v: "5", l: "5 detik" }, { v: "10", l: "10 detik" }, { v: "15", l: "15 detik" }], default: "5" };
const FOTO_AWAL: Param = { key: "gambar", label: "Foto awal (opsional)", type: "gambar", hint: "Kalau diisi, video dimulai dari foto ini." };
const RASIO_WAN = [...RASIO_VIDEO, { v: "4:3", l: "4:3" }, { v: "3:4", l: "3:4" }];
const GAYA_GEMINI = [{ v: "none", l: "Natural" }, { v: "Promo/Hype", l: "Promo / iklan" }, { v: "Newscaster", l: "Pembawa berita" }, { v: "Empathetic", l: "Empatik" }, { v: "Vocal Smile", l: "Ramah tersenyum" }, { v: "Whisper", l: "Berbisik" }];
export const SUARA_SEED = [
  { v: "ramah_pria", l: "Pria ramah" },
  { v: "ramah_wanita", l: "Wanita ramah" },
  { v: "tegas_pria", l: "Pria berwibawa" },
  { v: "lembut_wanita", l: "Wanita lembut" },
];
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
    tier: "murah",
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
    tier: "sedang",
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
    tier: "sedang",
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
    tier: "sedang",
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
    tier: "murah",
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
    tier: "sedang",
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
    tier: "sedang",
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
    tier: "sedang",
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
    tier: "mahal",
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
    tier: "sedang",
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
    tier: "mahal",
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
    tier: "sedang",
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
    tier: "mahal",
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
    tier: "sedang",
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
    tier: "sedang",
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
    tier: "murah",
    ringkas: "Video cepat dari teks atau foto dengan gaya kreatif; tulis deskripsi dalam bahasa Inggris.",
    satuan: "detik",
    params: [
      { ...(PROMPT_VIDEO as Extract<Param, { type: "teks" }>), placeholder: "Tulis dalam bahasa Inggris. Contoh: slow dolly shot of iced coffee being poured, condensation, warm afternoon light" },
      FOTO_AWAL,
      { key: "rasio", label: "Ukuran (kalau tanpa foto)", type: "pilih", options: [{ v: "9:16", l: "Vertikal 9:16" }, { v: "16:9", l: "Lebar 16:9" }, { v: "1:1", l: "Kotak 1:1" }, { v: "2:3", l: "Potret 2:3" }, { v: "3:2", l: "Foto 3:2" }], default: "9:16" },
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
    tier: "murah",
    ringkas: "Suara AI serbaguna dengan banyak gaya bicara (iklan, berita, berbisik), harga paling hemat.",
    satuan: "1.000 karakter",
    params: [
      { key: "teks", label: "Teks yang dibacakan", type: "teks", max: 5000, rows: 6, min: 2, placeholder: "Tulis naskah voice over di sini. Tag seperti [berbisik] boleh dipakai." },
      { key: "suara", label: "Suara", type: "pilih", options: SUARA_GEMINI, default: "Kore" },
      { key: "gaya", label: "Gaya bicara", type: "pilih", options: GAYA_GEMINI, default: "none" },
    ],
    varian: () => "std",
    satuanDipakai: (p) => Math.max(1, Math.ceil(str(p.teks).length / 100)) / 10,
    contoh: { teks: "x".repeat(1000) },
  },
  {
    key: "qwen-3",
    nama: "Qwen Image 3.0",
    pembuat: "Alibaba",
    kategori: "gambar",
    tier: "murah",
    ringkas: "Gambar sangat murah, paham teks Indonesia dan Inggris, bagus untuk ide cepat.",
    satuan: "gambar",
    params: [PROMPT_GAMBAR, { key: "rasio", label: "Ukuran", type: "pilih", options: RASIO_GAMBAR_LUAS, default: "1:1" }, { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "1K", l: "1K" }, { v: "2K", l: "2K (tajam)" }], default: "1K" }],
    varian: (p) => res(p, ["1K", "2K"]),
    satuanDipakai: () => 1,
    contoh: { resolusi: "1K" },
  },
  {
    key: "flux-3-klein",
    nama: "FLUX.3 Klein",
    pembuat: "Black Forest Labs",
    kategori: "gambar",
    tier: "murah",
    ringkas: "Foto realistis super cepat dan hemat dari keluarga FLUX.",
    satuan: "gambar",
    params: [PROMPT_GAMBAR, { key: "rasio", label: "Ukuran", type: "pilih", options: RASIO_GAMBAR_LUAS, default: "1:1" }, { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "1K", l: "1K" }, { v: "2K", l: "2K (tajam)" }], default: "1K" }],
    varian: (p) => res(p, ["1K", "2K"]),
    satuanDipakai: () => 1,
    contoh: { resolusi: "1K" },
  },
  {
    key: "ideogram-v3",
    nama: "Ideogram V3",
    pembuat: "Ideogram",
    kategori: "gambar",
    tier: "murah",
    ringkas: "Ahlinya teks dan logo di dalam gambar: poster, kemasan, spanduk.",
    satuan: "gambar",
    params: [
      PROMPT_GAMBAR,
      { key: "rasio", label: "Ukuran", type: "pilih", options: [{ v: "1:1", l: "Kotak 1:1" }, { v: "3:4", l: "Potret 3:4" }, { v: "9:16", l: "Story 9:16" }, { v: "4:3", l: "Foto 4:3" }, { v: "16:9", l: "Lebar 16:9" }], default: "1:1" },
      { key: "kualitas", label: "Kualitas", type: "pilih", options: [{ v: "TURBO", l: "Cepat (hemat)" }, { v: "BALANCED", l: "Seimbang" }, { v: "QUALITY", l: "Terbaik" }], default: "TURBO" },
    ],
    varian: (p) => (["BALANCED", "QUALITY"].includes(str(p.kualitas)) ? str(p.kualitas) : "TURBO"),
    satuanDipakai: () => 1,
    contoh: { kualitas: "TURBO" },
  },
  {
    key: "grok-image-2",
    nama: "Grok Imagine Image 2.0",
    pembuat: "xAI",
    kategori: "gambar",
    tier: "murah",
    ringkas: "Gambar kreatif dan ekspresif dari xAI, harga hemat.",
    satuan: "gambar",
    params: [PROMPT_GAMBAR, { key: "rasio", label: "Ukuran", type: "pilih", options: [{ v: "1:1", l: "Kotak 1:1" }, { v: "2:3", l: "Potret 2:3" }, { v: "3:2", l: "Foto 3:2" }, { v: "9:16", l: "Story 9:16" }, { v: "16:9", l: "Lebar 16:9" }], default: "1:1" }],
    varian: () => "std",
    satuanDipakai: () => 1,
    contoh: {},
  },
  {
    key: "imagen-4",
    nama: "Imagen 4",
    pembuat: "Google",
    kategori: "gambar",
    tier: "sedang",
    ringkas: "Foto realistis dengan detail halus dan pencahayaan natural dari Google.",
    satuan: "gambar",
    params: [PROMPT_GAMBAR, { key: "rasio", label: "Ukuran", type: "pilih", options: [{ v: "1:1", l: "Kotak 1:1" }, { v: "3:4", l: "Potret 3:4" }, { v: "4:3", l: "Foto 4:3" }, { v: "9:16", l: "Story 9:16" }, { v: "16:9", l: "Lebar 16:9" }], default: "1:1" }],
    varian: () => "std",
    satuanDipakai: () => 1,
    contoh: {},
  },
  {
    key: "imagen-4-ultra",
    nama: "Imagen 4 Ultra",
    pembuat: "Google",
    kategori: "gambar",
    tier: "mahal",
    ringkas: "Versi tertinggi Imagen: detail dan realisme paling halus untuk iklan dan katalog.",
    satuan: "gambar",
    params: [PROMPT_GAMBAR, { key: "rasio", label: "Ukuran", type: "pilih", options: [{ v: "1:1", l: "Kotak 1:1" }, { v: "3:4", l: "Potret 3:4" }, { v: "4:3", l: "Foto 4:3" }, { v: "9:16", l: "Story 9:16" }, { v: "16:9", l: "Lebar 16:9" }], default: "1:1" }],
    varian: () => "std",
    satuanDipakai: () => 1,
    contoh: {},
  },
  {
    key: "flux-2-flex",
    nama: "FLUX.2 Flex",
    pembuat: "Black Forest Labs",
    kategori: "gambar",
    tier: "mahal",
    ringkas: "Kontrol paling fleksibel untuk foto komersial dengan detail dan teks yang tajam.",
    satuan: "gambar",
    params: [PROMPT_GAMBAR, { key: "rasio", label: "Ukuran", type: "pilih", options: RASIO_GAMBAR_LUAS, default: "1:1" }, { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "1K", l: "1K" }, { v: "2K", l: "2K (tajam)" }], default: "1K" }],
    varian: (p) => res(p, ["1K", "2K"]),
    satuanDipakai: () => 1,
    contoh: { resolusi: "1K" },
  },
  {
    key: "wan-2-7-image-pro",
    nama: "Wan 2.7 Image Pro",
    pembuat: "Alibaba",
    kategori: "gambar",
    tier: "mahal",
    ringkas: "Mode berpikir untuk komposisi rumit, sampai 4K, bagus untuk poster dan visual brand.",
    satuan: "gambar",
    params: [PROMPT_GAMBAR, { key: "rasio", label: "Ukuran", type: "pilih", options: [{ v: "1:1", l: "Kotak 1:1" }, { v: "3:4", l: "Potret 3:4" }, { v: "4:3", l: "Foto 4:3" }, { v: "9:16", l: "Story 9:16" }, { v: "16:9", l: "Lebar 16:9" }, { v: "21:9", l: "Banner 21:9" }], default: "1:1" }, { key: "resolusi", label: "Resolusi", type: "pilih", options: RES3, default: "1K" }],
    varian: (p) => res(p),
    satuanDipakai: () => 1,
    contoh: { resolusi: "1K" },
  },
  {
    key: "seedream-5-pro",
    nama: "Seedream 5.0 Pro",
    pembuat: "ByteDance",
    kategori: "gambar",
    tier: "mahal",
    ringkas: "Seedream kelas atas: detail, warna, dan teks paling rapi untuk visual kampanye.",
    satuan: "gambar",
    params: [
      PROMPT_GAMBAR,
      { key: "rasio", label: "Ukuran", type: "pilih", options: [...RASIO_GAMBAR, { v: "2:3", l: "Potret 2:3" }, { v: "3:2", l: "Foto 3:2" }, { v: "21:9", l: "Banner 21:9" }], default: "1:1" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "1K", l: "1K" }, { v: "2K", l: "2K (tajam)" }], default: "1K" },
    ],
    varian: (p) => res(p, ["1K", "2K"]),
    satuanDipakai: () => 1,
    contoh: { resolusi: "1K" },
  },
  {
    key: "seedance-2-mini",
    nama: "Seedance 2.0 Mini",
    pembuat: "ByteDance",
    kategori: "video",
    tier: "murah",
    ringkas: "Seedance versi ringan dan termurah, tetap bersuara. Cocok untuk draf dan konten harian.",
    satuan: "detik",
    params: [
      PROMPT_VIDEO,
      FOTO_AWAL,
      { key: "rasio", label: "Ukuran", type: "pilih", options: RASIO_VIDEO, default: "9:16" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "480p", l: "480p (hemat)" }, { v: "720p", l: "720p (HD)" }], default: "480p" },
      { key: "durasi", label: "Durasi", type: "pilih", options: [{ v: "5", l: "5 detik" }, { v: "8", l: "8 detik" }, { v: "10", l: "10 detik" }, { v: "15", l: "15 detik" }], default: "5" },
      { key: "audio", label: "Buat suara/musik otomatis", type: "saklar", default: true },
    ],
    varian: (p) => (str(p.resolusi) === "720p" ? "720p" : "480p"),
    satuanDipakai: (p) => durasi(p.durasi, [5, 8, 10, 15]),
    contoh: { resolusi: "480p", durasi: "5" },
  },
  {
    key: "pixverse-v6",
    nama: "PixVerse V6",
    pembuat: "PixVerse",
    kategori: "video",
    tier: "murah",
    ringkas: "Video cepat dan murah dengan efek gerak yang hidup, bagus untuk konten sosial media.",
    satuan: "detik",
    params: [
      PROMPT_VIDEO,
      FOTO_AWAL,
      { key: "rasio", label: "Ukuran (kalau tanpa foto)", type: "pilih", options: RASIO_VIDEO, default: "9:16" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "540p", l: "540p (hemat)" }, { v: "720p", l: "720p (HD)" }, { v: "1080p", l: "1080p (Full HD)" }], default: "540p" },
      { key: "durasi", label: "Durasi", type: "pilih", options: [{ v: "5", l: "5 detik" }, { v: "8", l: "8 detik" }, { v: "10", l: "10 detik" }], default: "5" },
      { key: "audio", label: "Buat suara otomatis", type: "saklar", default: false },
    ],
    varian: (p) => `${["720p", "1080p"].includes(str(p.resolusi)) ? str(p.resolusi) : "540p"}-${p.audio === true ? "suara" : "senyap"}`,
    satuanDipakai: (p) => durasi(p.durasi, [5, 8, 10]),
    contoh: { resolusi: "540p", durasi: "5", audio: false },
  },
  {
    key: "wan-3-0",
    nama: "Wan 3.0",
    pembuat: "Alibaba",
    kategori: "video",
    tier: "murah",
    ringkas: "Wan generasi baru: teks atau foto jadi video bersuara, sampai 15 detik dengan harga hemat.",
    satuan: "detik",
    params: [
      PROMPT_VIDEO,
      FOTO_AWAL,
      { key: "rasio", label: "Ukuran (kalau tanpa foto)", type: "pilih", options: RASIO_WAN, default: "9:16" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "480P", l: "480p (hemat)" }, { v: "720P", l: "720p (HD)" }, { v: "1080P", l: "1080p (Full HD)" }], default: "480P" },
      DURASI_5_10_15,
      { key: "audio", label: "Buat suara otomatis", type: "saklar", default: true },
    ],
    varian: (p) => (["720P", "1080P"].includes(str(p.resolusi)) ? str(p.resolusi) : "480P"),
    satuanDipakai: (p) => durasi(p.durasi, [5, 10, 15]),
    contoh: { resolusi: "480P", durasi: "5" },
  },
  {
    key: "kling-3-turbo",
    nama: "Kling 3.0 Turbo",
    pembuat: "Kuaishou",
    kategori: "video",
    tier: "mahal",
    ringkas: "Kling kelas atas yang cepat: gerakan sinematik sampai 1080p dengan suara otomatis.",
    satuan: "detik",
    params: [
      PROMPT_VIDEO,
      FOTO_AWAL,
      { key: "rasio", label: "Ukuran (kalau tanpa foto)", type: "pilih", options: RASIO_VIDEO, default: "9:16" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "720p", l: "720p (HD)" }, { v: "1080p", l: "1080p (Full HD)" }], default: "720p" },
      DURASI_5_10_15,
    ],
    varian: (p) => (str(p.resolusi) === "1080p" ? "1080p" : "720p"),
    satuanDipakai: (p) => durasi(p.durasi, [5, 10, 15]),
    contoh: { resolusi: "720p", durasi: "5" },
  },
  {
    key: "happyhorse-1-1",
    nama: "HappyHorse 1.1",
    pembuat: "Alibaba",
    kategori: "video",
    tier: "mahal",
    ringkas: "Video realistis kelas atas dengan gerakan halus dan konsisten, teks atau foto.",
    satuan: "detik",
    params: [
      PROMPT_VIDEO,
      FOTO_AWAL,
      { key: "rasio", label: "Ukuran (kalau tanpa foto)", type: "pilih", options: RASIO_WAN, default: "9:16" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "720p", l: "720p (HD)" }, { v: "1080p", l: "1080p (Full HD)" }], default: "720p" },
      DURASI_5_10_15,
    ],
    varian: (p) => (str(p.resolusi) === "1080p" ? "1080p" : "720p"),
    satuanDipakai: (p) => durasi(p.durasi, [5, 10, 15]),
    contoh: { resolusi: "720p", durasi: "5" },
  },
  {
    key: "happyhorse-1-0",
    nama: "HappyHorse 1.0",
    pembuat: "Alibaba",
    kategori: "video",
    tier: "mahal",
    ringkas: "Video premium dengan detail dan konsistensi karakter yang kuat, teks atau foto.",
    satuan: "detik",
    params: [
      PROMPT_VIDEO,
      FOTO_AWAL,
      { key: "rasio", label: "Ukuran (kalau tanpa foto)", type: "pilih", options: RASIO_WAN, default: "9:16" },
      { key: "resolusi", label: "Resolusi", type: "pilih", options: [{ v: "720p", l: "720p (HD)" }, { v: "1080p", l: "1080p (Full HD)" }], default: "720p" },
      DURASI_5_10_15,
    ],
    varian: (p) => (str(p.resolusi) === "1080p" ? "1080p" : "720p"),
    satuanDipakai: (p) => durasi(p.durasi, [5, 10, 15]),
    contoh: { resolusi: "720p", durasi: "5" },
  },
  {
    key: "elevenlabs-turbo-2-5",
    nama: "ElevenLabs Turbo 2.5",
    pembuat: "ElevenLabs",
    kategori: "suara",
    tier: "sedang",
    ringkas: "Suara natural yang cepat dan lebih murah dari ElevenLabs, banyak bahasa.",
    satuan: "1.000 karakter",
    params: [
      { key: "teks", label: "Teks yang dibacakan", type: "teks", max: 5000, rows: 6, min: 2, placeholder: "Tulis naskah voice over di sini." },
      { key: "suara", label: "Suara", type: "pilih", options: SUARA_TTS, default: SUARA_TTS[0].v },
    ],
    varian: () => "std",
    satuanDipakai: (p) => Math.max(1, Math.ceil(str(p.teks).length / 100)) / 10,
    contoh: { teks: "x".repeat(1000) },
  },
  {
    key: "elevenlabs-v4-turbo",
    nama: "ElevenLabs v4 Turbo",
    pembuat: "ElevenLabs",
    kategori: "suara",
    tier: "sedang",
    ringkas: "Kualitas v4 versi cepat, mendukung tag ekspresi seperti [tertawa], hemat waktu.",
    satuan: "1.000 karakter",
    params: [
      { key: "teks", label: "Teks yang dibacakan", type: "teks", max: 10000, rows: 6, min: 2, placeholder: "Tulis naskah voice over di sini." },
      { key: "suara", label: "Suara", type: "pilih", options: SUARA_TTS, default: SUARA_TTS[0].v },
    ],
    varian: () => "std",
    satuanDipakai: (p) => Math.max(1, Math.ceil(str(p.teks).length / 100)) / 10,
    contoh: { teks: "x".repeat(1000) },
  },
  {
    key: "elevenlabs-multilingual-v2",
    nama: "ElevenLabs Multilingual v2",
    pembuat: "ElevenLabs",
    kategori: "suara",
    tier: "sedang",
    ringkas: "Andal untuk banyak bahasa termasuk Indonesia, intonasi stabil untuk narasi panjang.",
    satuan: "1.000 karakter",
    params: [
      { key: "teks", label: "Teks yang dibacakan", type: "teks", max: 5000, rows: 6, min: 2, placeholder: "Tulis naskah voice over di sini." },
      { key: "suara", label: "Suara", type: "pilih", options: SUARA_TTS, default: SUARA_TTS[0].v },
    ],
    varian: () => "std",
    satuanDipakai: (p) => Math.max(1, Math.ceil(str(p.teks).length / 100)) / 10,
    contoh: { teks: "x".repeat(1000) },
  },
  {
    key: "elevenlabs-v3",
    nama: "ElevenLabs v3",
    pembuat: "ElevenLabs",
    kategori: "suara",
    tier: "mahal",
    ringkas: "Paling ekspresif: emosi dan nada paling hidup untuk iklan dan cerita.",
    satuan: "1.000 karakter",
    params: [
      { key: "teks", label: "Teks yang dibacakan", type: "teks", max: 5000, rows: 6, min: 2, placeholder: "Tulis naskah voice over di sini." },
      { key: "suara", label: "Suara", type: "pilih", options: SUARA_TTS, default: SUARA_TTS[0].v },
    ],
    varian: () => "std",
    satuanDipakai: (p) => Math.max(1, Math.ceil(str(p.teks).length / 100)) / 10,
    contoh: { teks: "x".repeat(1000) },
  },
  {
    key: "gemini-2-5-pro-tts",
    nama: "Gemini 2.5 Pro TTS",
    pembuat: "Google",
    kategori: "suara",
    tier: "murah",
    ringkas: "Suara Google kualitas pro dengan banyak gaya bicara, sangat hemat.",
    satuan: "1.000 karakter",
    params: [
      { key: "teks", label: "Teks yang dibacakan", type: "teks", max: 5000, rows: 6, min: 2, placeholder: "Tulis naskah voice over di sini." },
      { key: "suara", label: "Suara", type: "pilih", options: SUARA_GEMINI, default: "Kore" },
      { key: "gaya", label: "Gaya bicara", type: "pilih", options: GAYA_GEMINI, default: "none" },
    ],
    varian: () => "std",
    satuanDipakai: (p) => Math.max(1, Math.ceil(str(p.teks).length / 100)) / 10,
    contoh: { teks: "x".repeat(1000) },
  },
  {
    key: "seed-audio-1-5",
    nama: "Seed Audio 1.5",
    pembuat: "ByteDance",
    kategori: "suara",
    tier: "mahal",
    ringkas: "Suara yang meniru gaya bicara manusia nyata, lengkap dengan jeda dan emosi.",
    satuan: "1.000 karakter",
    params: [
      { key: "teks", label: "Teks yang dibacakan", type: "teks", max: 3000, rows: 6, min: 2, placeholder: "Tulis naskah voice over di sini." },
      { key: "suara", label: "Karakter suara", type: "pilih", options: SUARA_SEED, default: "ramah_pria" },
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

/** Cara pakai model video: dari teks, dari foto, atau keduanya (foto awal opsional). */
export type Modus = "teks" | "foto";
export const MODUS: { key: Modus; label: string; ikon: string; ket: string }[] = [
  { key: "teks", label: "Teks → Video", ikon: "✍️", ket: "Tulis deskripsi, AI membuat videonya" },
  { key: "foto", label: "Foto → Video", ikon: "🖼️", ket: "Unggah foto, AI menggerakkannya" },
];
export function modusOf(m: Model): Modus[] {
  const foto = m.params.find((p) => p.type === "gambar") as Extract<Param, { type: "gambar" }> | undefined;
  if (!foto) return ["teks"];
  return foto.wajib ? ["foto"] : ["teks", "foto"];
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
