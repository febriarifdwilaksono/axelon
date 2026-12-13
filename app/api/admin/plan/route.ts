import { pool } from "@/lib/db";
import { getUser } from "@/lib/session";
import { AKTIF_PLANS, PLANS, type PlanId } from "@/lib/plans";

// Admin mengatur langganan per platform. Satu akun boleh punya banyak platform sekaligus (tabel user_plan).
// body: { userId, plan, days }            -> aktifkan/perpanjang satu platform
//       { userId, plan, cabut: true }     -> cabut satu platform
//       { userId, semua: true, days }     -> aktifkan semua platform berbayar
//       { userId, plan: "gratis" }        -> cabut semua
//       { userId, plan, sampai: "YYYY-MM-DD" } -> atur tanggal habis persis
async function beri(userId: string, plan: string, until: Date) {
  await pool.query(
    `insert into user_plan (user_id, plan, until) values ($1,$2,$3) on conflict (user_id, plan) do update set until=excluded.until, updated_at=now()`,
    [userId, plan, until],
  );
  // Kolom lama user.plan hanya diisi kalau masih Gratis/habis/sama, supaya tidak menimpa paket lain.
  await pool.query(
    `update "user" set plan=$2, "planUntil"=$3, "updatedAt"=now()
       where id=$1 and (plan is null or plan='gratis' or plan=$2 or "planUntil" is null or "planUntil" < now() or plan not in (${AKTIF_PLANS.map((p) => `'${p}'`).join(",")}))`,
    [userId, plan, until],
  );
}

export async function POST(req: Request) {
  const admin = await getUser();
  if (!admin || admin.role !== "admin") return Response.json({ error: "Bukan admin" }, { status: 403 });
  const body = (await req.json().catch(() => null)) as { userId?: string; plan?: string; days?: number; sampai?: string; cabut?: boolean; semua?: boolean } | null;
  if (!body?.userId) return Response.json({ error: "Data tidak lengkap" }, { status: 400 });
  const ada = await pool.query(`select 1 from "user" where id=$1`, [body.userId]);
  if (!ada.rowCount) return Response.json({ error: "User tidak ditemukan" }, { status: 404 });
  const days = Math.max(1, Math.min(732, Number(body.days) || 30));
  // 'sampai' (YYYY-MM-DD) = atur tanggal habis persis (jam 23.59 WIB), untuk memperbaiki data; selain itu hari dari sekarang.
  let until = new Date(Date.now() + days * 86400_000);
  if (body.sampai) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(body.sampai)) return Response.json({ error: "Tanggal tidak valid" }, { status: 400 });
    until = new Date(`${body.sampai}T23:59:59+07:00`);
    if (until.getTime() <= Date.now()) return Response.json({ error: "Tanggal harus setelah hari ini. Pakai Cabut untuk menghentikan." }, { status: 400 });
  }
  const berbayar = AKTIF_PLANS.filter((p) => p !== "gratis");
  let log: { plan: string; until: Date | null }[] = [];

  if (body.semua) {
    for (const p of berbayar) await beri(body.userId, p, until);
    log = berbayar.map((p) => ({ plan: p, until }));
  } else if (body.plan === "gratis") {
    await pool.query(`delete from user_plan where user_id=$1`, [body.userId]);
    await pool.query(`update "user" set plan='gratis', "planUntil"=null, "updatedAt"=now() where id=$1`, [body.userId]);
    log = [{ plan: "gratis", until: null }];
  } else if (body.plan && body.plan in PLANS && body.plan !== "gratis") {
    if (body.cabut) {
      await pool.query(`delete from user_plan where user_id=$1 and plan=$2`, [body.userId, body.plan]);
      await pool.query(`update "user" set plan='gratis', "planUntil"=null, "updatedAt"=now() where id=$1 and plan=$2`, [body.userId, body.plan]);
      log = [{ plan: `cabut:${body.plan}`, until: null }];
    } else {
      await beri(body.userId, body.plan as PlanId, until);
      log = [{ plan: body.plan, until }];
    }
  } else return Response.json({ error: "Paket tidak dikenal" }, { status: 400 });

  for (const l of log)
    await pool.query(`insert into plan_log (user_id, plan, plan_until, changed_by) values ($1, $2, $3, $4)`, [body.userId, l.plan, l.until, admin.email]);
  const r = await pool.query<{ plan: string; until: Date }>(`select plan, until from user_plan where user_id=$1 and until > now() order by plan`, [body.userId]);
  return Response.json({ ok: true, aktif: Object.fromEntries(r.rows.map((x) => [x.plan, x.until])) });
}

// Riwayat perubahan paket satu pengguna (admin & pembayaran), untuk menelusuri kesalahan.
export async function GET(req: Request) {
  const admin = await getUser();
  if (!admin || admin.role !== "admin") return Response.json({ error: "Bukan admin" }, { status: 403 });
  const userId = new URL(req.url).searchParams.get("userId") ?? "";
  const log = await pool.query<{ plan: string; plan_until: Date | null; changed_by: string; created_at: Date }>(
    `select plan, plan_until, changed_by, created_at from plan_log where user_id=$1 order by created_at desc limit 20`, [userId],
  );
  const bayar = await pool.query(
    `select order_id, kind, item, amount, status, created_at, paid_at from payment where user_id=$1 order by created_at desc limit 10`, [userId],
  ).catch(() => ({ rows: [] }));
  return Response.json({ log: log.rows, bayar: bayar.rows });
}
