import { AKTIF_PLANS, PLANS } from "@/lib/plans";
import { redirect } from "next/navigation";
import { pool } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { todayWIB } from "@/lib/quota";
import { AdminPlan } from "@/components/admin-plan";
import { AdminKoin } from "@/components/admin-koin";
import { AdminSaklar } from "@/components/admin-saklar";
import { semuaSaklar } from "@/lib/saklar";
import { infoKurs } from "@/lib/kurs";
import { vastSiap } from "@/lib/vast";

export const metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

export default async function Admin({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const me = await requireUser();
  if (me.role !== "admin") redirect("/app");
  const { q = "" } = await searchParams;
  const users = await pool.query<{ id: string; name: string; email: string; plan: string; planUntil: Date | null; createdAt: Date; chat: number; image: number; koin: number; aktif: Record<string, string> | null }>(
    `select u.id, u.name, u.email, coalesce(u.plan,'gratis') plan, u."planUntil", u."createdAt", u.koin,
       (select json_object_agg(plan, until) from (select plan, max(until) until from (select plan, until from user_plan where user_id=u.id union all select u.plan, u."planUntil" where u.plan <> 'gratis') y where until > now() group by plan) x) aktif,
       coalesce((select count from usage_daily where user_id=u.id and day=$2 and kind='chat'),0) chat,
       coalesce((select count from usage_daily where user_id=u.id and day=$2 and kind='image'),0) image
     from "user" u where ($1 = '' or u.email ilike '%'||$1||'%' or u.name ilike '%'||$1||'%')
     order by u."createdAt" desc limit 100`,
    [q, todayWIB()],
  );
  const stats = await pool.query<{ total: number; paid: number }>(
    `select count(*)::int total, (select count(distinct user_id)::int from user_plan where until > now()) paid from "user"`,
  );
  const s = stats.rows[0];
  const saklar = await semuaSaklar();
  const kurs = await infoKurs();
  const siap: Record<string, boolean> = { "gpu:klip": vastSiap.klip(), "gpu:suara": vastSiap.suara() };
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold">Admin</h1>
      <p className="text-sm text-mute">{s.total} pengguna · {s.paid} berbayar aktif</p>
      <section className="mt-6">
        <h2 className="font-semibold">Mesin GPU sendiri</h2>
        <p className="text-sm text-mute">Matikan kalau tidak mau dipakai pelanggan. Saat mati, pilihan ini hilang dari daftar dan tidak ada biaya GPU.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {saklar.map((x) => <AdminSaklar key={x.kunci} kunci={x.kunci} nama={x.nama} ket={x.ket} nyala={x.nyala} siap={siap[x.kunci]} />)}
        </div>
      </section>
      <section className="mt-6">
        <h2 className="font-semibold">Kurs dolar (otomatis harian)</h2>
        <p className="text-sm text-mute">
          Pasar: Rp{kurs.pasar.toLocaleString("id-ID", { maximumFractionDigits: 0 })} per US$1 · Dipakai untuk modal: <b>Rp{kurs.dipakai.toLocaleString("id-ID")}</b> (pasar + cadangan {kurs.cadanganPersen}%{kurs.lantai ? `, minimal Rp${kurs.lantai.toLocaleString("id-ID")}` : ""})
          <br />
          Sumber: {kurs.sumber}{kurs.waktu ? ` · diambil ${new Date(kurs.waktu).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB` : ""}. Harga koin naik otomatis kalau modal x2 (x2,5 untuk GPU sendiri) melewati harga dasar.
        </p>
      </section>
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
                <td className="p-2"><AdminPlan userId={u.id} aktif={u.aktif ?? {}} platforms={AKTIF_PLANS.filter((x) => x !== "gratis").map((x) => ({ id: x, name: PLANS[x].name }))} /></td>
                <td className="p-2"><AdminKoin userId={u.id} koin={u.koin} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
