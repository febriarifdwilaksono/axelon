import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser, userPlan } from "@/lib/session";
import { bolehTim, teamPrice } from "@/lib/plans";
import { listProjects } from "@/lib/projects";
import { agentPhoto } from "@/lib/agent-photo";
import { agenTim, cariAgen } from "@/lib/agen-list";
import { PlatformCover } from "@/components/platform-cover";
import { getTeam } from "@/lib/teams";
import { agenProyek, proyekUntukRekrut, tugasAgen } from "@/lib/proyek-agen";
import { RekrutAgen } from "@/components/rekrut-agen";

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
  const [rekrutList, nTugas] = await Promise.all([proyekUntukRekrut(user.id), tugasAgen(user.id, a.slug)]);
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
            <RekrutAgen agen={{ slug: a.slug, nama: a.nama, direktur: a.direktur, tim: t.slug }} proyek={rekrutList} terkunci={locked} bukaAwal={!!rekrut && !locked} className="btn-primary" />
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-lime/15 px-2.5 py-1 text-lime">● Selalu aktif</span>
            <span className="rounded-full border border-line px-2.5 py-1 text-mute">{t.emoji} Tim {t.name}</span>
            <span className="rounded-full border border-line px-2.5 py-1 text-mute">#{t.category.toLowerCase()}</span>
            <span className="rounded-full border border-line px-2.5 py-1 text-mute"><b className="text-white">{proyek.length}</b> proyek</span>
            <span className="rounded-full border border-line px-2.5 py-1 text-mute"><b className="text-white">{nTugas}</b> tugas berjalan</span>
            {bertugas.length > 0 && <span className="rounded-full bg-brand/25 px-2.5 py-1 text-violet-200">Sedang bertugas di {bertugas.length} proyek</span>}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_16rem]">
        <section>
          <div className="card mb-6 p-4 text-sm leading-relaxed text-mute">
            <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-white">Tentang {a.nama}</div>
            {a.direktur
              ? `${a.nama} adalah ${a.peran} di Axelon. Kamu cukup kasih brief, ${a.nama} yang menyusun rencana, membagi tugas ke agen spesialis, dan memastikan hasilnya sesuai brand kamu.`
              : `${a.nama} adalah spesialis ${a.peran.toLowerCase()} dari tim ${t.name}. Bisa direkrut ke proyek platform mana pun sesuai kebutuhan; agennya tetap satu, jadi keahliannya selalu versi terbaru dan tidak dobel.`}
          </div>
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
          <div className="card mt-8 p-6 text-center">
            <div className="font-bold">Tertarik merekrut {a.nama}?</div>
            <p className="mt-1 text-xs text-mute">Tambahkan ke proyek yang sudah ada, atau mulai proyek baru bersama {a.nama}.</p>
            <div className="mx-auto mt-3 flex max-w-xs gap-2">
              <RekrutAgen agen={{ slug: a.slug, nama: a.nama, direktur: a.direktur, tim: t.slug }} proyek={rekrutList} terkunci={locked} className="btn-primary flex-1 py-2 text-sm" />
              <Link href={`/app/proyek/baru?tim=${t.slug}`} className="btn-ghost py-2 text-sm">Proyek baru</Link>
            </div>
          </div>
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
