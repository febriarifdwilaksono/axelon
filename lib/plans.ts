// Semua angka paket dan kuota ada di sini supaya gampang diubah.
export type PlanId = "gratis" | "hemat" | "pro" | "ebook" | "tiktok";

export type Plan = {
  id: PlanId;
  name: string;
  price: number; // Rupiah per bulan
  minMonths?: number; // minimal kontrak (bulan), dibayar di muka
  tagline: string;
  imagePerDay: number; // gambar AI per hari
  allAgents: boolean;
  ids?: PlanId[]; // gabungan beberapa paket aktif (lihat lib/langganan.ts)
  tim?: string[]; // kalau diisi: paket ini hanya membuka platform ini (paket per platform)
  shopeeShops: number; // toko Shopee yang bisa dihubungkan
  features: string[];
};

export const PLANS: Record<PlanId, Plan> = {
  gratis: {
    id: "gratis",
    name: "Gratis",
    price: 0,
    tagline: "Coba dulu, tanpa kartu, tanpa bayar.",
    imagePerDay: 2,
    allAgents: false,
    shopeeShops: 1,
    features: [
      "3 karyawan AI (caption, CS, deskripsi produk)",
      "Dipakai lewat Claude atau ChatGPT kamu sendiri, tanpa batas chat",
      "2 gambar AI per hari",
      "Hubungkan 1 toko Shopee",
      "Semua alat gambar di browser tanpa batas",
    ],
  },
  hemat: {
    id: "hemat",
    name: "Hemat",
    price: 25000,
    tagline: "Buat UMKM yang mulai rutin bikin konten.",
    imagePerDay: 5,
    allAgents: true,
    shopeeShops: 3,
    features: [
      "Semua fitur Gratis",
      "Semua 6 karyawan AI (+ iklan, kalender konten, naskah video)",
      "5 gambar AI per hari",
      "Hubungkan 3 toko Shopee",
      "Karyawan baru tiap ada rilis",
    ],
  },
  ebook: {
    id: "ebook",
    name: "Ebook & Modul",
    price: 15000,
    minMonths: 3,
    tagline: "Tim AI Ebook & Modul lengkap, dari riset sampai file siap jual.",
    imagePerDay: 5,
    allAgents: true,
    tim: ["ebook"],
    shopeeShops: 1,
    features: [
      "Tim Ebook & Modul: Citra + 6 agen spesialis",
      "Riset, outline, naskah, edit, cover, sampai PDF/EPUB/DOCX",
      "Proyek ebook tanpa batas lewat Claude atau ChatGPT kamu",
      "5 gambar AI per hari untuk cover & visual",
      "Minimal 3 bulan, dibayar di muka",
    ],
  },
  tiktok: {
    id: "tiktok",
    name: "Konten TikTok",
    price: 25000,
    minMonths: 3,
    tagline: "Tim AI TikTok lengkap, dari riset tren sampai video siap upload.",
    imagePerDay: 10,
    allAgents: true,
    tim: ["tiktok"],
    shopeeShops: 1,
    features: [
      "Tim Konten TikTok: Satya + 7 agen spesialis",
      "Riset tren, pilar konten, kalender 30 hari, naskah 3 hook",
      "Caption, hashtag, bio, cover dengan teks di zona aman",
      "Video 9:16 siap upload (juga 4:5 & 1:1) + paket unggah",
      "10 gambar AI per hari, minimal 3 bulan dibayar di muka",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    price: 50000,
    tagline: "Buat yang jualan tiap hari dan butuh banyak konten.",
    imagePerDay: 15,
    allAgents: true,
    shopeeShops: 10,
    features: [
      "Semua fitur Hemat",
      "15 gambar AI per hari",
      "Hubungkan 10 toko Shopee",
      "Prioritas fitur baru (video AI menyusul)",
    ],
  },
};

export function planOf(id: string | null | undefined, until?: Date | string | null): Plan {
  const p = PLANS[(id as PlanId) ?? "gratis"] ?? PLANS.gratis;
  if (p.id !== "gratis" && until && new Date(until).getTime() < Date.now()) return PLANS.gratis;
  return p;
}

export const AKTIF_PLANS: PlanId[] = ["gratis", "ebook", "tiktok"];

/** Apakah paket ini membuka platform (tim) tertentu. Paket per platform hanya membuka platformnya sendiri. */
export function bolehTim(p: Plan, slug: string, free = false) {
  if (free) return true;
  if (!p.allAgents) return false;
  return !p.tim || p.tim.includes(slug);
}

export function minMonths(p: Plan) {
  return Math.max(1, p.minMonths ?? 1);
}

export function rupiah(n: number) {
  return "Rp" + n.toLocaleString("id-ID");
}

// Harga yang ditampilkan untuk satu platform (paket bernama sama dengan slug, kalau ada).
export function teamPrice(slug: string, free: boolean) {
  if (free) return { teks: "Gratis", sub: "" };
  const p = PLANS[slug as PlanId] ?? PLANS.hemat;
  const m = minMonths(p);
  return { teks: `${rupiah(p.price)}/bulan`, sub: m > 1 ? `min. ${m} bulan` : "" };
}

/** Gabungkan beberapa paket aktif jadi satu hak akses: kuota terbesar, platform digabung. */
export function gabungPaket(list: Plan[]): Plan {
  const aktif = list.filter((p) => p.id !== "gratis");
  if (!aktif.length) return PLANS.gratis;
  if (aktif.length === 1) return { ...aktif[0], ids: [aktif[0].id] };
  const semua = aktif.some((p) => p.allAgents && !p.tim);
  return {
    ...aktif[0],
    name: aktif.map((p) => p.name).join(" + "),
    imagePerDay: Math.max(...aktif.map((p) => p.imagePerDay)),
    shopeeShops: Math.max(...aktif.map((p) => p.shopeeShops)),
    allAgents: aktif.some((p) => p.allAgents),
    tim: semua ? undefined : Array.from(new Set(aktif.flatMap((p) => p.tim ?? []))),
    ids: aktif.map((p) => p.id),
  };
}
