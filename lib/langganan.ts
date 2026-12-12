// Paket aktif seorang pengguna: kolom user.plan (paket utama, lama) + tabel user_plan (paket per platform).
// Satu akun boleh berlangganan beberapa platform sekaligus; haknya digabung (gabungPaket).
import { pool } from "./db";
import { PLANS, gabungPaket, planOf, type Plan, type PlanId } from "./plans";

export async function paketUser(userId: string, plan: string | null | undefined, until: Date | string | null | undefined): Promise<Plan> {
  const list: Plan[] = [planOf(plan, until)];
  try {
    const r = await pool.query<{ plan: string }>(`select plan from user_plan where user_id=$1 and until > now()`, [userId]);
    for (const x of r.rows) {
      const p = PLANS[x.plan as PlanId];
      if (p && !list.some((y) => y.id === p.id)) list.push(p);
    }
  } catch {
    /* tabel belum dimigrasi: pakai paket utama saja */
  }
  return gabungPaket(list);
}

/** Masa aktif tiap paket (untuk ditampilkan). */
export async function daftarLangganan(userId: string) {
  const r = await pool.query<{ plan: string; until: Date }>(
    `select plan, until from user_plan where user_id=$1 and until > now()
     union select plan, "planUntil" from "user" where id=$1 and plan <> 'gratis' and "planUntil" > now()`,
    [userId],
  ).catch(() => ({ rows: [] as { plan: string; until: Date }[] }));
  const m = new Map<string, Date>();
  for (const x of r.rows) if (!m.has(x.plan) || m.get(x.plan)! < x.until) m.set(x.plan, x.until);
  return [...m.entries()].map(([plan, until]) => ({ plan, until }));
}
