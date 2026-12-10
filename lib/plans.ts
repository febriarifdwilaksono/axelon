// Semua angka paket dan kuota ada di sini supaya gampang diubah.
export type PlanId = "gratis" | "hemat" | "pro";

export type Plan = {
  id: PlanId;
  name: string;
  price: number; // Rupiah per bulan
  tagline: string;
  chatPerDay: number; // pesan ke karyawan AI per hari
  imagePerDay: number; // gambar AI per hari
  allAgents: boolean;
  features: string[];
};

export const PLANS: Record<PlanId, Plan> = {
  gratis: {
    id: "gratis",
    name: "Gratis",
    price: 0,
    tagline: "Coba dulu, tanpa kartu, tanpa bayar.",
    chatPerDay: 10,
    imagePerDay: 2,
    allAgents: false,
    features: [
      "Semua alat gambar di browser tanpa batas",
      "10 pesan karyawan AI per hari",
      "2 gambar AI per hari",
      "3 karyawan AI dasar",
    ],
  },
  hemat: {
    id: "hemat",
    name: "Hemat",
    price: 25000,
    tagline: "Buat UMKM yang mulai rutin bikin konten.",
    chatPerDay: 40,
    imagePerDay: 5,
    allAgents: true,
    features: [
      "Semua fitur Gratis",
      "40 pesan karyawan AI per hari",
      "5 gambar AI per hari",
      "Semua karyawan AI",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    price: 50000,
    tagline: "Buat yang jualan tiap hari dan butuh banyak konten.",
    chatPerDay: 100,
    imagePerDay: 15,
    allAgents: true,
    features: [
      "Semua fitur Hemat",
      "100 pesan karyawan AI per hari",
      "15 gambar AI per hari",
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
