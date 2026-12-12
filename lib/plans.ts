// Semua angka paket dan kuota ada di sini supaya gampang diubah.
export type PlanId = "gratis" | "hemat" | "pro" | "ebook";

export type Plan = {
  id: PlanId;
  name: string;
  price: number; // Rupiah per bulan
  minMonths?: number; // minimal kontrak (bulan), dibayar di muka
  tagline: string;
  imagePerDay: number; // gambar AI per hari
  allAgents: boolean;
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
    shopeeShops: 1,
    features: [
      "Tim Ebook & Modul: Citra + 6 agen spesialis",
      "Riset, outline, naskah, edit, cover, sampai PDF/EPUB/DOCX",
      "Proyek ebook tanpa batas lewat Claude atau ChatGPT kamu",
      "5 gambar AI per hari untuk cover & visual",
      "Minimal 3 bulan, dibayar di muka",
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

export const AKTIF_PLANS: PlanId[] = ["gratis", "ebook"];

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
