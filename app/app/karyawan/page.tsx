import { bolehTim } from "@/lib/plans";
import Link from "next/link";
import { requireUser, userPlan } from "@/lib/session";
import { TEAMS_AKTIF } from "@/lib/teams";
import { PlatformCover } from "@/components/platform-cover";
import { CopyButton } from "@/components/copy-button";
import { BASE_URL } from "@/lib/auth";
import { katalogAgen } from "@/lib/agen-list";
import { agentThumb } from "@/lib/agent-photo";

export const metadata = { title: "Platform AI" };
export const dynamic = "force-dynamic";

export default async function PlatformAI({ searchParams }: { searchParams: Promise<{ k?: string; q?: string }> }) {
  const user = await requireUser();
  const plan = await userPlan(user);
  const { k, q = "" } = await searchParams;
  const cari = q.trim().toLowerCase();
  const cats = ["Semua", ...Array.from(new Set(TEAMS_AKTIF.map((t) => t.category)))];
  const aktif = cats.includes(k ?? "") ? k! : "Semua";
  const list = TEAMS_AKTIF.filter((t) => aktif === "Semua" || t.category === aktif).sort(
    (a, b) => Number(!bolehTim(plan, a.slug, a.free)) - Number(!bolehTim(plan, b.slug, b.free)),
  );
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
      <h1 className="text-2xl font-bold">Agen AI</h1>
      <p className="mt-1 max-w-2xl text-sm text-mute">
        Tiap platform punya satu direktur yang memimpin beberapa agen spesialis. Kamu cukup kasih brief, direktur membagi tugas, agen kerja
        berurutan mulai dari riset, dan kamu tinggal setujui tiap tahap. Jalan di Claude atau ChatGPT kamu lewat konektor Axelon.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {cats.map((c) => (
          <Link key={c} href={c === "Semua" ? "/app/karyawan" : `/app/karyawan?k=${encodeURIComponent(c)}`} className={`rounded-full border px-3 py-1 text-xs transition ${c === aktif ? "border-brand bg-brand/20 text-white" : "border-line text-mute hover:text-white"}`}>
            {c}
          </Link>
        ))}
      </div>

      <form action="/app/karyawan" className="mt-4 flex gap-2">
        {aktif !== "Semua" && <input type="hidden" name="k" value={aktif} />}
        <input name="q" defaultValue={q} placeholder="Cari agen: nama atau keahlian, mis. naskah, cover, riset…" aria-label="Cari agen" className="input max-w-md py-2" />
        <button className="btn-ghost py-2">Cari</button>
      </form>

      <h2 className="mt-6 font-bold">Agen</h2>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {katalogAgen().filter((a) => list.some((t) => t.slug === a.tim.slug || a.juga.some((j) => j.slug === t.slug))).filter((a) => !cari || `${a.nama} ${a.peran} ${a.tim.name}`.toLowerCase().includes(cari)).map((a) => {
          const foto = agentThumb(a.tim.slug, a.nama);
          return (
            <Link key={`${a.tim.slug}/${a.slug}`} href={`/app/agen/${a.tim.slug}/${a.slug}`} className="card flex flex-col items-center p-4 text-center transition hover:-translate-y-0.5 hover:border-brand">
              {foto ? <img src={foto} alt={a.nama} loading="lazy" className="h-16 w-16 rounded-full object-cover" /> : <span className="grid h-16 w-16 place-items-center rounded-full bg-white/5 text-3xl">{a.emoji}</span>}
              <div className="mt-2 font-semibold">{a.nama}</div>
              <div className="line-clamp-2 min-h-8 text-[11px] text-mute">{a.direktur ? `Direktur ${a.tim.name}` : a.peran}</div>
              <span className="mt-2 rounded-full border border-line px-2 py-0.5 text-[10px] text-mute">{a.tim.emoji} {a.tim.name}</span>
              <span className="mt-3 w-full rounded-lg bg-brand/20 py-1 text-xs font-semibold text-violet-200">Lihat profil</span>
            </Link>
          );
        })}
      </div>

      <h2 className="mt-8 font-bold">Tim per platform</h2>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        {list.map((t) => {
          const locked = !bolehTim(plan, t.slug, t.free);
          const agents = Array.from(new Map(t.steps.map((s) => [s.agent, s])).values());
          return (
            <div key={t.slug} className={`card flex flex-col p-5`}>
              <PlatformCover team={t} className="-mx-1 -mt-1 mb-4" />
              <div className="flex items-start gap-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/5 text-2xl">{t.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{t.name}</span>
                    {t.free && <span className="rounded-full bg-lime/15 px-2 py-0.5 text-[10px] text-lime">Gratis</span>}
                  </div>
                  <p className="mt-1 text-sm text-mute">{t.tagline}</p>
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-white/[0.03] p-3">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-lg">{t.director.emoji}</span>
                  <span className="font-semibold">{t.director.name}</span>
                  <span className="text-xs text-mute">· Direktur, {t.director.role}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {agents.map((a) => (
                    <span key={a.agent} className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-[11px] text-mute">
                      {a.emoji} {a.agent}
                    </span>
                  ))}
                </div>
                <div className="mt-2 text-[11px] text-mute">
                  {t.steps.length} tahap: {t.steps.map((s) => s.title).join(" → ")}
                </div>
              </div>

              <div className="mt-3 truncate rounded-lg bg-ink px-3 py-1.5 text-[11px] text-lime" title="Satu URL konektor Axelon untuk semua platform">🔌 {`${BASE_URL}/api/mcp`}</div>
              <div className="mt-auto pt-4">
                {locked ? (
                  <Link href="/harga" className="btn-primary w-full py-2 text-sm">🔒 Buka dengan paket platform</Link>
                ) : (
                  <div className="flex gap-2">
                    <Link href={`/app/proyek/baru?tim=${t.slug}`} className="btn-primary flex-1 py-2 text-sm">Mulai proyek</Link>
                    <CopyButton text={`${BASE_URL}/api/mcp`} label="Salin URL konektor" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
