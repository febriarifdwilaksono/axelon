import { pool } from "./db";
import { paketUser } from "./langganan";

export async function getUserById(id: string) {
  const r = await pool.query<{ id: string; name: string; email: string; plan: string | null; planUntil: Date | null }>(
    `select id, name, email, plan, "planUntil" from "user" where id = $1`,
    [id],
  );
  const u = r.rows[0];
  if (!u) return null;
  return { ...u, planInfo: await paketUser(u.id, u.plan, u.planUntil) };
}
