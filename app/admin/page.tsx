import { redirect } from "next/navigation";
import { pool } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { todayWIB } from "@/lib/quota";
import { AdminPlan } from "@/components/admin-plan";
import { AKTIF_PLANS, PLANS } from "@/lib/plans";

const PLATFORM = AKTIF_PLANS.map((id) => PLANS[id]).filter((p) => p.price > 0);
import { AdminKoin } from "@/components/admin-koin";

export const metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

export default async function Admin({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const me = await requireUser();
  if (me.role !== "admin") redirect("/app");
  const { q = "" } = await searchParams;
  const users = await pool.query<{ id: string; name: string; email: string; langganan: { plan: string; until: string }[]; createdAt: Date; chat: number; image: number; koin: number }>(
    `select u.id, u.name, u.email, u."createdAt", u.koin,
       coalesce((select json_agg(json_build_object('plan', x.plan, 'until', x.until) order by x.plan) from (
         select plan, max(until) until from (
           select plan, until from user_plan where user_id=u.id and until > now()
           union all select u.plan, u."planUntil" where coalesce(u.plan,'gratis') <> 'gratis' and u."planUntil" > now()
         ) y group by plan) x), '[]'::json) langganan,
       coalesce((select count from usage_daily where user_id=u.id and day=$2 and kind='chat'),0) chat,
       coalesce((select count from usage_daily where user_id=u.id and day=$2 and kind='image'),0) image
     from "user" u where ($1 = '' or u.email ilike '%'||$1||'%' or u.name ilike '%'||$1||'%')
     order by u."createdAt" desc limit 100`,
    [q, todayWIB()],
  );
  const stats = await pool.query<{ total: number; paid: number }>(
    `select count(*)::int total,
       count(*) filter (where exists (select 1 from user_plan p where p.user_id=u.id and p.until > now())
                           or (coalesce(u.plan,'gratis') <> 'gratis' and u."planUntil" > now()))::int paid
     from "user" u`,
  );
  const s = stats.rows[0];
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold">Admin</h1>
      <p className="text-sm text-mute">{s.total} pengguna · {s.paid} berbayar aktif</p>
      <form className="mt-6 flex gap-2">
        <input name="q" defaultValue={q} placeholder="Cari email atau nama" className="input max-w-sm" />
        <button className="btn-ghost">Cari</button>
      </form>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-mute">
            <tr><th className="p-2">Pengguna</th><th className="p-2">Daftar</th><th className="p-2">Hari ini</th><th className="p-2">Paket</th><th className="p-2">Koin</th></tr>
          </thead>
          <tbody>
            {users.rows.map((u) => (
              <tr key={u.id} className="border-t border-line">
                <td className="p-2"><div className="font-medium">{u.name}</div><div className="text-mute">{u.email}</div></td>
                <td className="p-2 text-mute">{new Date(u.createdAt).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" })}</td>
                <td className="p-2 text-mute">{u.chat} chat · {u.image} gambar</td>
                <td className="p-2"><AdminPlan userId={u.id} langganan={u.langganan} pilihan={PLATFORM.map((p) => ({ id: p.id, name: p.name }))} /></td>
                <td className="p-2"><AdminKoin userId={u.id} koin={u.koin} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
