import Link from "next/link";
import { TEAMS_AKTIF } from "@/lib/teams";
import { TeamFlow } from "@/components/team-flow";
import { PlatformCover } from "@/components/platform-cover";
import { TutorialVideo } from "@/components/tutorial-video";

export const metadata = {
  title: "Platform AI",
  description: "Platform AI Axelon: satu direktur AI memimpin beberapa agen spesialis. Kasih brief sekali, agen kerja tahap demi tahap mulai dari riset, kamu tinggal setujui.",
  alternates: { canonical: "https://axelon.online/tim" },
};

export default function TimPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <h1 className="text-3xl font-extrabold md:text-5xl">
        Satu platform, <span className="grad-text">satu direktur, banyak agen</span>
      </h1>
      <p className="mt-3 max-w-2xl text-mute">
        Pilih pekerjaannya, tulis brief sekali. Agen-agen Axelon mengerjakan tahap demi tahap di Claude kamu, dan kamu cukup bilang
        &quot;lanjut&quot; atau &quot;revisi&quot; di tiap tahap. Semua hasil tersimpan rapi di papan proyek.
      </p>

      <TutorialVideo className="mt-8 max-w-3xl" />

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {TEAMS_AKTIF.map((t) => (
          <div key={t.slug} className="card flex flex-col p-6">
            <PlatformCover team={t} className="-mx-1 -mt-1 mb-5" />
            <div className="flex items-start gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/5 text-2xl">{t.emoji}</span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold">{t.name}</h2>
                  {t.free ? (
                    <span className="rounded-full bg-lime/15 px-2 py-0.5 text-xs text-lime">Gratis</span>
                  ) : (
                    <span className="rounded-full bg-brand/20 px-2 py-0.5 text-xs text-violet-300">Hemat+</span>
                  )}
                </div>
                <p className="mt-1 text-sm text-mute">{t.tagline}</p>
              </div>
            </div>
            <div className="mt-4 text-sm"><span className="text-lg">{t.director.emoji}</span> <b>{t.director.name}</b> <span className="text-mute">· Direktur, {t.director.role}</span></div>
            <div className="mt-3"><TeamFlow team={t} /></div>
            <div className="mt-5 flex items-center justify-between gap-3 pt-1">
              <span className="text-xs text-mute">{t.steps.length} tahap · {t.forWho}</span>
              <Link href={`/app/proyek/baru?tim=${t.slug}`} className="btn-primary shrink-0">Mulai</Link>
            </div>
          </div>
        ))}
      </div>

      <div className="card mt-10 grid gap-4 p-6 md:grid-cols-3">
        {[
          ["1", "Pilih tim & tulis brief", "Di sini atau langsung di Claude: \"mulai tim Jualan di Shopee dari Axelon\"."],
          ["2", "Agen kerja per tahap", "Tiap tahap dikerjakan agen yang ahli. Hasilnya muncul di Claude dan tersimpan di papan proyek."],
          ["3", "Kamu tinggal setujui", "Bilang \"lanjut\" untuk tahap berikutnya atau \"revisi\" kalau ada yang kurang pas."],
        ].map(([n, a, b]) => (
          <div key={n}>
            <div className="grid h-8 w-8 place-items-center rounded-full bg-brand text-sm font-bold">{n}</div>
            <div className="mt-3 font-semibold">{a}</div>
            <p className="mt-1 text-sm text-mute">{b}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
