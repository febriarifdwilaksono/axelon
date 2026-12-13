import { PlatformCover } from "@/components/platform-cover";
import Link from "next/link";
import { bolehTim, teamPrice } from "@/lib/plans";
import { requireUser, userPlan } from "@/lib/session";
import { AKTIF, TEAMS_AKTIF, getTeam } from "@/lib/teams";
import { TeamFlow } from "@/components/team-flow";
import { PilihAgen, PilihModul } from "@/components/pilih-agen";
import { agenBawaan } from "@/lib/proyek-agen";
import { MODUL, modulBawaan } from "@/lib/workspace";
import { listProyekUtama } from "@/lib/projects";

export const metadata = { title: "Proyek baru" };
export const dynamic = "force-dynamic";

const ERR: Record<string, string> = {
  isi: "Judul dan brief wajib diisi.",
  paket: "Tim ini butuh langganan platformnya. Lihat harga per platform.",
  batas: "Proyek aktif sudah mencapai batas paket. Selesaikan atau hapus proyek lama dulu.",
  tim: "Pilih tim dulu.",
};

export default async function Baru({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const user = await requireUser();
  const plan = await userPlan(user);
  const sp = await searchParams;
  const team = AKTIF.has(sp.tim ?? "") ? getTeam(sp.tim ?? "") : undefined;
  // Proyek utama yang bisa jadi wadah. ?induk=<id> = pekerjaan baru di dalam proyek itu.
  const utama = await listProyekUtama(user.id, 200);
  const induk = utama.find((x) => Number(x.id) === Number(sp.induk));
  const qi = induk ? `&induk=${induk.id}` : "";
  const Wadah = () =>
    induk ? (
      <div className="card mt-4 flex flex-wrap items-center gap-2 border-brand/50 p-3 text-sm">
        📁 Pekerjaan baru di dalam proyek <b>{induk.title}</b>
        <Link href={`/app/proyek/${induk.id}?tab=pekerjaan`} className="ml-auto text-xs text-mute hover:text-white">Kembali ke proyek</Link>
      </div>
    ) : null;

  if (!team)
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
        <Link href="/app/proyek" className="text-sm text-mute hover:text-white">← Proyek</Link>
        <Wadah />
        <h1 className="mt-3 text-2xl font-bold">Mau ngerjain apa?</h1>
        <p className="text-sm text-mute">Pilih satu pekerjaan. Tiap pekerjaan punya tim agen sendiri.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {TEAMS_AKTIF.map((t) => {
            const locked = !bolehTim(plan, t.slug, t.free);
            return (
              <Link key={t.slug} href={locked ? "/harga" : `/app/proyek/baru?tim=${t.slug}${qi}`} className={`card p-5 transition hover:border-brand`}>
                <PlatformCover team={t} className="mb-4" />
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{t.emoji}</span>
                  <div>
                    <div className="font-semibold">{t.name}</div>
                    <div className="text-xs text-mute">{t.steps.length} tahap · {locked ? `🔒 ${teamPrice(t.slug, t.free).teks}` : t.free ? "Gratis" : "Termasuk paketmu"}</div>
                  </div>
                </div>
                <p className="mt-3 text-sm text-mute">{t.tagline}</p>
              </Link>
            );
          })}
        </div>
      </div>
    );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 lg:px-8">
      <Link href={`/app/proyek/baru${induk ? `?induk=${induk.id}` : ""}`} className="text-sm text-mute hover:text-white">← Ganti jenis pekerjaan</Link>
      <Wadah />
      <PlatformCover team={team} className="mt-3" />
      <h1 className="mt-3 text-2xl font-bold">{team.emoji} {team.name}</h1>
      <p className="mt-1 text-sm text-mute">{team.tagline}</p>
      <div className="mt-4"><TeamFlow team={team} /></div>
      {sp.err && <div className="card mt-5 border-red-400/40 p-3 text-sm text-red-300">{ERR[sp.err] ?? "Terjadi kesalahan."}</div>}
      <form action="/api/proyek" method="post" className="card mt-6 space-y-4 p-6">
        <input type="hidden" name="tim" value={team.slug} />
        <div>
          <label className="label" htmlFor="induk">Masuk ke proyek</label>
          <select id="induk" name="induk" className="input" defaultValue={induk ? String(induk.id) : ""}>
            <option value="">➕ Proyek baru (berdiri sendiri)</option>
            {utama.map((x) => <option key={x.id} value={String(x.id)}>📁 {x.title}{x.n_kerja ? ` (${x.n_kerja} pekerjaan)` : ""}</option>)}
          </select>
          <p className="mt-1.5 text-xs text-mute">Satu proyek (mis. Samsung) bisa berisi banyak pekerjaan: beberapa ebook, konten TikTok, dan lainnya. Pilih proyeknya supaya tidak tercampur.</p>
        </div>
        <div>
          <label className="label" htmlFor="judul">Judul {induk ? "pekerjaan" : "proyek / pekerjaan"}</label>
          <input id="judul" name="judul" className="input" placeholder={induk ? "mis. Ebook panduan aktivasi" : "mis. Samsung, atau Gantungan kunci akrilik custom"} required maxLength={120} />
        </div>
        <div>
          <label className="label" htmlFor="brief">Brief</label>
          <textarea id="brief" name="brief" rows={7} className="input" placeholder={team.briefHint} required maxLength={6000} />
          <p className="mt-1.5 text-xs text-mute">Tulis bebas seperti cerita. Yang membantu: {team.briefHint}</p>
        </div>
        <div>
          <label className="label" htmlFor="tujuan">Tujuan singkat (opsional)</label>
          <input id="tujuan" name="tujuan" className="input" maxLength={600} placeholder="mis. 30 video promo Lebaran, target 10 ribu views per video" />
        </div>
        <fieldset className="border-t border-line/60 pt-5">
          <legend className="sr-only">Pilih agen</legend>
          <h2 className="font-bold">1. Pilih agen untuk proyek ini</h2>
          <p className="mb-3 text-xs text-mute">Semua agen tim sudah dicentang. Bisa dikurangi, atau tambah agen dari platform lain. Nanti tetap bisa diubah di tab Agen.</p>
          <PilihAgen team={team} terpilih={agenBawaan(team)} kunci={new Set(TEAMS_AKTIF.filter((x) => !bolehTim(plan, x.slug, x.free)).map((x) => x.slug))} />
        </fieldset>
        <fieldset className="border-t border-line/60 pt-5">
          <legend className="sr-only">Fitur proyek</legend>
          <h2 className="font-bold">2. Fitur ruang kerja</h2>
          <p className="mb-3 text-xs text-mute">Pilih tab yang tampil di ruang kerja proyek ini. Ringkasan dan Pengaturan selalu ada.</p>
          <PilihModul opsi={MODUL} aktif={new Set(modulBawaan(team.slug))} />
        </fieldset>
        <button className="btn-primary w-full py-3">{induk ? "Tambah pekerjaan" : "Buat"}</button>
      </form>
    </div>
  );
}
