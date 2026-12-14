// Hitung harga job dari tabel harga (aman di browser: hanya angka, tanpa info penyedia).
import { bawaan, modelOf } from "./katalog";
import { bulatkanCantik, hargaKoin, type SetelanHarga } from "./harga";

export type TabelHarga = Record<string, Record<string, { acuanUsd: number; lockKoin: number | null; tersedia: boolean }>>;

export function hargaDari(t: TabelHarga, s: SetelanHarga, modelKey: string, p: Record<string, unknown>) {
  const m = modelOf(modelKey);
  if (!m) return null;
  const varian = m.varian(p);
  const satuan = m.satuanDipakai(p);
  const h = t[modelKey]?.[varian];
  if (!h || !h.tersedia) return null;
  // Suara AI: harga tetap per blok 1.000 karakter (owner), tidak lewat rumus margin umum.
  if (modelKey === "suara-ai") return { varian, satuan, koin: Math.max(1, Math.round(satuan)) * s.suaraBlok };
  const koin = h.lockKoin ? bulatkanCantik(Math.max(s.minKoin, h.lockKoin * satuan)) : hargaKoin(h.acuanUsd, satuan, s);
  return { varian, satuan, koin };
}

// Harga termurah model (untuk label "mulai dari"): pilihan contoh, atau varian termurah yang tersedia.
export function mulaiDari(t: TabelHarga, s: SetelanHarga, modelKey: string) {
  const m = modelOf(modelKey);
  if (!m) return null;
  const contoh = { ...bawaan(m), ...m.contoh };
  const h = hargaDari(t, s, modelKey, contoh);
  if (h) return h.koin;
  const satuan = m.satuanDipakai(contoh);
  const xs = Object.values(t[modelKey] ?? {})
    .filter((x) => x.tersedia)
    .map((x) => (x.lockKoin ? bulatkanCantik(Math.max(s.minKoin, x.lockKoin * satuan)) : hargaKoin(x.acuanUsd, satuan, s)));
  return xs.length ? Math.min(...xs) : null;
}

const fmt = (n: number) => Math.round(n).toLocaleString("id-ID");

/** Harga per satuan yang mudah dipahami pelanggan: "200 / gambar", "3.740 / detik", "410 / 1.000 karakter". */
export function labelHarga(t: TabelHarga, s: SetelanHarga, modelKey: string, p?: Record<string, unknown>): { utama: string; sub?: string } | null {
  const m = modelOf(modelKey);
  if (!m) return null;
  const pp = p ?? { ...bawaan(m), ...m.contoh };
  let koin: number;
  let satuan: number;
  const h = hargaDari(t, s, modelKey, pp);
  if (h) {
    koin = h.koin;
    satuan = h.satuan;
  } else {
    const k = mulaiDari(t, s, modelKey);
    if (k == null) return null;
    koin = k;
    satuan = m.satuanDipakai(pp);
  }
  const per = koin / Math.max(satuan, 0.0001);
  if (m.satuan === "gambar") return { utama: `${fmt(per)} / gambar` };
  if (m.satuan === "detik") return { utama: `${fmt(per)} / detik`, sub: `≈ ${fmt(per * 5)} / 5 detik` };
  return { utama: `${fmt(per)} / 1.000 karakter`, sub: "minimal segitu, naik 100 tiap kelipatan 1.000 karakter" };
}

/** Rincian total untuk tombol/ringkasan: "5 detik × 3.740 / detik". */
export function rincianHarga(modelKey: string, koin: number, satuan: number) {
  const m = modelOf(modelKey);
  if (!m) return "";
  const per = koin / Math.max(satuan, 0.0001);
  if (m.satuan === "gambar") return `1 gambar × ${fmt(per)}`;
  if (m.satuan === "detik") return `${fmt(satuan)} detik × ${fmt(per)} / detik`;
  return `${fmt(satuan)} blok × 1.000 karakter × ${fmt(per)} koin`;
}
