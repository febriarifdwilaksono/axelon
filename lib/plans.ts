// Semua angka paket dan kuota ada di sini supaya gampang diubah.
export type PlanId = "gratis" | "hemat" | "pro";

export type Plan = {
  id: PlanId;
  name: string;
  price: number; // Rupiah per bulan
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
      "Dipakai lewat Claude kamu sendiri, tanpa batas chat",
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

export function rupiah(n: number) {
  return "Rp" + n.toLocaleString("id-ID");
}
