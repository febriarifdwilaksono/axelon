// Rumus harga Studio AI (murni, aman di browser). Dipakai server untuk memotong koin dan browser untuk menampilkan harga.
//
// biaya_rp  = biaya_acuan_usd_per_satuan × satuan × kurs × (1 + cadangan)
// margin    = margin_dasar + margin_tambah × titik / (biaya_rp + titik)
//             → barang murah dapat margin % lebih besar (menutup gagal, biaya bayar, server),
//               barang mahal (video) margin % turun mendekati margin_dasar supaya tetap terjangkau.
// harga     = bulatkan_cantik( max(min_koin, biaya_rp × (1 + margin)) )
// 1 koin = Rp1.

export type SetelanHarga = {
  kurs: number; // Rp per USD yang dipakai
  cadangan: number; // 0.04 = +4% untuk selisih kurs & biaya top-up penyedia
  marginDasar: number; // 0.40
  marginTambah: number; // 0.60
  titik: number; // Rp2.000
  minKoin: number; // 100
  // Suara AI (owner 2026-12-14): harga TETAP per blok 1.000 karakter, bukan rumus margin di atas.
  // Sampai 1.000 karakter = 1 blok; 1.001 karakter = 2 blok; dst (lihat lib/studio/hitung.ts).
  suaraBlok: number; // 100 koin / blok
};

// Aturan owner (2026-12-13): untung minimal 100% dari HPP (harga jual >= 2x modal).
export const MARGIN_MINIMAL = 1.0;
export const SETELAN_AWAL: SetelanHarga = { kurs: 17000, cadangan: 0.04, marginDasar: 1.0, marginTambah: 0.6, titik: 2000, minKoin: 100, suaraBlok: 100 };

export function bulatkanCantik(n: number) {
  const step = n < 1000 ? 10 : n < 10000 ? 50 : 100;
  return Math.ceil(n / step) * step;
}

export function marginUntuk(biayaRp: number, s: SetelanHarga) {
  return Math.max(MARGIN_MINIMAL, s.marginDasar) + (s.marginTambah * s.titik) / (Math.max(0, biayaRp) + s.titik);
}

export function biayaRp(acuanUsdPerSatuan: number, satuan: number, s: SetelanHarga) {
  return acuanUsdPerSatuan * satuan * s.kurs * (1 + s.cadangan);
}

export function hargaKoin(acuanUsdPerSatuan: number, satuan: number, s: SetelanHarga) {
  const b = biayaRp(acuanUsdPerSatuan, satuan, s);
  return bulatkanCantik(Math.max(s.minKoin, b * (1 + marginUntuk(b, s))));
}
