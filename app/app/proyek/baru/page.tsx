import { PlatformCover } from "@/components/platform-cover";
import Link from "next/link";
import { TutorialVideo } from "@/components/tutorial-video";
import { requireUser, userPlan } from "@/lib/session";
import { AKTIF, TEAMS_AKTIF, getTeam } from "@/lib/teams";
import { TeamFlow } from "@/components/team-flow";

export const metadata = { title: "Proyek baru" };
export const dynamic = "force-dynamic";

const ERR: Record<string, string> = {
  isi: "Judul dan brief wajib diisi.",
  paket: "Tim ini khusus paket Hemat atau Pro.",
  batas: "Proyek aktif sudah mencapai batas paket. Selesaikan atau hapus proyek lama dulu.",
  tim: "Pilih tim dulu.",
};

export default async function Baru({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const user = await requireUser();
  const plan = userPlan(user);
  const sp = await searchParams;
  const team = AKTIF.has(sp.tim ?? "") ? getTeam(sp.tim ?? "") : undefined;

  if (!team)
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
        <Link href="/app/proyek" className="text-sm text-mute hover:text-white">← Proyek</Link>
        <h1 className="mt-3 text-2xl font-bold">Mau ngerjain apa?</h1>
        <p className="text-sm text-mute">Pilih satu pekerjaan. Tiap pekerjaan punya tim agen sendiri.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {TEAMS_AKTIF.map((t) => {
            const locked = !t.free && !plan.allAgents;
            return (
              <Link key={t.slug} href={locked ? "/harga" : `/app/proyek/baru?tim=${t.slug}`} className={`card p-5 transition hover:border-brand`}>
                <PlatformCover team={t} className="mb-4" />
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{t.emoji}</span>
                  <div>
                    <div className="font-semibold">{t.name}</div>
                    <div className="text-xs text-mute">{t.steps.length} tahap · {locked ? "🔒 Hemat+" : t.free ? "Gratis" : "Termasuk paketmu"}</div>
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
    <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
      <Link href="/app/proyek/baru" className="text-sm text-mute hover:text-white">← Ganti pekerjaan</Link>
      <PlatformCover team={team} className="mt-3" />
      <h1 className="mt-3 text-2xl font-bold">{team.emoji} {team.name}</h1>
      <p className="mt-1 text-sm text-mute">{team.tagline}</p>
      <div className="mt-4"><TeamFlow team={team} /></div>
      {team.slug === "ebook" && <TutorialVideo className="mt-5" />}
      {sp.err && <div className="card mt-5 border-red-400/40 p-3 text-sm text-red-300">{ERR[sp.err] ?? "Terjadi kesalahan."}</div>}
      <form action="/api/proyek" method="post" className="card mt-6 space-y-4 p-6">
        <input type="hidden" name="tim" value={team.slug} />
        <div>
          <label className="label" htmlFor="judul">Judul proyek</label>
          <input id="judul" name="judul" className="input" placeholder="mis. Gantungan kunci akrilik custom" required maxLength={120} />
        </div>
        <div>
          <label className="label" htmlFor="brief">Brief</label>
          <textarea id="brief" name="brief" rows={7} className="input" placeholder={team.briefHint} required maxLength={6000} />
          <p className="mt-1.5 text-xs text-mute">Tulis bebas seperti cerita. Yang membantu: {team.briefHint}</p>
        </div>
        <button className="btn-primary w-full py-3">Buat proyek</button>
      </form>
    </div>
  );
}
