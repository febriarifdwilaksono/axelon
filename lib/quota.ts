import { pool } from "./db";

export type Kind = "chat" | "image";

// Tanggal hari ini menurut WIB, supaya kuota reset jam 00.00 WIB.
export function todayWIB() {
  return new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
}

export async function usedToday(userId: string) {
  const r = await pool.query<{ kind: Kind; count: number }>(
    `select kind, count from usage_daily where user_id = $1 and day = $2`,
    [userId, todayWIB()],
  );
  const out: Record<Kind, number> = { chat: 0, image: 0 };
  for (const row of r.rows) out[row.kind] = Number(row.count);
  return out;
}

// Ambil 1 kuota secara atomik. Mengembalikan false kalau sudah habis.
export async function takeQuota(userId: string, kind: Kind, limit: number) {
  if (limit <= 0) return false;
  const r = await pool.query(
    `insert into usage_daily (user_id, day, kind, count) values ($1, $2, $3, 1)
     on conflict (user_id, day, kind) do update set count = usage_daily.count + 1
     where usage_daily.count < $4
     returning count`,
    [userId, todayWIB(), kind, limit],
  );
  return (r.rowCount ?? 0) > 0;
}

export async function refundQuota(userId: string, kind: Kind) {
  await pool.query(
    `update usage_daily set count = greatest(count - 1, 0) where user_id = $1 and day = $2 and kind = $3`,
    [userId, todayWIB(), kind],
  );
}

// Kuota bersama semua akun (mis. total gambar gratis per hari), supaya bikin banyak akun gratis tidak menguras biaya.
export async function takeGlobal(kind: string, limit: number) {
  if (limit <= 0) return false;
  const r = await pool.query(
    `insert into usage_global (day, kind, count) values ($1, $2, 1)
     on conflict (day, kind) do update set count = usage_global.count + 1
     where usage_global.count < $3
     returning count`,
    [todayWIB(), kind, limit],
  );
  return (r.rowCount ?? 0) > 0;
}

export async function refundGlobal(kind: string) {
  await pool.query(`update usage_global set count = greatest(count - 1, 0) where day = $1 and kind = $2`, [todayWIB(), kind]);
}

// Penghitung harian tanpa batas (mis. jumlah gambar cadangan yang dilayani penyedia tertentu), untuk laporan admin.
export async function catatGlobal(kind: string, n = 1) {
  await pool.query(
    `insert into usage_global (day, kind, count) values ($1, $2, $3)
     on conflict (day, kind) do update set count = usage_global.count + $3`,
    [todayWIB(), kind, n],
  );
}
