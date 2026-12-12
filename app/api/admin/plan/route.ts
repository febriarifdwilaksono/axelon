import { pool } from "@/lib/db";
import { getUser } from "@/lib/session";
import { PLANS } from "@/lib/plans";

export async function POST(req: Request) {
  const admin = await getUser();
  if (!admin || admin.role !== "admin") return Response.json({ error: "Bukan admin" }, { status: 403 });
  const body = (await req.json().catch(() => null)) as { userId?: string; plan?: string; days?: number } | null;
  if (!body?.userId || !body.plan || !(body.plan in PLANS))
    return Response.json({ error: "Data tidak lengkap" }, { status: 400 });
  const days = Math.max(1, Math.min(366, Number(body.days) || 30));
  const until = body.plan === "gratis" ? null : new Date(Date.now() + days * 86400_000);
  const r = await pool.query(`update "user" set plan = $1, "planUntil" = $2, "updatedAt" = now() where id = $3`, [
    body.plan,
    until,
    body.userId,
  ]);
  if (!r.rowCount) return Response.json({ error: "User tidak ditemukan" }, { status: 404 });
  // Langganan per platform: Gratis = cabut semua; paket lain = set masa aktif paket itu saja.
  if (body.plan === "gratis") await pool.query(`delete from user_plan where user_id=$1`, [body.userId]);
  else await pool.query(
    `insert into user_plan (user_id, plan, until) values ($1,$2,$3) on conflict (user_id, plan) do update set until=excluded.until, updated_at=now()`,
    [body.userId, body.plan, until],
  );
  await pool.query(`insert into plan_log (user_id, plan, plan_until, changed_by) values ($1, $2, $3, $4)`, [
    body.userId,
    body.plan,
    until,
    admin.email,
  ]);
  return Response.json({ ok: true, until });
}
