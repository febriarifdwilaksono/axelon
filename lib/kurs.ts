// KHUSUS SERVER. Satu sumber kurs USD -> Rp untuk semua hitungan modal (GPU, klip, suara, dan nanti Studio AI).
// Diperbarui otomatis tiap hari dari kurs pasar (sumber gratis tanpa kunci), disimpan di tabel setelan_app supaya
// tetap ada setelah server restart. Kurs hitung = kurs pasar + cadangan (default 2%) supaya aman dari naik-turun harian.
// KURS_USD di env = batas bawah (dipakai juga kalau sumber kurs tidak bisa dihubungi).
import { pool } from "./db";

const SUMBER = [
  { url: "https://open.er-api.com/v6/latest/USD", ambil: (j: any) => j?.rates?.IDR },
  { url: "https://api.frankfurter.app/latest?from=USD&to=IDR", ambil: (j: any) => j?.rates?.IDR },
];
const CADANGAN = () => Number(process.env.KURS_CADANGAN_PERSEN ?? 2) / 100;
const CADANGAN_AWAL = 18400; // dipakai sampai kurs pertama berhasil diambil
const SEGAR_MS = 6 * 3600_000;

type Data = { pasar: number; waktu: number; sumber: string };
const g = globalThis as unknown as { __axelonKurs?: { data: Data | null; jalan: boolean; coba: number } };
const st = (g.__axelonKurs ??= { data: null, jalan: false, coba: 0 });

async function ambilPasar(): Promise<Data | null> {
  for (const s of SUMBER) {
    try {
      const r = await fetch(s.url, { signal: AbortSignal.timeout(10_000) });
      const v = Number(s.ambil(await r.json()));
      if (r.ok && v > 5000 && v < 100000) return { pasar: v, waktu: Date.now(), sumber: new URL(s.url).host };
    } catch {}
  }
  return null;
}

async function segarkan() {
  if (st.jalan || Date.now() - st.coba < 60_000) return;
  st.jalan = true;
  st.coba = Date.now();
  try {
    if (!st.data) {
      const r = await pool.query<{ nilai: Data }>(`select nilai from setelan_app where kunci = 'kurs:usd'`).catch(() => null);
      if (r?.rows[0]?.nilai?.pasar) st.data = r.rows[0].nilai;
    }
    if (st.data && Date.now() - st.data.waktu < SEGAR_MS) return;
    const baru = await ambilPasar();
    if (!baru) return console.warn("kurs: sumber kurs tidak bisa dihubungi, pakai kurs terakhir");
    if (st.data && Math.abs(baru.pasar / st.data.pasar - 1) > 0.05) console.warn(`kurs: berubah >5% ${st.data.pasar} -> ${baru.pasar}`);
    st.data = baru;
    await pool
      .query(
        `insert into setelan_app (kunci, nilai, oleh) values ('kurs:usd', $1::jsonb, 'otomatis')
         on conflict (kunci) do update set nilai = excluded.nilai, oleh = excluded.oleh, updated_at = now()`,
        [JSON.stringify(baru)],
      )
      .catch(() => {});
  } finally {
    st.jalan = false;
  }
}

/** Kurs pasar USD->Rp terakhir (tanpa cadangan). Sinkron; menyegarkan di latar kalau sudah lewat 6 jam. */
export function kursPasar() {
  if (!st.data || Date.now() - st.data.waktu > SEGAR_MS) void segarkan();
  return st.data?.pasar ?? CADANGAN_AWAL;
}

/** Kurs untuk menghitung modal: kurs pasar + cadangan, tidak pernah di bawah KURS_USD (env). */
export function kursHitung() {
  return Math.ceil(Math.max(Number(process.env.KURS_USD) || 0, kursPasar() * (1 + CADANGAN())));
}

/** Untuk halaman admin. */
export async function infoKurs() {
  await segarkan();
  kursPasar();
  return { pasar: st.data?.pasar ?? null, hitung: kursHitung(), waktu: st.data?.waktu ?? null, sumber: st.data?.sumber ?? null, cadanganPersen: CADANGAN() * 100 };
}

if (process.env.DATABASE_URL && process.env.NEXT_PHASE !== "phase-production-build") void segarkan();
