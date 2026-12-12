// Batas perangkat per akun (anti berbagi akun).
// Satu akun hanya boleh login di MAX_PERANGKAT perangkat/browser sekaligus. Login baru menendang login paling lama.
// Konektor Claude/ChatGPT ikut perangkat tempat dia diizinkan (klaim `sid` di token), jadi kalau perangkat itu
// ditendang, konektornya ikut mati dan harus login ulang.
import { pool } from "./db";

export const MAX_PERANGKAT = Math.max(1, Math.min(10, Number(process.env.MAX_PERANGKAT) || 2));
const SESI_HARI = 30;

// Id sesi yang masih boleh dipakai: N login terbaru yang belum kedaluwarsa.
async function sesiAktif(userId: string) {
  const r = await pool.query<{ id: string }>(
    `select id from session where "userId"=$1 and "expiresAt" > now() order by "createdAt" desc, id desc limit $2`,
    [userId, MAX_PERANGKAT],
  );
  return r.rows.map((x) => x.id);
}

// Hapus login lama di luar batas, beserta token konektor yang dibuat dari login itu.
export async function batasiSesi(userId: string) {
  const keep = await sesiAktif(userId);
  const del = await pool.query<{ id: string }>(
    `delete from session where "userId"=$1 and not (id = any($2::text[])) returning id`,
    [userId, keep],
  );
  if (del.rowCount) await cabutTokenSesi(userId, del.rows.map((x) => x.id));
}

async function cabutTokenSesi(userId: string, sessionIds: string[]) {
  // Refresh token yang sesinya sudah hilang (sessionId null atau menunjuk sesi terhapus) dicabut,
  // supaya konektor tidak bisa memperpanjang diri tanpa login ulang.
  for (const t of ["oauthAccessToken", "oauthRefreshToken"]) {
    await pool
      .query(`delete from "${t}" where "userId"=$1 and ("sessionId" is null or "sessionId" = any($2::text[]) or not exists (select 1 from session s where s.id = "${t}"."sessionId"))`, [userId, sessionIds])
      .catch((e) => console.error("cabut token", t, (e as Error).message));
  }
}

// Dipanggil di tiap permintaan web: apakah sesi ini masih termasuk N login terbaru?
export async function sesiMasihBoleh(userId: string, sessionId: string) {
  const keep = await sesiAktif(userId);
  if (keep.includes(sessionId)) return true;
  await batasiSesi(userId);
  return false;
}

// Dipanggil di tiap permintaan konektor MCP. Token wajib membawa sid dari login yang masih aktif.
export async function konektorBoleh(userId: string, sid: unknown) {
  if (typeof sid !== "string" || !sid) return false;
  const keep = await sesiAktif(userId);
  if (!keep.includes(sid)) {
    await batasiSesi(userId);
    return false;
  }
  // Konektor yang dipakai menjaga loginnya tetap hidup (tanpa ini konektor mati setelah 30 hari tidak buka web).
  await pool.query(
    `update session set "expiresAt" = now() + make_interval(days => $2::int), "updatedAt" = now()
     where id=$1 and "expiresAt" < now() + make_interval(days => $2::int) - interval '1 day'`,
    [sid, SESI_HARI],
  );
  return true;
}

export type Perangkat = { id: string; userAgent: string | null; ipAddress: string | null; createdAt: Date; updatedAt: Date; konektor: string[] };

export async function daftarPerangkat(userId: string): Promise<Perangkat[]> {
  const keep = await sesiAktif(userId);
  if (!keep.length) return [];
  const s = await pool.query<{ id: string; userAgent: string | null; ipAddress: string | null; createdAt: Date; updatedAt: Date }>(
    `select id, "userAgent", "ipAddress", "createdAt", "updatedAt" from session where id = any($1::text[]) order by "createdAt" desc`,
    [keep],
  );
  const k = await pool
    .query<{ sessionId: string; name: string | null; clientId: string }>(
      `select distinct r."sessionId", c.name, r."clientId" from "oauthRefreshToken" r left join "oauthClient" c on c."clientId" = r."clientId"
       where r."userId"=$1 and r."sessionId" = any($2::text[])`,
      [userId, keep],
    )
    .catch(() => ({ rows: [] as { sessionId: string; name: string | null; clientId: string }[] }));
  return s.rows.map((x) => ({
    ...x,
    konektor: Array.from(new Set(k.rows.filter((r) => r.sessionId === x.id).map((r) => namaKlien(r.name, r.clientId)))),
  }));
}

function namaKlien(name: string | null, clientId: string) {
  const n = `${name ?? ""} ${clientId}`.toLowerCase();
  if (n.includes("chatgpt") || n.includes("openai")) return "ChatGPT";
  if (n.includes("claude") || n.includes("anthropic")) return "Claude";
  return name || "Konektor";
}

// Keluarkan satu perangkat (milik user sendiri).
export async function keluarkan(userId: string, sessionId: string) {
  const r = await pool.query(`delete from session where id=$1 and "userId"=$2`, [sessionId, userId]);
  if (r.rowCount) await cabutTokenSesi(userId, [sessionId]);
  return !!r.rowCount;
}

// Keluarkan semua perangkat kecuali yang sedang dipakai (kalau ada).
export async function keluarkanSemua(userId: string, kecuali?: string) {
  const r = await pool.query<{ id: string }>(`delete from session where "userId"=$1 and id <> $2 returning id`, [userId, kecuali ?? ""]);
  await cabutTokenSesi(userId, r.rows.map((x) => x.id));
}
