// KHUSUS SERVER. Satu sumber kurs USD -> Rp untuk semua hitungan modal (GPU, klip, suara) DAN Studio AI.
// Datanya sama dengan Studio: app_setting 'kurs_usd' (diperbarui otomatis oleh segarkanKurs dari kurs pasar;
// admin bisa mengisi kurs manual di /admin/studio). Kurs hitung alat = (manual || pasar) + cadangan (default 2%),
// tidak pernah di bawah KURS_USD (env). Studio menambahkan cadangannya sendiri (4%) di lib/studio/harga.ts.
import { pool } from "./db";
import { segarkanKurs, type InfoKurs } from "./studio/server";

const CADANGAN = () => Number(process.env.KURS_CADANGAN_PERSEN ?? 2) / 100;
const CADANGAN_AWAL = 18400; // dipakai sampai kurs pertama terbaca
const SEGAR_MS = 6 * 3600_000;

const g = globalThis as unknown as { __axelonKurs?: { info: InfoKurs | null; dibaca: number; jalan: boolean } };
const st = (g.__axelonKurs ??= { info: null, dibaca: 0, jalan: false });

async function baca() {
  const r = await pool.query<{ value: InfoKurs }>(`select value from app_setting where key='kurs_usd'`).catch(() => null);
  st.info = r?.rows[0]?.value ?? st.info;
  st.dibaca = Date.now();
}

async function segarkan() {
  if (st.jalan) return;
  st.jalan = true;
  try {
    await baca();
    const umur = st.info?.waktu ? Date.now() - Date.parse(st.info.waktu) : Infinity;
    if (umur > SEGAR_MS) {
      await segarkanKurs().catch((e) => console.warn("kurs:", (e as Error).message));
      await baca();
    }
  } finally {
    st.jalan = false;
  }
}

const dasar = () => st.info?.manual || st.info?.pasar || st.info?.dipakai || CADANGAN_AWAL;

/** Kurs pasar (atau manual admin) USD->Rp, tanpa cadangan. Sinkron; baca ulang di latar tiap 10 menit. */
export function kursPasar() {
  if (Date.now() - st.dibaca > 10 * 60_000) void segarkan();
  return dasar();
}

/** Kurs untuk menghitung modal alat: kurs pasar + cadangan, tidak pernah di bawah KURS_USD (env). */
export function kursHitung() {
  return Math.ceil(Math.max(Number(process.env.KURS_USD) || 0, kursPasar() * (1 + CADANGAN())));
}

/** Untuk halaman admin. */
export async function infoKurs() {
  await segarkan();
  return {
    pasar: st.info?.pasar ?? null,
    manual: st.info?.manual ?? null,
    hitung: kursHitung(),
    waktu: st.info?.waktu ? Date.parse(st.info.waktu) : null,
    cadanganPersen: CADANGAN() * 100,
  };
}

if (process.env.DATABASE_URL && process.env.NEXT_PHASE !== "phase-production-build") void segarkan();
