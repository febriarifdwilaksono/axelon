import { bolehTim, teamPrice } from "@/lib/plans";
import { PlatformCover } from "@/components/platform-cover";
import Link from "next/link";
import { requireUser, userPlan } from "@/lib/session";
import { usedToday } from "@/lib/quota";
import { saldo } from "@/lib/koin";
import { getProfil } from "@/lib/profil";
import { listProjects } from "@/lib/projects";
import { TEAMS_AKTIF, getTeam } from "@/lib/teams";
import { STUDIOS, STUDIO_UTAMA } from "@/lib/workspace";

export const metadata = { title: "Beranda" };

// Sorotan Beranda (konten & gambar milik Axelon).
const SOROTAN = [
  { judul: "Konten TikTok sebulan, video siap upload", sub: "Satya + 7 agen: riset, naskah, suara, video 9:16", label: "Platform", img: "/platform/tiktok-800.webp", href: "/app/proyek/baru?tim=tiktok" },
  { judul: "Ebook siap jual dalam satu alur", sub: "Riset, outline, naskah, cover, PDF & EPUB", label: "Platform", img: "/platform/ebook-800.webp", href: "/app/proyek/baru?tim=ebook" },
  { judul: "Pasang Axelon di Claude & ChatGPT", sub: "Satu konektor untuk semua platform", label: "Panduan", img: "/platform/brand-800.webp", href: "/app/sambung" },
  { judul: "Isi koin mulai Rp5.000", sub: "Untuk gambar, suara, dan klip video AI", label: "Koin", img: "/platform/pembukuan-800.webp", href: "/app/koin" },
];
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
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
      <h1 className="text-2xl font-bold">Halo, {user.name.split(" ")[0]} 👋</h1>
      <p className="mt-1 text-sm text-mute">Mau dikerjain apa hari ini?</p>

      {/* Sorotan: geser ke samping */}
      <div className="-mx-4 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:px-0 [scrollbar-width:thin]">
        {SOROTAN.map((b) => (
          <Link key={b.judul} href={b.href} className="group relative w-[78%] shrink-0 snap-start overflow-hidden rounded-2xl border border-line sm:w-[46%] lg:w-[31.5%]">
            <img src={b.img} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover transition duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <span className="rounded-full bg-lime/90 px-2 py-0.5 text-[10px] font-bold uppercase text-ink">{b.label}</span>
              <div className="mt-1.5 font-bold leading-snug">{b.judul}</div>
              <div className="line-clamp-1 text-xs text-mute">{b.sub}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Deretan studio */}
      <section className="mt-6 grid gap-3 lg:grid-cols-4">
        <Link href={STUDIO_UTAMA.href} className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand via-[#5b3df5] to-brand-2/80 p-5 lg:row-span-2">
          <div className="blob absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
          <span className="relative rounded-full bg-lime px-2 py-0.5 text-[10px] font-bold uppercase text-ink">Unggulan</span>
          <div className="relative mt-3 text-2xl font-extrabold">🧑‍💼 {STUDIO_UTAMA.nama}</div>
          <p className="relative mt-2 text-sm text-white/85">{STUDIO_UTAMA.desc}</p>
          <div className="relative mt-4 flex -space-x-2">
            {TEAMS_AKTIF.map((t) => <span key={t.slug} className="grid h-9 w-9 place-items-center rounded-full border-2 border-white/40 bg-ink/40 text-lg" title={t.name}>{t.emoji}</span>)}
          </div>
          <span className="relative mt-5 inline-flex items-center gap-1 rounded-xl bg-white px-4 py-2 text-sm font-bold text-ink transition group-hover:gap-2">Mulai sekarang ↗</span>
        </Link>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-3 lg:grid-cols-4">
          {STUDIOS.map((st) => {
            const isi = (
              <>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-2xl">{st.ikon}</span>
                  {st.segera ? <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-mute">Segera</span> : st.tag && <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${st.tag === "Baru" || st.tag === "Gratis" ? "bg-lime/15 text-lime" : st.tag === "Populer" ? "bg-pink-500/20 text-pink-300" : "bg-white/10 text-mute"}`}>{st.tag}</span>}
                </div>
                <div className="mt-4 text-sm font-bold">{st.nama}</div>
                <div className="mt-0.5 line-clamp-2 text-xs text-mute">{st.desc}</div>
              </>
            );
            return st.segera || !st.href ? (
              <div key={st.slug} className="card p-4 opacity-60" title="Sedang disiapkan">{isi}</div>
            ) : (
              <Link key={st.slug} href={st.href} className="card p-4 transition hover:-translate-y-0.5 hover:border-brand">{isi}</Link>
            );
          })}
        </div>
      </section>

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
                  {t ? <img src={`/platform/kecil/${t.slug}.webp`} alt="" className="h-10 w-16 rounded-lg object-cover" /> : null}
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
