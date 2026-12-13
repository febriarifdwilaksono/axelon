import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser, userPlan } from "@/lib/session";
import { bolehTim, teamPrice } from "@/lib/plans";
import { listProjects } from "@/lib/projects";
import { agentPhoto } from "@/lib/agent-photo";
import { agenTim, cariAgen } from "@/lib/agen-list";
import { PlatformCover } from "@/components/platform-cover";
import { getTeam } from "@/lib/teams";
import { agenProyek } from "@/lib/proyek-agen";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ tim: string; nama: string }> }) {
  const { tim, nama } = await params;
  return { title: cariAgen(tim, nama)?.nama ?? "Agen" };
}

export default async function ProfilAgen({ params, searchParams }: { params: Promise<{ tim: string; nama: string }>; searchParams: Promise<{ rekrut?: string }> }) {
  const user = await requireUser();
  const { tim, nama } = await params;
  const { rekrut } = await searchParams;
  const a = cariAgen(tim, nama);
  if (!a) notFound();
  const t = a.tim;
  const plan = await userPlan(user);
  const locked = !bolehTim(plan, t.slug, t.free);
  // Proyek yang menautkan agen ini (dari platform mana pun). Agen tidak disalin: satu agen, banyak proyek.
  const semua = await listProjects(user.id, 50);
  const tertaut = await Promise.all(semua.map(async (p) => { const tp = getTeam(p.team); return tp ? (await agenProyek(Number(p.id), tp)).includes(a.slug) : false; }));
  const proyek = semua.filter((_, i) => tertaut[i]);
  const bisaDitambah = a.direktur ? [] : semua.filter((p, i) => !tertaut[i] && p.status !== "selesai");
  const foto = agentPhoto(t.slug, a.nama);
  const rekan = agenTim(t).filter((x) => x.nama !== a.nama);
  const bertugas = proyek.filter((p) => p.status !== "selesai" && getTeam(p.team)?.steps[p.step]?.agent === a.nama);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 lg:px-8">
      <Link href="/app/karyawan" className="text-sm text-mute hover:text-white">← Semua agen</Link>
      <div className="card mt-3 overflow-hidden">
        <PlatformCover team={t} className="rounded-none !aspect-[4/1]" />
        <div className="relative px-5 pb-5">
          <div className="-mt-10 flex flex-wrap items-end gap-4">
            {foto ? <img src={foto} alt={a.nama} className="h-24 w-24 rounded-full border-4 border-panel object-cover" /> : <span className="grid h-24 w-24 place-items-center rounded-full border-4 border-panel bg-ink text-4xl">{a.emoji}</span>}
            <div className="min-w-0 flex-1 pb-1">
              <h1 className="text-2xl font-extrabold">{a.nama} <span className="align-middle text-sm text-brand-2" title="Agen resmi Axelon">✔</span></h1>
              <div className="text-sm text-mute">{a.direktur ? `Direktur · ${a.peran}` : a.peran}</div>
            </div>
            {locked ? (
              <Link href="/harga" className="btn-primary">🔒 Buka {teamPrice(t.slug, t.free).teks}</Link>
            ) : (
              <Link href={`/app/agen/${t.slug}/${a.slug}?rekrut=1`} scroll={false} className="btn-primary">+ Rekrut ke proyek</Link>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-lime/15 px-2.5 py-1 text-lime">● Selalu aktif</span>
            <span className="rounded-full border border-line px-2.5 py-1 text-mute">{t.emoji} Tim {t.name}</span>
            <span className="rounded-full border border-line px-2.5 py-1 text-mute">#{t.category.toLowerCase()}</span>
            <span className="rounded-full border border-line px-2.5 py-1 text-mute">{proyek.length} proyek kamu</span>
            {bertugas.length > 0 && <span className="rounded-full bg-brand/25 px-2.5 py-1 text-violet-200">Sedang bertugas di {bertugas.length} proyek</span>}
          </div>
        </div>
      </div>

      {rekrut && !locked && (
        <div className="card mt-4 border-brand p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-bold">Rekrut {a.nama} ke proyek</div>
              <p className="text-xs text-mute">{a.nama} bisa ditautkan ke proyek platform mana pun. Agennya tetap satu (bukan salinan), jadi skill-nya tidak dobel.</p>
            </div>
            <Link href={`/app/agen/${t.slug}/${a.slug}`} scroll={false} className="text-sm text-mute hover:text-white" aria-label="Tutup">✕</Link>
          </div>
          <div className="mt-3 space-y-1.5">
            {proyek.map((p) => (
              <Link key={p.id} href={`/app/proyek/${p.id}?tab=agen`} className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-3 py-2 text-sm hover:bg-white/10">
                <span className="min-w-0 flex-1 truncate">{getTeam(p.team)?.emoji} {p.title}</span>
                <span className="text-xs text-lime">✓ sudah di tim</span>
              </Link>
            ))}
            {bisaDitambah.map((p) => (
              <form key={p.id} action={`/api/proyek/${p.id}/agen`} method="post" className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-3 py-2 text-sm">
                <input type="hidden" name="aksi" value="tambah" />
                <input type="hidden" name="agen" value={a.slug} />
                <input type="hidden" name="next" value={`/app/agen/${t.slug}/${a.slug}?rekrut=1`} />
                <span className="min-w-0 flex-1 truncate">{getTeam(p.team)?.emoji} {p.title}</span>
                <button className="rounded-lg border border-line px-2.5 py-1 text-xs hover:border-brand hover:text-white">+ Tautkan</button>
              </form>
            ))}
            <Link href={`/app/proyek/baru?tim=${t.slug}`} className="btn-primary mt-2 w-full">+ Proyek baru bersama {a.nama}</Link>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_16rem]">
        <section>
          <h2 className="font-bold">Job desk</h2>
          {a.direktur ? (
            <ul className="mt-3 space-y-2 text-sm text-mute">
              <li className="card p-4">🧭 Menerima brief kamu, menyusun rencana kerja, dan membagi tugas ke {rekan.length} agen spesialis.</li>
              <li className="card p-4">🔍 Memeriksa hasil tiap agen terhadap brief, riset, dan profil bisnis sebelum ditunjukkan ke kamu.</li>
              <li className="card p-4">✋ Meminta persetujuan kamu di tiap tahap, dan selalu menyebut biaya koin sebelum membuat gambar, suara, atau video.</li>
            </ul>
          ) : (
            <ol className="mt-3 space-y-3">
              {a.tugas.map((x) => (
                <li key={x.key} className="card p-4">
                  <div className="text-sm font-semibold">Tahap {t.steps.findIndex((s) => s.key === x.key) + 1}: {x.title}</div>
                  <div className="mt-1 text-xs text-mute"><b className="text-white">Yang diserahkan:</b> {x.output}</div>
                </li>
              ))}
            </ol>
          )}
          {proyek.length > 0 && (
            <>
              <h2 className="mt-6 font-bold">Proyek kamu bersama {a.nama}</h2>
              <div className="mt-3 divide-y divide-line/60 overflow-hidden rounded-2xl border border-line/60">
                {proyek.slice(0, 8).map((p) => (
                  <Link key={p.id} href={`/app/proyek/${p.id}`} className="flex items-center gap-3 p-3 text-sm hover:bg-white/[0.03]">
                    <span className="min-w-0 flex-1 truncate">{p.title}</span>
                    <span className="text-xs text-mute">{getTeam(p.team)?.emoji} {p.status === "selesai" ? "Selesai" : `Tahap ${p.step + 1}/${getTeam(p.team)?.steps.length ?? "?"}`}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </section>
        <aside>
          <h2 className="font-bold">Rekan satu tim</h2>
          <div className="mt-3 space-y-1.5">
            {rekan.map((r) => {
              const f = agentPhoto(t.slug, r.nama);
              return (
                <Link key={r.nama} href={`/app/agen/${t.slug}/${r.slug}`} className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-white/5">
                  {f ? <img src={f} alt="" className="h-9 w-9 rounded-full object-cover" /> : <span className="grid h-9 w-9 place-items-center rounded-full bg-white/5">{r.emoji}</span>}
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold">{r.nama}</span><span className="block truncate text-[11px] text-mute">{r.direktur ? "Direktur" : r.peran}</span></span>
                </Link>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
