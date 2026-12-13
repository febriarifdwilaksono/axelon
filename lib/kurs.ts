// KHUSUS SERVER. Kurs USD→Rp harian untuk menghitung modal (HPP) dalam rupiah.
// Diambil otomatis sekali sehari dari sumber publik gratis (open.er-api.com, cadangan frankfurter.dev),
// disimpan di setelan_app (kunci 'kurs:usd') supaya tetap ada setelah restart.
// Kurs yang dipakai = kurs pasar + cadangan selisih kurs (KURS_CADANGAN_PERSEN, bawaan 2%).
// KURS_USD di env = batas bawah (lantai): kurs yang dipakai tidak pernah di bawah angka itu.
import { pool } from "./db";

type Kurs = { pasar: number; sumber: string; waktu: number };

const CADANGAN = () => {
  const n = Number(process.env.KURS_CADANGAN_PERSEN);
  return Number.isFinite(n) && n >= 0 ? n : 2;
};
const LANTAI = () => Number(process.env.KURS_USD) || 0;
const CADANGAN_PASAR = 18400; // dipakai hanya kalau belum pernah berhasil mengambil kurs sama sekali
const SEGAR_MS = 24 * 3600_000;
const COBA_LAGI_MS = 15 * 60_000;

const g = globalThis as unknown as { __axelonKurs?: { k: Kurs | null; dimuat: boolean; jalan: boolean; coba: number } };
const st = (g.__axelonKurs ??= { k: null, dimuat: false, jalan: false, coba: 0 });

const masuk = (n: unknown) => (typeof n === "number" && n > 5000 && n < 100000 ? n : null);

async function ambilPasar(): Promise<Kurs | null> {
  try {
    const r = await fetch("https://open.er-api.com/v6/latest/USD", { signal: AbortSignal.timeout(10_000) });
    const j = (await r.json().catch(() => null)) as { result?: string; rates?: { IDR?: number } } | null;
    const n = masuk(j?.rates?.IDR);
    if (r.ok && j?.result === "success" && n) return { pasar: n, sumber: "open.er-api.com", waktu: Date.now() };
  } catch {}
  try {
    const r = await fetch("https://api.frankfurter.dev/v1/latest?base=USD&symbols=IDR", { signal: AbortSignal.timeout(10_000) });
    const j = (await r.json().catch(() => null)) as { rates?: { IDR?: number } } | null;
    const n = masuk(j?.rates?.IDR);
    if (r.ok && n) return { pasar: n, sumber: "frankfurter.dev", waktu: Date.now() };
  } catch {}
  return null;
}

async function segarkan(paksa = false) {
  if (st.jalan) return;
  st.jalan = true;
  try {
    if (!st.dimuat) {
      const r = await pool.query<{ nilai: Kurs }>(`select nilai from setelan_app where kunci = 'kurs:usd'`).catch(() => null);
      const v = r?.rows[0]?.nilai;
      if (v && masuk(v.pasar)) st.k = v;
      st.dimuat = true;
    }
    if (!paksa && st.k && Date.now() - st.k.waktu < SEGAR_MS) return;
    if (!paksa && Date.now() - st.coba < COBA_LAGI_MS) return;
    st.coba = Date.now();
    const baru = await ambilPasar();
    if (!baru) {
      console.error("kurs: gagal mengambil kurs USD hari ini, memakai kurs terakhir", st.k?.pasar ?? CADANGAN_PASAR);
      return;
    }
    if (st.k && Math.abs(baru.pasar - st.k.pasar) / st.k.pasar > 0.03) console.warn(`kurs USD berubah >3%: ${st.k.pasar} -> ${baru.pasar}`);
    st.k = baru;
    await pool.query(
      `insert into setelan_app (kunci, nilai, oleh) values ('kurs:usd', $1::jsonb, 'otomatis')
       on conflict (kunci) do update set nilai = excluded.nilai, oleh = excluded.oleh, updated_at = now()`,
      [JSON.stringify(baru)],
    );
  } catch (e) {
    console.error("kurs:", (e as Error).message);
  } finally {
    st.jalan = false;
  }
}

function dipakaiDari(pasar: number) {
  return Math.ceil(Math.max(pasar * (1 + CADANGAN() / 100), LANTAI()));
}

/** Sinkron: kurs USD→Rp yang dipakai untuk modal (pasar + cadangan, min KURS_USD). Menyegarkan di latar bila sudah >24 jam. */
export function kursUsd() {
  void segarkan();
  return dipakaiDari(st.k?.pasar ?? CADANGAN_PASAR);
}

/** Untuk halaman admin (menunggu DB/sumber kalau perlu). */
export async function infoKurs(paksa = false) {
  await segarkan(paksa);
  const pasar = st.k?.pasar ?? CADANGAN_PASAR;
  return { pasar, dipakai: dipakaiDari(pasar), cadanganPersen: CADANGAN(), lantai: LANTAI(), sumber: st.k?.sumber ?? "cadangan (belum pernah berhasil mengambil)", waktu: st.k?.waktu ?? null };
}

if (process.env.DATABASE_URL && process.env.NEXT_PHASE !== "phase-production-build") void segarkan();
