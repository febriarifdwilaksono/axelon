import { bolehTim, teamPrice } from "@/lib/plans";
import { PlatformCover } from "@/components/platform-cover";
import Link from "next/link";
import { requireUser, userPlan } from "@/lib/session";
import { usedToday } from "@/lib/quota";
import { saldo } from "@/lib/koin";
import { getProfil } from "@/lib/profil";
import { listProjects } from "@/lib/projects";
import { TEAMS_AKTIF, getTeam } from "@/lib/teams";

export const metadata = { title: "Beranda" };
export const dynamic = "force-dynamic";

function Stat({ label, value, sub, href }: { label: string; value: string; sub: string; href?: string }) {
  const body = (
    <>
      <div className="text-xs text-mute">{label}</div>
      <div className="mt-1 text-xl font-bold">{value}</div>
      <div className="mt-0.5 text-xs text-mute">{sub}</div>
    </>
  );
  return href ? <Link href={href} className="card p-4 transition hover:border-brand">{body}</Link> : <div className="card p-4">{body}</div>;
}

export default async function Beranda() {
  const user = await requireUser();
  const plan = await userPlan(user);
  const [used, koin, profil, projects] = await Promise.all([usedToday(user.id), saldo(user.id), getProfil(user.id), listProjects(user.id, 5)]);
  const aktif = projects.filter((p) => p.status !== "selesai");
  const steps = [
    { done: Object.keys(profil).length >= 3, title: "Isi profil bisnis", desc: "Sekali isi, dipakai semua karyawan AI.", href: "/app/profil", cta: "Isi profil" },
    { done: false, title: "Sambungkan ke Claude / ChatGPT", desc: "Pasang Axelon sebagai konektor di Claude atau ChatGPT kamu.", href: "/app/sambung", cta: "Lihat cara" },
    { done: projects.length > 0, title: "Mulai proyek pertama", desc: "Pilih tim, tulis brief, agen kerja per tahap.", href: "/app/proyek/baru", cta: "Mulai proyek" },
  ];
  const sisa = steps.filter((s) => !s.done).length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
      <h1 className="text-2xl font-bold">Halo, {user.name.split(" ")[0]} 👋</h1>
      <p className="mt-1 text-sm text-mute">Mau dikerjain apa hari ini?</p>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Paket" value={plan.name} sub={plan.id !== "gratis" && user.planUntil ? `s/d ${user.planUntil.toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" })}` : "Upgrade kapan saja"} href="/harga" />
        <Stat label="Koin" value={`🪙 ${koin.toLocaleString("id-ID")}`} sub="Isi mulai Rp5.000" href="/app/koin" />
        <Stat label="Gambar AI hari ini" value={`${Math.max(plan.imagePerDay - used.image, 0)} sisa`} sub={`dari ${plan.imagePerDay} per hari`} href="/app/gambar-ai" />
        <Stat label="Proyek aktif" value={String(aktif.length)} sub={`${projects.length} proyek terakhir`} href="/app/proyek" />
      </div>

      {sisa > 0 && (
        <section className="card mt-6 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Mulai di sini</h2>
            <span className="text-xs text-mute">{steps.length - sisa}/{steps.length} selesai</span>
          </div>
          <ol className="mt-4 space-y-2">
            {steps.map((s, i) => (
              <li key={s.title} className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-3">
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${s.done ? "bg-lime/20 text-lime" : "bg-white/10"}`}>{s.done ? "✓" : i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className={`text-sm font-semibold ${s.done ? "text-mute line-through" : ""}`}>{s.title}</div>
                  <div className="text-xs text-mute">{s.desc}</div>
                </div>
                {!s.done && <Link href={s.href} className="btn-primary shrink-0 px-3 py-1.5 text-xs">{s.cta}</Link>}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Proyek terakhir</h2>
          <Link href="/app/proyek" className="text-sm text-mute hover:text-white">Lihat semua →</Link>
        </div>
        {projects.length === 0 ? (
          <div className="card mt-3 p-6 text-center text-sm text-mute">Belum ada proyek. Pilih tim di bawah untuk mulai.</div>
        ) : (
          <div className="mt-3 divide-y divide-line/60 overflow-hidden rounded-2xl border border-line/60">
            {projects.map((p) => {
              const t = getTeam(p.team);
              const total = t?.steps.length ?? 1;
              const pct = p.status === "selesai" ? 100 : Math.round((p.step / total) * 100);
              return (
                <Link key={p.id} href={`/app/proyek/${p.id}`} className="flex items-center gap-3 p-4 transition hover:bg-white/[0.03]">
                  {t ? <img src={`/platform/${t.slug}.jpg`} alt="" className="h-10 w-16 rounded-lg object-cover" /> : null}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{p.title}</div>
                    <div className="text-xs text-mute">{t?.name} · {p.status === "selesai" ? "Selesai" : `Tahap ${p.step + 1}/${total}: ${t?.steps[p.step]?.title}`}</div>
                  </div>
                  <div className="hidden w-24 sm:block"><div className="h-1.5 rounded-full bg-white/10"><div className="h-1.5 rounded-full bg-gradient-to-r from-brand to-brand-2" style={{ width: `${pct}%` }} /></div></div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-bold">Mulai cepat dengan Platform AI</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TEAMS_AKTIF.map((t) => {
            const locked = !bolehTim(plan, t.slug, t.free);
            return (
              <Link key={t.slug} href={locked ? "/harga" : `/app/proyek/baru?tim=${t.slug}`} className={`card p-4 transition hover:border-brand`}>
                <PlatformCover team={t} className="mb-3" />
                <div className="flex items-center gap-2">
                  <span className="text-xl">{t.emoji}</span>
                  <span className="text-sm font-semibold">{t.name}</span>
                  {t.free ? <span className="ml-auto rounded-full bg-lime/15 px-2 py-0.5 text-[10px] text-lime">Gratis</span> : locked && <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-mute">🔒 {teamPrice(t.slug, t.free).teks}</span>}
                </div>
                <p className="mt-2 line-clamp-2 text-xs text-mute">{t.tagline}</p>
                <p className="mt-2 text-[11px] text-mute">{t.steps.length} tahap · mulai dari riset</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
