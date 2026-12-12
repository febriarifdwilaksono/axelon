import { pool } from "@/lib/db";
import { getUser } from "@/lib/session";
import { AKTIF_PLANS, PLANS } from "@/lib/plans";

const PLATFORM = AKTIF_PLANS.filter((id) => PLANS[id].price > 0) as string[];

// Admin mengatur langganan per platform: daftar `plans` = platform yang aktif setelah disimpan
// (boleh beberapa sekaligus). Platform yang tidak ada di daftar dicabut; daftar kosong = Gratis.
// Platform yang dicentang diperpanjang sampai paling cepat sekarang + `days` hari (masa aktif yang lebih lama tidak dipotong).
export async function POST(req: Request) {
  const admin = await getUser();
  if (!admin || admin.role !== "admin") return Response.json({ error: "Bukan admin" }, { status: 403 });
  const body = (await req.json().catch(() => null)) as { userId?: string; plans?: unknown; plan?: string; days?: number } | null;
  const raw = Array.isArray(body?.plans) ? body.plans.map(String) : body?.plan && body.plan !== "gratis" ? [body.plan] : [];
  const plans = Array.from(new Set(raw));
  if (!body?.userId || plans.some((p) => !PLATFORM.includes(p)))
    return Response.json({ error: "Data tidak lengkap" }, { status: 400 });
  const days = Math.max(1, Math.min(366, Number(body.days) || 30));
  const until = new Date(Date.now() + days * 86400_000);
  const c = await pool.connect();
  try {
    await c.query("begin");
    // Paket di kolom lama dipindah dulu ke user_plan, supaya semua langganan ada di satu tempat.
    await c.query(
      `insert into user_plan (user_id, plan, until) select id, plan, "planUntil" from "user"
         where id=$1 and coalesce(plan,'gratis') <> 'gratis' and "planUntil" > now()
       on conflict (user_id, plan) do update set until = greatest(user_plan.until, excluded.until), updated_at = now()`,
      [body.userId],
    );
    const ada = await c.query(`update "user" set plan='gratis', "planUntil"=null, "updatedAt"=now() where id=$1`, [body.userId]);
    if (!ada.rowCount) { await c.query("rollback"); return Response.json({ error: "User tidak ditemukan" }, { status: 404 }); }
    await c.query(`delete from user_plan where user_id=$1 and not (plan = any($2::text[]))`, [body.userId, plans]);
    for (const p of plans) {
      await c.query(
        `insert into user_plan (user_id, plan, until) values ($1,$2,$3)
         on conflict (user_id, plan) do update set until = greatest(user_plan.until, excluded.until), updated_at = now()`,
        [body.userId, p, until],
      );
    }
    const log = plans.length ? plans : ["gratis"];
    for (const p of log)
      await c.query(`insert into plan_log (user_id, plan, plan_until, changed_by) values ($1,$2,$3,$4)`, [body.userId, p, p === "gratis" ? null : until, admin.email]);
    const r = await c.query<{ plan: string; until: Date }>(
      `select plan, until from user_plan where user_id=$1 and until > now() order by plan`,
      [body.userId],
    );
    await c.query("commit");
    return Response.json({ ok: true, langganan: r.rows });
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}
