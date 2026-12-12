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
