// KHUSUS SERVER. Aturan owner (2026-12-13): untung MINIMAL 100% dari HPP (harga jual >= 2x modal) untuk semua alat,
// dan minimal 150% (>= 2,5x modal) untuk mesin di GPU serverless sendiri.
// Harga env tetap dipakai kalau lebih tinggi. Kalau biaya nyata dari penyedia naik, harga ikut naik otomatis (tidak pernah turun
// di bawah harga env). Biaya nyata disimpan di memori (hilang saat restart; diisi lagi dari pekerjaan berikutnya).

import { kursUsd } from "./kurs";

export const KALI_MIN = 2; // untung 100%
export const KALI_MIN_GPU = 2.5; // untung 150%

/** Kurs USD→Rp harian (kurs pasar + cadangan selisih kurs), lihat lib/kurs.ts. */
export const kurs = () => kursUsd();

const biayaNyata = new Map<string, number>(); // kunci -> USD per satuan (nilai tertinggi yang pernah terlihat dalam 7 hari)
const waktuCatat = new Map<string, number>();

/** Catat biaya nyata per satuan (USD). Menyimpan nilai tertinggi selama 7 hari supaya aman. */
export function catatBiaya(kunci: string, usd: number) {
  if (!Number.isFinite(usd) || usd <= 0) return;
  const lama = biayaNyata.get(kunci) ?? 0;
  const basi = Date.now() - (waktuCatat.get(kunci) ?? 0) > 7 * 24 * 3600_000;
  if (usd > lama || basi) {
    biayaNyata.set(kunci, usd);
    waktuCatat.set(kunci, Date.now());
    if (usd > lama * 1.05 && lama > 0) console.warn(`biaya ${kunci} naik: $${lama.toFixed(4)} -> $${usd.toFixed(4)}`);
  }
}

const bulat = (rp: number, ke: number) => Math.ceil(rp / ke) * ke;

/**
 * Harga koin yang menjamin untung minimal.
 * @param hargaEnv harga yang diatur admin (env)
 * @param hppUsd modal per satuan yang diketahui (harga publik penyedia)
 * @param kali 2 (100%) atau 2,5 (150%)
 */
export function hargaAman(kunci: string, hargaEnv: number, hppUsd: number, kali = KALI_MIN, ke = 100) {
  if (hargaEnv <= 0) return 0; // 0 = dimatikan admin
  const modal = Math.max(hppUsd, biayaNyata.get(kunci) ?? 0) * kurs();
  return Math.max(hargaEnv, bulat(modal * kali, ke));
}

/** Untuk laporan/log admin. */
export function ringkasBiaya() {
  return Object.fromEntries([...biayaNyata].map(([k, v]) => [k, { usd: v, rp: Math.round(v * kurs()) }]));
}
