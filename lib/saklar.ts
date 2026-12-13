// KHUSUS SERVER. Saklar on/off fitur yang diatur admin di /admin (tabel setelan_app).
// Dibaca sinkron dari cache supaya bisa dipakai di fungsi sinkron (mis. daftar mesin aktif);
// cache disegarkan di latar tiap 15 detik dan langsung diperbarui saat admin menekan saklar.
import { pool } from "./db";

export const SAKLAR = {
  "gpu:klip": { nama: "Klip video Wan 2.2", ket: "Mesin klip di GPU serverless sendiri" },
  "gpu:suara": { nama: "Suara VoxCPM 2", ket: "4 suara (Fajar, Yoga, Dewi, Rani) di GPU serverless sendiri" },
} as const;
export type KunciSaklar = keyof typeof SAKLAR;

const g = globalThis as unknown as { __axelonSaklar?: { nilai: Map<string, boolean>; waktu: number; jalan: boolean } };
const cache = (g.__axelonSaklar ??= { nilai: new Map(), waktu: 0, jalan: false });

async function segarkan() {
  if (cache.jalan) return;
  cache.jalan = true;
  try {
    const r = await pool.query<{ kunci: string; nilai: unknown }>(`select kunci, nilai from setelan_app where kunci like 'saklar:%'`);
    cache.nilai = new Map(r.rows.map((x) => [x.kunci.slice(7), x.nilai !== false]));
    cache.waktu = Date.now();
  } catch (e) {
    console.error("saklar:", (e as Error).message);
  } finally {
    cache.jalan = false;
  }
}

/** Sinkron. Default NYALA sampai admin mematikan. */
export function saklarNyala(k: KunciSaklar) {
  if (Date.now() - cache.waktu > 15_000) void segarkan();
  return cache.nilai.get(k) ?? true;
}

/** Versi pasti (menunggu DB), untuk halaman admin. */
export async function semuaSaklar() {
  await segarkan();
  return (Object.keys(SAKLAR) as KunciSaklar[]).map((k) => ({ kunci: k, ...SAKLAR[k], nyala: cache.nilai.get(k) ?? true }));
}

export async function aturSaklar(k: KunciSaklar, nyala: boolean, oleh: string) {
  await pool.query(
    `insert into setelan_app (kunci, nilai, oleh) values ($1, $2::jsonb, $3)
     on conflict (kunci) do update set nilai = excluded.nilai, oleh = excluded.oleh, updated_at = now()`,
    [`saklar:${k}`, JSON.stringify(nyala), oleh],
  );
  cache.nilai.set(k, nyala);
}

// Muat sekali saat server menyala supaya saklar yang dimatikan langsung berlaku sejak permintaan pertama.
if (process.env.DATABASE_URL && process.env.NEXT_PHASE !== "phase-production-build") void segarkan();
