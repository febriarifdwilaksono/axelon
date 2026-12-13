import Link from "next/link";
import { requireUser } from "@/lib/session";
import { listProjects } from "@/lib/projects";
import type { Project } from "@/lib/projects";
import { getTeam } from "@/lib/teams";
import { TeamFlow } from "@/components/team-flow";

export const metadata = { title: "Proyek" };
export const dynamic = "force-dynamic";

export default async function Proyek() {
  const user = await requireUser();
  const semua = await listProjects(user.id, 300);
  // Hanya proyek utama di daftar; pekerjaan tampil di dalam kartu proyeknya.
  const ids = new Set(semua.map((p) => String(p.id)));
  const ps = semua.filter((p) => !p.induk_id || !ids.has(String(p.induk_id))).slice(0, 60);
  const anak = new Map<string, Project[]>();
  for (const p of semua) if (p.induk_id && ids.has(String(p.induk_id))) anak.set(String(p.induk_id), [...(anak.get(String(p.induk_id)) ?? []), p]);
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold">Proyek kamu</h1><p className="text-xs text-mute">Satu proyek bisa berisi banyak pekerjaan (ebook, konten, dll).</p></div>
        <div className="flex gap-2"><Link href="/app/profil" className="btn-ghost">Profil bisnis</Link><Link href="/app/proyek/baru" className="btn-primary">+ Proyek baru</Link></div>
      </div>
      {ps.length === 0 ? (
        <div className="card mt-6 p-8 text-center">
          <div className="text-3xl">🧑‍🤝‍🧑</div>
          <p className="mt-3 font-semibold">Belum ada proyek</p>
          <p className="mt-1 text-sm text-mute">Pilih satu tim agen, tulis brief, lalu kerjakan bareng di Claude atau ChatGPT.</p>
          <Link href="/app/proyek/baru" className="btn-primary mt-5">Mulai proyek pertama</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {ps.map((p) => {
            const t = getTeam(p.team);
            if (!t) return null;
            const done = p.status === "selesai";
            const kerja = anak.get(String(p.id)) ?? [];
            return (
              <div key={p.id} className="card p-5 transition hover:border-brand">
              <Link href={`/app/proyek/${p.id}`} className="block">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3 font-semibold"><img src={`/platform/kecil/${t.slug}.webp`} alt="" className="h-10 w-16 rounded-lg object-cover" />{p.title}</div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs ${done ? "bg-lime/15 text-lime" : p.status === "review" ? "bg-orange-400/15 text-orange-300" : "bg-brand/20 text-violet-200"}`}>
                    {done ? "Selesai" : p.status === "review" ? "Menunggu persetujuan" : `Tahap ${p.step + 1} dari ${t.steps.length}`}
                  </span>
                </div>
                <div className="mt-1 text-xs text-mute">#{p.id} · {t.name} · diperbarui {new Date(p.updated_at).toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" })}</div>
                <div className="mt-3"><TeamFlow team={t} active={done ? -1 : p.step} done={done ? t.steps.length : p.step - 1} /></div>
              </Link>
              {kerja.length > 0 && (
                <div className="mt-3 border-t border-line/60 pt-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-mute">📂 {kerja.length} pekerjaan lain</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {kerja.map((k) => (
                      <Link key={k.id} href={`/app/proyek/${k.id}`} className="rounded-full border border-line px-3 py-1 text-xs hover:border-brand hover:text-white">
                        {getTeam(k.team)?.emoji ?? "📁"} {k.title}{k.status === "selesai" ? " ✓" : ""}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              <Link href={`/app/proyek/baru?induk=${p.id}`} className="mt-3 inline-block text-xs text-mute hover:text-white">+ Pekerjaan baru di proyek ini</Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
